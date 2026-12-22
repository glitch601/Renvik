import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Authentication required." },
      { status: 401 },
    );
  }

  const [transactions, entitlements] = await Promise.all([
    prisma.paymentTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        reference: true,
        itemType: true,
        itemId: true,
        itemTitle: true,
        provider: true,
        paymentChannel: true,
        mode: true,
        currency: true,
        amountMinor: true,
        usdEquivalentCents: true,
        status: true,
        providerReceipt: true,
        payerPhoneMasked: true,
        failureReason: true,
        consentVersion: true,
        consentAcceptedAt: true,
        verifiedAt: true,
        adminReviewNote: true,
        createdAt: true,
      },
    }),
    prisma.courseEntitlement.findMany({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      orderBy: { grantedAt: "desc" },
      select: {
        id: true,
        itemType: true,
        itemId: true,
        status: true,
        grantedBy: true,
        grantedAt: true,
        expiresAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    transactions: transactions.map((t) => ({
      ...t,
      consentAcceptedAt: t.consentAcceptedAt.toISOString(),
      verifiedAt: t.verifiedAt?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
    })),
    entitlements: entitlements.map((e) => ({
      ...e,
      grantedAt: e.grantedAt.toISOString(),
      expiresAt: e.expiresAt?.toISOString() ?? null,
    })),
  });
}
