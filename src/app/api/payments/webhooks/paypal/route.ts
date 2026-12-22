import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/payments/crypto";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";
import { verifyPayPalWebhookSignature } from "@/lib/payments/gateways/paypal";

interface PayPalWebhookEvent {
  id?: string;
  event_type?: string;
  resource?: {
    id?: string;
    custom_id?: string;
    status?: string;
    amount?: { currency_code?: string; value?: string };
    supplementary_data?: {
      related_ids?: { order_id?: string };
    };
  };
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  let event: PayPalWebhookEvent;
  try {
    event = JSON.parse(rawBody) as PayPalWebhookEvent;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const cfg = await getServerGatewayConfig("PAYPAL");
  if (!cfg.secrets.clientSecret || !cfg.publicConfig.clientId) {
    return NextResponse.json(
      { ok: false, error: "PayPal is not configured." },
      { status: 503 },
    );
  }

  const verification = await verifyPayPalWebhookSignature({
    credentials: {
      clientId: String(cfg.publicConfig.clientId || ""),
      clientSecret: cfg.secrets.clientSecret,
      webhookId: String(cfg.publicConfig.webhookId || ""),
      mode: cfg.mode,
    },
    headers: request.headers,
    webhookEvent: event,
  });

  if (!verification.valid) {
    await logPaymentAudit({
      actorType: "WEBHOOK",
      action: "PAYPAL_WEBHOOK_REJECTED",
      summary: `Rejected PayPal webhook: ${verification.reason || "invalid signature"}`,
    });
    return NextResponse.json(
      { ok: false, error: verification.reason || "Invalid signature" },
      { status: 400 },
    );
  }

  const eventId = event.id;
  const eventType = event.event_type || "unknown";
  if (!eventId) {
    return NextResponse.json({ ok: false, error: "Missing event id" }, { status: 400 });
  }

  const duplicate = await prisma.paymentWebhookEvent.findUnique({
    where: { provider_eventId: { provider: "PAYPAL", eventId } },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }

  await prisma.paymentWebhookEvent.create({
    data: {
      provider: "PAYPAL",
      eventId,
      eventType,
      signatureValid: true,
      payloadHash: sha256Hex(rawBody),
    },
  });

  const resource = event.resource;
  if (eventType === "PAYMENT.CAPTURE.COMPLETED" && resource) {
    const orderId = resource.supplementary_data?.related_ids?.order_id;
    const reference = resource.custom_id;
    const tx = await prisma.paymentTransaction.findFirst({
      where: {
        provider: "PAYPAL",
        OR: [
          ...(reference ? [{ reference }] : []),
          ...(orderId ? [{ providerRef: orderId }] : []),
        ],
      },
    });

    if (tx) {
      const valueNum = resource.amount?.value ? Number(resource.amount.value) : NaN;
      const reportedMinor = Number.isFinite(valueNum) ? Math.round(valueNum * 100) : null;
      const reportedCurrency = resource.amount?.currency_code?.toUpperCase() ?? null;

      if (reportedCurrency === tx.currency && reportedMinor === tx.amountMinor) {
        await completeTransactionAndGrantEntitlement({
          transactionId: tx.id,
          providerReceipt: resource.id ?? orderId ?? tx.reference,
          verifiedBy: "PAYPAL_WEBHOOK",
          actorType: "WEBHOOK",
        });
      } else {
        await logPaymentAudit({
          transactionId: tx.id,
          actorType: "WEBHOOK",
          action: "PAYPAL_AMOUNT_MISMATCH",
          summary: `Blocked fulfillment for ${tx.reference}: expected ${tx.currency} ${tx.amountMinor}, got ${reportedCurrency} ${reportedMinor}.`,
        });
      }
    }
  } else if (
    (eventType === "PAYMENT.CAPTURE.REFUNDED" ||
      eventType === "PAYMENT.CAPTURE.REVERSED") &&
    resource?.id
  ) {
    const tx = await prisma.paymentTransaction.findFirst({
      where: {
        provider: "PAYPAL",
        OR: [
          { providerReceipt: resource.id },
          ...(resource.custom_id ? [{ reference: resource.custom_id }] : []),
        ],
      },
    });
    if (tx) {
      await prisma.$transaction([
        prisma.paymentTransaction.update({
          where: { id: tx.id },
          data: { status: "REFUNDED" },
        }),
        prisma.courseEntitlement.updateMany({
          where: {
            userId: tx.userId,
            itemType: tx.itemType,
            itemId: tx.itemId,
            transactionId: tx.id,
          },
          data: { status: "REVOKED", revokedAt: new Date() },
        }),
      ]);
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "WEBHOOK",
        action: "PAYPAL_REFUND_REVOKED",
        summary: `PayPal ${eventType} on ${tx.reference}; entitlement revoked.`,
      });
    }
  }

  return NextResponse.json({ ok: true, received: true }, { status: 200 });
}
