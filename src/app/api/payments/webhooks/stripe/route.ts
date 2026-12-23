import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/payments/crypto";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";
import { verifyStripeWebhookSignature } from "@/lib/payments/gateways/stripe";

interface StripeWebhookEvent {
  id?: string;
  type?: string;
  data?: {
    object?: {
      id?: string;
      status?: string;
      amount?: number;
      latest_charge?: string | null;
      payment_status?: string;
      amount_total?: number;
      currency?: string;
      client_reference_id?: string | null;
      payment_intent?: string | null;
      metadata?: Record<string, string>;
    };
  };
}

export async function POST(request: Request) {
  // CRITICAL: Read exact raw body text before any JSON parsing
  const rawBody = await request.text();
  const signatureHeader = request.headers.get("stripe-signature");

  const cfg = await getServerGatewayConfig("STRIPE");
  const webhookSecret = cfg.secrets.webhookSecret || "";
  const verification = verifyStripeWebhookSignature({
    rawBody,
    signatureHeader,
    webhookSecret,
  });

  if (!verification.valid) {
    await logPaymentAudit({
      actorType: "WEBHOOK",
      action: "STRIPE_WEBHOOK_REJECTED",
      summary: `Rejected Stripe webhook: ${verification.reason || "invalid signature"}`,
    });
    return NextResponse.json(
      { ok: false, error: verification.reason || "Invalid signature" },
      { status: 400 },
    );
  }

  let event: StripeWebhookEvent;
  try {
    event = JSON.parse(rawBody) as StripeWebhookEvent;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const eventId = event.id;
  const eventType = event.type || "unknown";
  if (!eventId) {
    return NextResponse.json({ ok: false, error: "Missing event id" }, { status: 400 });
  }

  // Idempotency deduplication
  const existingEvent = await prisma.paymentWebhookEvent.findUnique({
    where: { provider_eventId: { provider: "STRIPE", eventId } },
    select: { id: true },
  });
  if (existingEvent) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }

  await prisma.paymentWebhookEvent.create({
    data: {
      provider: "STRIPE",
      eventId,
      eventType,
      signatureValid: true,
      payloadHash: sha256Hex(rawBody),
    },
  });

  const obj = event.data?.object;
  if (eventType === "payment_intent.succeeded" && obj?.id) {
    const reference = obj.metadata?.reference || null;
    const tx = await prisma.paymentTransaction.findFirst({
      where: {
        provider: "STRIPE",
        OR: [{ providerRef: obj.id }, ...(reference ? [{ reference }] : [])],
      },
    });
    if (tx) {
      const currencyMatches =
        typeof obj.currency === "string" &&
        obj.currency.toUpperCase() === tx.currency;
      const amountMatches =
        typeof obj.amount === "number" && obj.amount === tx.amountMinor;
      if (currencyMatches && amountMatches) {
        await completeTransactionAndGrantEntitlement({
          transactionId: tx.id,
          providerReceipt:
            typeof obj.latest_charge === "string" ? obj.latest_charge : obj.id,
          providerRef: obj.id,
          verifiedBy: "STRIPE_WEBHOOK",
          actorType: "WEBHOOK",
        });
      } else {
        await logPaymentAudit({
          transactionId: tx.id,
          actorType: "WEBHOOK",
          action: "STRIPE_AMOUNT_MISMATCH",
          summary: `Blocked PaymentIntent fulfillment for ${tx.reference}: expected ${tx.currency} ${tx.amountMinor}, got ${obj.currency} ${obj.amount}.`,
        });
      }
    }
  } else if (eventType === "payment_intent.payment_failed" && obj?.id) {
    await prisma.paymentTransaction.updateMany({
      where: {
        provider: "STRIPE",
        providerRef: obj.id,
        status: { not: "COMPLETED" },
      },
      data: {
        status: "FAILED",
        failureReason: "Your card issuer declined the payment.",
      },
    });
  } else if (
    (eventType === "checkout.session.completed" ||
      eventType === "checkout.session.async_payment_succeeded") &&
    obj?.id
  ) {
    const reference = obj.client_reference_id || obj.metadata?.reference || null;
    const tx = await prisma.paymentTransaction.findFirst({
      where: {
        provider: "STRIPE",
        OR: [
          { providerRef: obj.id },
          ...(reference ? [{ reference }] : []),
        ],
      },
    });

    if (tx) {
      const currencyMatches =
        typeof obj.currency === "string" &&
        obj.currency.toUpperCase() === tx.currency;
      const amountMatches =
        typeof obj.amount_total === "number" &&
        obj.amount_total === tx.amountMinor;

      if (obj.payment_status === "paid" && currencyMatches && amountMatches) {
        await completeTransactionAndGrantEntitlement({
          transactionId: tx.id,
          providerReceipt: obj.payment_intent ?? obj.id,
          providerRef: obj.id,
          verifiedBy: "STRIPE_WEBHOOK",
          actorType: "WEBHOOK",
        });
      } else if (!currencyMatches || !amountMatches) {
        await logPaymentAudit({
          transactionId: tx.id,
          actorType: "WEBHOOK",
          action: "STRIPE_AMOUNT_MISMATCH",
          summary: `Blocked fulfillment for ${tx.reference}: expected ${tx.currency} ${tx.amountMinor}, webhook reported ${obj.currency} ${obj.amount_total}.`,
        });
      }
    }
  } else if (eventType === "checkout.session.expired" && obj?.id) {
    await prisma.paymentTransaction.updateMany({
      where: {
        provider: "STRIPE",
        providerRef: obj.id,
        status: { in: ["PENDING", "PROCESSING"] },
      },
      data: { status: "EXPIRED" },
    });
  } else if (eventType === "charge.refunded") {
    const paymentIntent =
      typeof obj?.payment_intent === "string" ? obj.payment_intent : obj?.id;
    if (paymentIntent) {
      const tx = await prisma.paymentTransaction.findFirst({
        where: { provider: "STRIPE", providerReceipt: paymentIntent },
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
          action: "STRIPE_REFUND_REVOKED",
          summary: `Stripe refunded ${tx.reference}; entitlement revoked automatically.`,
        });
      }
    }
  }

  return NextResponse.json({ ok: true, received: true }, { status: 200 });
}
