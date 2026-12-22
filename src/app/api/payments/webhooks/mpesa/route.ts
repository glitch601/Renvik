import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractClientIp, hashIdentifier } from "@/lib/rate-limit";
import { sha256Hex } from "@/lib/payments/crypto";
import { getServerGatewayConfig } from "@/lib/payments/config";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";
import { verifyDarajaCallbackRequest } from "@/lib/payments/gateways/mpesa-daraja";
import {
  MPESA_RECEIPT_RE,
  mapDarajaResultCode,
} from "@/lib/payments/validation";

interface DarajaCallbackPayload {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: {
        Item?: { Name?: string; Value?: string | number }[];
      };
    };
  };
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const providedToken = url.searchParams.get("token");
  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIdentifier(clientIp);
  const rawBody = await request.text();

  const cfg = await getServerGatewayConfig("MPESA_DARAJA");
  const verification = verifyDarajaCallbackRequest({
    providedToken,
    expectedToken: cfg.secrets.callbackSecret || "",
    clientIp,
    mode: cfg.mode,
    enforceIpAllowlist: Boolean(cfg.publicConfig.enforceIpAllowlist),
  });

  if (!verification.valid) {
    await logPaymentAudit({
      actorType: "WEBHOOK",
      action: "DARAJA_CALLBACK_REJECTED",
      summary: `Rejected Daraja M-Pesa callback: ${verification.reason || "unauthorized"}`,
      ipHash,
    });
    return NextResponse.json(
      { ResultCode: 1, ResultDesc: "Unauthorized" },
      { status: 403 },
    );
  }

  let payload: DarajaCallbackPayload;
  try {
    payload = JSON.parse(rawBody) as DarajaCallbackPayload;
  } catch {
    return NextResponse.json(
      { ResultCode: 1, ResultDesc: "Invalid JSON" },
      { status: 400 },
    );
  }

  const stk = payload.Body?.stkCallback;
  const checkoutRequestId = stk?.CheckoutRequestID;
  if (!checkoutRequestId) {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const eventId = `stk:${checkoutRequestId}:${stk?.ResultCode ?? "x"}`;
  const duplicate = await prisma.paymentWebhookEvent.findUnique({
    where: { provider_eventId: { provider: "MPESA_DARAJA", eventId } },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  await prisma.paymentWebhookEvent.create({
    data: {
      provider: "MPESA_DARAJA",
      eventId,
      eventType: `STK_RESULT_${stk?.ResultCode ?? "UNKNOWN"}`,
      signatureValid: true,
      payloadHash: sha256Hex(rawBody),
    },
  });

  const tx = await prisma.paymentTransaction.findFirst({
    where: {
      provider: "MPESA_DARAJA",
      providerRef: checkoutRequestId,
    },
  });

  if (!tx) {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  if (stk?.ResultCode === 0) {
    const items = stk.CallbackMetadata?.Item ?? [];
    const getVal = (name: string) =>
      items.find((i) => i.Name === name)?.Value;

    const paidAmountKes = Number(getVal("Amount"));
    const receiptNumber = String(getVal("MpesaReceiptNumber") || "").trim().toUpperCase();
    const expectedKes = tx.amountMinor / 100;

    if (!Number.isFinite(paidAmountKes) || Math.abs(paidAmountKes - expectedKes) > 1) {
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "WEBHOOK",
        action: "DARAJA_AMOUNT_MISMATCH",
        summary: `Blocked fulfillment for ${tx.reference}: expected KES ${expectedKes}, Daraja reported KES ${paidAmountKes}.`,
        ipHash,
      });
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    if (!receiptNumber || !MPESA_RECEIPT_RE.test(receiptNumber)) {
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "WEBHOOK",
        action: "DARAJA_INVALID_RECEIPT_FORMAT",
        summary: `Rejected Daraja callback for ${tx.reference}: invalid or missing MpesaReceiptNumber ("${receiptNumber || "empty"}").`,
        ipHash,
      });
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const replay = await prisma.paymentTransaction.findFirst({
      where: {
        providerReceipt: receiptNumber,
        id: { not: tx.id },
        status: "COMPLETED",
      },
      select: { id: true },
    });
    if (replay) {
      await logPaymentAudit({
        transactionId: tx.id,
        actorType: "WEBHOOK",
        action: "DARAJA_RECEIPT_REPLAY_BLOCKED",
        summary: `Blocked replayed M-Pesa receipt ${receiptNumber} on ${tx.reference}.`,
        ipHash,
      });
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    await completeTransactionAndGrantEntitlement({
      transactionId: tx.id,
      providerReceipt: receiptNumber,
      verifiedBy: "MPESA_DARAJA_CALLBACK",
      actorType: "WEBHOOK",
      ipHash,
    });
  } else {
    const isCancelled = stk?.ResultCode === 1032;
    const friendlyFailure = mapDarajaResultCode(stk?.ResultCode ?? "unknown");
    await prisma.paymentTransaction.updateMany({
      where: {
        id: tx.id,
        status: { not: "COMPLETED" },
      },
      data: {
        status: isCancelled ? "CANCELLED" : "FAILED",
        failureReason: friendlyFailure.slice(0, 300),
      },
    });
    await logPaymentAudit({
      transactionId: tx.id,
      actorType: "WEBHOOK",
      action: isCancelled ? "DARAJA_USER_CANCELLED" : "DARAJA_STK_FAILED",
      summary: `Daraja ResultCode=${stk?.ResultCode ?? "unknown"} for ${tx.reference}: ${(stk?.ResultDesc || friendlyFailure).slice(0, 200)}`,
      ipHash,
    });
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
