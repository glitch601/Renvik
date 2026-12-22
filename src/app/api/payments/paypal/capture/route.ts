import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  consumePaymentVerifyRateLimit,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";
import { paypalCaptureSchema } from "@/lib/payments/consent";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";
import { capturePayPalOrder } from "@/lib/payments/gateways/paypal";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Authentication required." },
      { status: 401 },
    );
  }

  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIdentifier(clientIp);
  const rl = await consumePaymentVerifyRateLimit(session.user.id, clientIp);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, message: rl.message }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = paypalCaptureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message || "Invalid capture request." },
      { status: 400 },
    );
  }

  const tx = await prisma.paymentTransaction.findUnique({
    where: { reference: parsed.data.reference },
  });

  if (!tx || tx.userId !== session.user.id || tx.provider !== "PAYPAL") {
    return NextResponse.json(
      { ok: false, message: "PayPal transaction not found." },
      { status: 404 },
    );
  }

  if (tx.status === "COMPLETED") {
    return NextResponse.json({
      ok: true,
      status: "COMPLETED",
      reference: tx.reference,
      receipt: tx.providerReceipt,
    });
  }

  if (tx.providerRef && tx.providerRef !== parsed.data.orderId) {
    return NextResponse.json(
      { ok: false, message: "PayPal order ID does not match this transaction." },
      { status: 400 },
    );
  }

  const cfg = await getServerGatewayConfig("PAYPAL");
  if (!cfg.ready || !cfg.secrets.clientSecret) {
    return NextResponse.json(
      { ok: false, message: "PayPal gateway is not configured." },
      { status: 503 },
    );
  }

  try {
    const capture = await capturePayPalOrder({
      credentials: {
        clientId: String(cfg.publicConfig.clientId || ""),
        clientSecret: cfg.secrets.clientSecret,
        webhookId: String(cfg.publicConfig.webhookId || ""),
        mode: cfg.mode,
      },
      orderId: parsed.data.orderId,
      reference: tx.reference,
    });

    if (capture.status === "INSTRUMENT_DECLINED") {
      await prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: {
          status: "FAILED",
          failureReason:
            capture.statusReason ||
            "Your bank or funding source declined the PayPal payment.",
        },
      });
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "SYSTEM",
        action: "PAYPAL_INSTRUMENT_DECLINED",
        summary: `PayPal declined funding instrument for ${tx.reference}.`,
        ipHash,
      });
      return NextResponse.json(
        {
          ok: false,
          code: "INSTRUMENT_DECLINED",
          status: "FAILED",
          message:
            capture.statusReason ||
            "Your bank or funding source declined this payment. Please try another card or payment method.",
        },
        { status: 422 },
      );
    }

    if (capture.status === "PENDING") {
      await prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: {
          status: "PROCESSING",
          providerReceipt: capture.captureId ?? tx.providerReceipt,
          failureReason:
            "Payment is pending clearance (for example, a bank eCheck). Your access will unlock automatically once PayPal clears the funds.",
        },
      });
      return NextResponse.json(
        {
          ok: true,
          pendingClearance: true,
          status: "PROCESSING",
          reference: tx.reference,
          receipt: capture.captureId ?? parsed.data.orderId,
          message:
            "Your PayPal payment is pending clearance by your bank (e.g. eCheck). Your access will unlock automatically once the funds clear.",
        },
        { status: 202 },
      );
    }

    if (capture.status !== "COMPLETED") {
      return NextResponse.json(
        {
          ok: false,
          status: capture.status,
          message: `PayPal payment status is ${capture.status}. It has not cleared yet.`,
        },
        { status: 409 },
      );
    }

    if (
      capture.currency !== tx.currency ||
      capture.amountMinor !== tx.amountMinor ||
      (capture.customId && capture.customId !== tx.reference)
    ) {
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "SYSTEM",
        action: "PAYPAL_AMOUNT_MISMATCH",
        summary: `Rejected PayPal capture for ${tx.reference}: expected ${tx.currency} ${tx.amountMinor}, got ${capture.currency} ${capture.amountMinor}.`,
        ipHash,
      });
      return NextResponse.json(
        { ok: false, message: "Payment amount or currency verification failed." },
        { status: 400 },
      );
    }

    await completeTransactionAndGrantEntitlement({
      transactionId: tx.id,
      providerReceipt: capture.captureId ?? parsed.data.orderId,
      verifiedBy: "PAYPAL_SERVER_CAPTURE",
      actorType: "SYSTEM",
      ipHash,
    });

    return NextResponse.json({
      ok: true,
      status: "COMPLETED",
      reference: tx.reference,
      receipt: capture.captureId ?? parsed.data.orderId,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not capture PayPal order.";
    await logPaymentAudit({
      transactionId: tx.id,
      actorType: "SYSTEM",
      action: "PAYPAL_CAPTURE_ERROR",
      summary: `PayPal capture error for ${tx.reference}: ${message.slice(0, 300)}`,
      ipHash,
    });
    return NextResponse.json({ ok: false, message }, { status: 502 });
  }
}
