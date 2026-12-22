import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import {
  consumeAdminPaymentConfigRateLimit,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";
import { adminPaymentSettingsSchema } from "@/lib/payments/consent";
import { logPaymentAudit } from "@/lib/payments/catalog";

export async function PATCH(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const rl = await consumeAdminPaymentConfigRateLimit(guard.admin.id);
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

  const parsed = adminPaymentSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid payment settings.",
      },
      { status: 400 },
    );
  }

  const updated = await prisma.paymentSettings.upsert({
    where: { key: "global" },
    create: {
      key: "global",
      ...parsed.data,
      updatedByUserId: guard.admin.id,
    },
    update: {
      ...parsed.data,
      updatedByUserId: guard.admin.id,
    },
  });

  await logPaymentAudit({
    actorType: "ADMIN",
    actorId: guard.admin.id,
    action: "PAYMENT_SETTINGS_UPDATED",
    summary: `Updated billing settings: paymentsEnabled=${updated.paymentsEnabled}, mentorship=${updated.mentorshipPaymentsEnabled}, defaultCurrency=${updated.defaultCurrency}, usdToKesRate=${updated.usdToKesRate}, consentVersion=${updated.consentVersion}.`,
    ipHash: hashIdentifier(extractClientIp(request.headers)),
  });

  return NextResponse.json({
    ok: true,
    settings: {
      paymentsEnabled: updated.paymentsEnabled,
      defaultCurrency: updated.defaultCurrency,
      usdToKesRate: updated.usdToKesRate,
      consentVersion: updated.consentVersion,
      refundPolicySummary: updated.refundPolicySummary,
      mentorshipPaymentsEnabled: updated.mentorshipPaymentsEnabled,
      receiptEmailEnabled: updated.receiptEmailEnabled,
    },
  });
}
