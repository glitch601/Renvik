import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import {
  getAdminCustomerMethodStatusSummary,
  getAdminGatewayConfigs,
  getPaymentSettings,
  runPaymentSecurityChecks,
} from "@/lib/payments/config";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const [
    settings,
    gateways,
    customerMethods,
    securityChecks,
    auditLogs,
    completedRevenueRows,
    awaitingVerificationCount,
    totalCompletedCount,
  ] = await Promise.all([
    getPaymentSettings(),
    getAdminGatewayConfigs(),
    getAdminCustomerMethodStatusSummary(),
    runPaymentSecurityChecks(),
    prisma.paymentAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        id: true,
        transactionId: true,
        actorType: true,
        actorId: true,
        action: true,
        summary: true,
        createdAt: true,
      },
    }),
    prisma.paymentTransaction.aggregate({
      where: { status: "COMPLETED" },
      _sum: { usdEquivalentCents: true },
    }),
    prisma.paymentTransaction.count({
      where: { status: "AWAITING_VERIFICATION" },
    }),
    prisma.paymentTransaction.count({
      where: { status: "COMPLETED" },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    settings,
    gateways,
    customerMethods,
    securityChecks,
    summary: {
      totalRevenueUsdCents: completedRevenueRows._sum.usdEquivalentCents ?? 0,
      completedTransactions: totalCompletedCount,
      awaitingVerification: awaitingVerificationCount,
    },
    auditLogs: auditLogs.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}
