import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { extractClientIp, hashIdentifier } from "@/lib/rate-limit";
import { adminTransactionReviewSchema } from "@/lib/payments/consent";
import {
  completeTransactionAndGrantEntitlement,
  logPaymentAudit,
} from "@/lib/payments/catalog";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const ipHash = hashIdentifier(extractClientIp(request.headers));

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = adminTransactionReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid review decision.",
      },
      { status: 400 },
    );
  }

  const tx = await prisma.paymentTransaction.findUnique({ where: { id } });
  if (!tx) {
    return NextResponse.json(
      { ok: false, message: "Transaction not found." },
      { status: 404 },
    );
  }

  if (parsed.data.decision === "APPROVE") {
    const result = await completeTransactionAndGrantEntitlement({
      transactionId: tx.id,
      providerReceipt: parsed.data.verifiedReceiptCode || tx.providerReceipt || tx.reference,
      verifiedBy: `ADMIN:${guard.admin.email}`,
      actorType: "ADMIN",
      actorId: guard.admin.id,
      adminReviewNote: parsed.data.adminReviewNote,
      ipHash,
    });

    return NextResponse.json({
      ok: true,
      transitioned: result.transitioned,
      status: "COMPLETED",
      message: result.transitioned
        ? `Approved ${tx.reference} and unlocked access for the learner.`
        : `Transaction ${tx.reference} was already completed.`,
    });
  }

  // REJECT
  if (tx.status === "COMPLETED") {
    return NextResponse.json(
      { ok: false, message: "Completed transactions cannot be rejected. Revoke entitlement instead." },
      { status: 409 },
    );
  }

  await prisma.paymentTransaction.update({
    where: { id: tx.id },
    data: {
      status: "FAILED",
      verifiedBy: `ADMIN:${guard.admin.email}`,
      adminReviewNote: parsed.data.adminReviewNote,
      failureReason:
        parsed.data.adminReviewNote || "Payment confirmation code could not be verified.",
    },
  });

  await logPaymentAudit({
    transactionId: tx.id,
    actorType: "ADMIN",
    actorId: guard.admin.id,
    action: "MANUAL_PAYMENT_REJECTED",
    summary: `Admin ${guard.admin.email} rejected ${tx.reference}. Note: ${parsed.data.adminReviewNote || "none"}.`,
    ipHash,
  });

  return NextResponse.json({
    ok: true,
    status: "FAILED",
    message: `Marked ${tx.reference} as rejected.`,
  });
}
