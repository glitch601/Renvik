import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  consumeManualReceiptRateLimit,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";
import { manualReceiptSubmitSchema } from "@/lib/payments/consent";
import { logPaymentAudit } from "@/lib/payments/catalog";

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
  const rl = await consumeManualReceiptRateLimit(session.user.id, clientIp);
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

  const parsed = manualReceiptSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid confirmation code.",
      },
      { status: 400 },
    );
  }

  const { reference, receiptCode, customerNote } = parsed.data;

  const tx = await prisma.paymentTransaction.findUnique({
    where: { reference },
  });

  if (!tx || tx.userId !== session.user.id) {
    return NextResponse.json(
      { ok: false, message: "Payment transaction not found." },
      { status: 404 },
    );
  }

  if (tx.provider !== "PESALINK_DIRECT" && tx.provider !== "MPESA_MANUAL") {
    return NextResponse.json(
      {
        ok: false,
        message: "Manual confirmation codes are only valid for direct PesaLink or manual M-Pesa payments.",
      },
      { status: 400 },
    );
  }

  if (tx.status === "COMPLETED") {
    return NextResponse.json({
      ok: true,
      status: "COMPLETED",
      message: "This payment is already verified and unlocked.",
    });
  }

  // Prevent replay of an already-submitted receipt code across different orders
  const duplicateReceipt = await prisma.paymentTransaction.findFirst({
    where: {
      providerReceipt: receiptCode,
      id: { not: tx.id },
      status: { in: ["AWAITING_VERIFICATION", "COMPLETED"] },
    },
    select: { id: true, reference: true },
  });

  if (duplicateReceipt) {
    await logPaymentAudit({
      transactionId: tx.id,
      actorType: "USER",
      actorId: session.user.id,
      action: "DUPLICATE_RECEIPT_BLOCKED",
      summary: `Blocked duplicate receipt code ${receiptCode} on ${reference}.`,
      ipHash,
    });
    return NextResponse.json(
      {
        ok: false,
        message:
          "This confirmation code has already been submitted for another transaction. Contact support if this is an error.",
      },
      { status: 409 },
    );
  }

  await prisma.paymentTransaction.update({
    where: { id: tx.id },
    data: {
      providerReceipt: receiptCode,
      customerNote,
      status: "AWAITING_VERIFICATION",
      failureReason: null,
    },
  });

  await logPaymentAudit({
    transactionId: tx.id,
    actorType: "USER",
    actorId: session.user.id,
    action: "MANUAL_RECEIPT_SUBMITTED",
    summary: `Learner submitted ${tx.provider} confirmation code ${receiptCode} for ${reference}. Queued for admin verification.`,
    ipHash,
  });

  return NextResponse.json({
    ok: true,
    status: "AWAITING_VERIFICATION",
    reference,
    receiptCode,
    message:
      "Confirmation code received. Our team will verify it and unlock your access shortly.",
  });
}
