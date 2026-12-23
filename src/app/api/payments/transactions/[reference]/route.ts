import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumePaymentVerifyRateLimit, extractClientIp } from "@/lib/rate-limit";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  resolvePurchasableItem,
} from "@/lib/payments/catalog";
import {
  retrieveStripeCheckoutSession,
  retrieveStripePaymentIntent,
} from "@/lib/payments/gateways/stripe";
import { verifyPaystackTransaction } from "@/lib/payments/gateways/paystack";
import { queryDarajaStkPushStatus } from "@/lib/payments/gateways/mpesa-daraja";
import { mapDarajaResultCode } from "@/lib/payments/validation";
import type { PurchasableItemType } from "@/lib/payments/types";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Authentication required." },
      { status: 401 },
    );
  }

  const { reference } = await context.params;
  if (!/^TTG-\d{6}-[A-F0-9]{8}$/.test(reference)) {
    return NextResponse.json(
      { ok: false, message: "Invalid payment reference." },
      { status: 400 },
    );
  }

  const tx = await prisma.paymentTransaction.findUnique({
    where: { reference },
  });

  if (!tx) {
    return NextResponse.json(
      { ok: false, message: "Transaction not found." },
      { status: 404 },
    );
  }

  const isOwner = tx.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return NextResponse.json(
      { ok: false, message: "Forbidden." },
      { status: 403 },
    );
  }

  const url = new URL(request.url);
  const shouldVerify = url.searchParams.get("verify") === "1";

  let currentStatus = tx.status;
  let currentReceipt = tx.providerReceipt;
  let currentFailure = tx.failureReason;
  let currentVerifiedAt = tx.verifiedAt;

  if (shouldVerify && currentStatus !== "COMPLETED" && tx.providerRef) {
    const clientIp = extractClientIp(request.headers);
    const rl = await consumePaymentVerifyRateLimit(session.user.id, clientIp);
    if (rl.allowed) {
      try {
        if (tx.provider === "STRIPE") {
          const cfg = await getServerGatewayConfig("STRIPE");
          if (cfg.secrets.secretKey) {
            if (tx.providerRef.startsWith("pi_")) {
              const pi = await retrieveStripePaymentIntent(
                {
                  secretKey: cfg.secrets.secretKey,
                  mode: cfg.mode,
                },
                tx.providerRef,
              );
              const matchesRef = pi.metadataReference === tx.reference;
              const matchesAmount =
                pi.amount === tx.amountMinor && pi.currency === tx.currency;
              if (pi.status === "succeeded" && matchesRef && matchesAmount) {
                await completeTransactionAndGrantEntitlement({
                  transactionId: tx.id,
                  providerReceipt: pi.latestChargeId ?? pi.id,
                  verifiedBy: "STRIPE_INTENT_VERIFY",
                  actorType: "SYSTEM",
                });
                currentStatus = "COMPLETED";
                currentReceipt = pi.latestChargeId ?? pi.id;
                currentVerifiedAt = new Date();
              } else if (pi.status === "canceled") {
                await prisma.paymentTransaction.update({
                  where: { id: tx.id },
                  data: { status: "CANCELLED" },
                });
                currentStatus = "CANCELLED";
              }
            } else {
              const stripeSession = await retrieveStripeCheckoutSession(
                {
                  secretKey: cfg.secrets.secretKey,
                  mode: cfg.mode,
                },
                tx.providerRef,
              );
              const matchesRef =
                stripeSession.clientReferenceId === tx.reference ||
                stripeSession.metadataReference === tx.reference;
              const matchesAmount =
                stripeSession.amountTotal === tx.amountMinor &&
                stripeSession.currency === tx.currency;

              if (
                stripeSession.paymentStatus === "paid" &&
                matchesRef &&
                matchesAmount
              ) {
                await completeTransactionAndGrantEntitlement({
                  transactionId: tx.id,
                  providerReceipt: stripeSession.paymentIntentId ?? stripeSession.id,
                  verifiedBy: "STRIPE_SERVER_VERIFY",
                  actorType: "SYSTEM",
                });
                currentStatus = "COMPLETED";
                currentReceipt = stripeSession.paymentIntentId ?? stripeSession.id;
                currentVerifiedAt = new Date();
              } else if (stripeSession.status === "expired") {
                await prisma.paymentTransaction.update({
                  where: { id: tx.id },
                  data: { status: "EXPIRED" },
                });
                currentStatus = "EXPIRED";
              }
            }
          }
        } else if (tx.provider === "PAYSTACK") {
          const cfg = await getServerGatewayConfig("PAYSTACK");
          if (cfg.secrets.secretKey) {
            const ps = await verifyPaystackTransaction(
              {
                secretKey: cfg.secrets.secretKey,
                mode: cfg.mode,
              },
              tx.reference,
            );
            const matchesAmount =
              ps.amountMinor === tx.amountMinor && ps.currency === tx.currency;
            if (ps.status === "success" && matchesAmount) {
              await completeTransactionAndGrantEntitlement({
                transactionId: tx.id,
                providerReceipt: ps.receipt ?? ps.reference,
                verifiedBy: "PAYSTACK_SERVER_VERIFY",
                actorType: "SYSTEM",
              });
              currentStatus = "COMPLETED";
              currentReceipt = ps.receipt ?? ps.reference;
              currentVerifiedAt = new Date();
            } else if (ps.status === "failed" || ps.status === "abandoned") {
              await prisma.paymentTransaction.update({
                where: { id: tx.id },
                data: { status: "FAILED", failureReason: `Paystack status: ${ps.status}` },
              });
              currentStatus = "FAILED";
              currentFailure = `Paystack status: ${ps.status}`;
            }
          }
        } else if (tx.provider === "MPESA_DARAJA") {
          const cfg = await getServerGatewayConfig("MPESA_DARAJA");
          if (cfg.ready && cfg.secrets.consumerKey) {
            const queryRes = await queryDarajaStkPushStatus({
              credentials: {
                consumerKey: cfg.secrets.consumerKey,
                consumerSecret: cfg.secrets.consumerSecret || "",
                passkey: cfg.secrets.passkey || "",
                callbackSecret: cfg.secrets.callbackSecret || "",
                shortCode: String(cfg.publicConfig.shortCode || ""),
                partyB: String(cfg.publicConfig.partyB || ""),
                transactionType:
                  cfg.publicConfig.transactionType === "CustomerBuyGoodsOnline"
                    ? "CustomerBuyGoodsOnline"
                    : "CustomerPayBillOnline",
                enforceIpAllowlist: Boolean(cfg.publicConfig.enforceIpAllowlist),
                mode: cfg.mode,
              },
              checkoutRequestId: tx.providerRef,
            });
            // Note: ResultCode 0 confirms success, though MpesaReceiptNumber arrives via webhook.
            // Only mark failure on definitive non-zero error codes (e.g. 1032 cancelled).
            if (queryRes.resultCode !== "0") {
              const isCancelled = queryRes.resultCode === "1032";
              const friendlyMessage = mapDarajaResultCode(queryRes.resultCode);
              await prisma.paymentTransaction.update({
                where: { id: tx.id },
                data: {
                  status: isCancelled ? "CANCELLED" : "FAILED",
                  failureReason: friendlyMessage.slice(0, 300),
                },
              });
              currentStatus = isCancelled ? "CANCELLED" : "FAILED";
              currentFailure = friendlyMessage;
            }
          }
        }
      } catch (err) {
        console.warn(
          `[payments/verify] Non-fatal verify error for ${reference}:`,
          err instanceof Error ? err.message : String(err),
        );
      }
    }
  }

  const item = await resolvePurchasableItem({
    itemType: tx.itemType as PurchasableItemType,
    itemId: tx.itemId,
  }).catch(() => null);

  return NextResponse.json({
    ok: true,
    transaction: {
      id: tx.id,
      reference: tx.reference,
      itemType: tx.itemType,
      itemId: tx.itemId,
      itemTitle: tx.itemTitle,
      provider: tx.provider,
      paymentChannel: tx.paymentChannel,
      mode: tx.mode,
      currency: tx.currency,
      amountMinor: tx.amountMinor,
      status: currentStatus,
      providerReceipt: currentReceipt,
      payerPhoneMasked: tx.payerPhoneMasked,
      failureReason: currentFailure,
      consentVersion: tx.consentVersion,
      consentAcceptedAt: tx.consentAcceptedAt.toISOString(),
      verifiedAt: currentVerifiedAt?.toISOString() ?? null,
      adminReviewNote: tx.adminReviewNote,
      createdAt: tx.createdAt.toISOString(),
      returnPath: item?.returnPath ?? "/classes",
    },
  });
}
