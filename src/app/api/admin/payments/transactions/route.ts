import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim().toUpperCase();
  const provider = url.searchParams.get("provider")?.trim().toUpperCase();
  const query = url.searchParams.get("q")?.trim();

  const transactions = await prisma.paymentTransaction.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(provider && provider !== "ALL" ? { provider } : {}),
      ...(query
        ? {
            OR: [
              { reference: { contains: query, mode: "insensitive" } },
              { providerReceipt: { contains: query, mode: "insensitive" } },
              { itemTitle: { contains: query, mode: "insensitive" } },
              { user: { email: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return NextResponse.json({
    ok: true,
    transactions: transactions.map((t) => ({
      id: t.id,
      reference: t.reference,
      itemType: t.itemType,
      itemId: t.itemId,
      itemTitle: t.itemTitle,
      provider: t.provider,
      paymentChannel: t.paymentChannel,
      mode: t.mode,
      currency: t.currency,
      amountMinor: t.amountMinor,
      usdEquivalentCents: t.usdEquivalentCents,
      status: t.status,
      providerRef: t.providerRef,
      providerReceipt: t.providerReceipt,
      payerPhoneMasked: t.payerPhoneMasked,
      customerNote: t.customerNote,
      failureReason: t.failureReason,
      consentVersion: t.consentVersion,
      consentAcceptedAt: t.consentAcceptedAt.toISOString(),
      verifiedAt: t.verifiedAt?.toISOString() ?? null,
      verifiedBy: t.verifiedBy,
      adminReviewNote: t.adminReviewNote,
      expiresAt: t.expiresAt?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      user: t.user,
    })),
  });
}
