import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/payments/crypto";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";
import {
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "@/lib/payments/gateways/paystack";

interface PaystackWebhookPayload {
  event?: string;
  data?: {
    id?: number | string;
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
    receipt_number?: string | null;
  };
}

export async function POST(request: Request) {
  // CRITICAL: Read raw text before parsing JSON for HMAC-SHA512 verification
  const rawBody = await request.text();
  const signatureHeader = request.headers.get("x-paystack-signature");

  const cfg = await getServerGatewayConfig("PAYSTACK");
  const secretKey = cfg.secrets.secretKey || "";

  const verification = verifyPaystackWebhookSignature({
    rawBody,
    signatureHeader,
    secretKey,
  });

  if (!verification.valid) {
    await logPaymentAudit({
      actorType: "WEBHOOK",
      action: "PAYSTACK_WEBHOOK_REJECTED",
      summary: `Rejected Paystack webhook: ${verification.reason || "invalid signature"}`,
    });
    return NextResponse.json(
      { ok: false, error: verification.reason || "Invalid signature" },
      { status: 400 },
    );
  }

  let payload: PaystackWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PaystackWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = payload.event || "unknown";
  const reference = payload.data?.reference;
  const eventId = `${eventType}:${payload.data?.id ?? reference ?? sha256Hex(rawBody).slice(0, 16)}`;

  const duplicate = await prisma.paymentWebhookEvent.findUnique({
    where: { provider_eventId: { provider: "PAYSTACK", eventId } },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }

  await prisma.paymentWebhookEvent.create({
    data: {
      provider: "PAYSTACK",
      eventId,
      eventType,
      signatureValid: true,
      payloadHash: sha256Hex(rawBody),
    },
  });

  if (eventType === "charge.success" && reference) {
    const tx = await prisma.paymentTransaction.findFirst({
      where: { provider: "PAYSTACK", reference },
    });

    if (tx) {
      // Defense-in-depth: double-check with Paystack server-to-server verify API
      const verified = await verifyPaystackTransaction(
        { secretKey, mode: cfg.mode },
        reference,
      );

      const matchesAmount =
        verified.amountMinor === tx.amountMinor &&
        verified.currency === tx.currency;

      if (verified.status === "success" && matchesAmount) {
        await completeTransactionAndGrantEntitlement({
          transactionId: tx.id,
          providerReceipt: verified.receipt ?? String(payload.data?.id ?? reference),
          verifiedBy: "PAYSTACK_WEBHOOK",
          actorType: "WEBHOOK",
        });
      } else {
        await logPaymentAudit({
          transactionId: tx.id,
          actorType: "WEBHOOK",
          action: "PAYSTACK_VERIFY_MISMATCH",
          summary: `Blocked fulfillment for ${reference}: status=${verified.status}, expected ${tx.currency} ${tx.amountMinor}, got ${verified.currency} ${verified.amountMinor}.`,
        });
      }
    }
  }

  return NextResponse.json({ ok: true, received: true }, { status: 200 });
}
