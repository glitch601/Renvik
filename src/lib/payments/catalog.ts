import { FULL_COURSE_CATEGORIES } from "@/content/classes";
import { sendPaymentReceiptEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { getPaymentSettings } from "@/lib/payments/config";
import type {
  BillingInterval,
  PaymentCurrency,
  PurchasableItemType,
  ResolvedPurchasableItem,
} from "@/lib/payments/types";

export function formatMinorAmount(
  amountMinor: number,
  currency: string,
): string {
  const upper = currency.toUpperCase();
  if (upper === "KES") {
    const whole = Math.round(amountMinor / 100);
    return `KES ${whole.toLocaleString("en-KE")}`;
  }
  return `$${(amountMinor / 100).toFixed(2)} USD`;
}

/**
 * Resolves authoritative server-side pricing for any purchasable item.
 * Client-submitted prices/amounts are NEVER trusted.
 */
export async function resolvePurchasableItem(params: {
  itemType: PurchasableItemType;
  itemId: string;
  preferredCurrency?: PaymentCurrency;
  usdToKesRate?: number;
}): Promise<ResolvedPurchasableItem | null> {
  const settings = await getPaymentSettings();
  const rate = params.usdToKesRate ?? settings.usdToKesRate;

  if (params.itemType === "CRASH_COURSE_MODULE") {
    const mod = FULL_COURSE_CATEGORIES.find((c) => c.id === params.itemId);
    if (!mod || !mod.isPaid || mod.priceUsd <= 0) {
      return null;
    }

    const priceUsdCents = Math.round(mod.priceUsd * 100);
    const priceKesMinor = Math.round(mod.priceUsd * rate) * 100;
    const currency = params.preferredCurrency ?? settings.defaultCurrency;

    return {
      itemType: "CRASH_COURSE_MODULE",
      itemId: mod.id,
      title: `Module ${mod.moduleNumber}: ${mod.title}`,
      summary: mod.briefSummary,
      productKind: "COURSE",
      billingInterval: "ONE_TIME",
      priceUsdCents,
      priceKesMinor,
      amountMinor: currency === "KES" ? priceKesMinor : priceUsdCents,
      currency,
      usdToKesRate: rate,
      returnPath: `/classes/crash-course/${mod.id}`,
    };
  }

  // MANAGED_COURSE or MENTORSHIP
  const course = await prisma.managedCourse.findUnique({
    where: { id: params.itemId },
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      isPublished: true,
      isPaid: true,
      productKind: true,
      priceUsdCents: true,
      priceKes: true,
      billingInterval: true,
      targetUrl: true,
    },
  });

  if (!course || !course.isPublished || !course.isPaid || course.priceUsdCents <= 0) {
    return null;
  }

  const isMentorship = course.productKind === "MENTORSHIP";
  if (params.itemType === "MENTORSHIP" && !isMentorship) {
    return null;
  }
  if (params.itemType === "MANAGED_COURSE" && isMentorship) {
    return null;
  }

  const priceUsdCents = course.priceUsdCents;
  const priceKesWhole =
    typeof course.priceKes === "number" && course.priceKes > 0
      ? course.priceKes
      : Math.round((priceUsdCents / 100) * rate);
  const priceKesMinor = priceKesWhole * 100;
  const currency = params.preferredCurrency ?? settings.defaultCurrency;
  const billingInterval: BillingInterval =
    course.billingInterval === "MONTHLY" || course.billingInterval === "QUARTERLY"
      ? course.billingInterval
      : "ONE_TIME";

  return {
    itemType: isMentorship ? "MENTORSHIP" : "MANAGED_COURSE",
    itemId: course.id,
    title: course.title,
    summary: course.summary,
    productKind: isMentorship ? "MENTORSHIP" : "COURSE",
    billingInterval,
    priceUsdCents,
    priceKesMinor,
    amountMinor: currency === "KES" ? priceKesMinor : priceUsdCents,
    currency,
    usdToKesRate: rate,
    returnPath: course.targetUrl?.startsWith("/") ? course.targetUrl : "/classes/tracks",
  };
}

export async function hasUserEntitlement(
  userId: string,
  itemType: PurchasableItemType,
  itemId: string,
): Promise<boolean> {
  const row = await prisma.courseEntitlement.findUnique({
    where: {
      userId_itemType_itemId: {
        userId,
        itemType,
        itemId,
      },
    },
    select: { status: true, expiresAt: true },
  });

  if (!row || row.status !== "ACTIVE") return false;
  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) return false;
  return true;
}

export async function getUserUnlockedItems(userId: string): Promise<{
  moduleIds: Set<string>;
  courseIds: Set<string>;
  mentorshipIds: Set<string>;
}> {
  const now = new Date();
  try {
    const rows = await prisma.courseEntitlement.findMany({
      where: {
        userId,
        status: "ACTIVE",
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { itemType: true, itemId: true },
    });

    const moduleIds = new Set<string>();
    const courseIds = new Set<string>();
    const mentorshipIds = new Set<string>();

    for (const r of rows) {
      if (r.itemType === "CRASH_COURSE_MODULE") moduleIds.add(r.itemId);
      else if (r.itemType === "MANAGED_COURSE") courseIds.add(r.itemId);
      else if (r.itemType === "MENTORSHIP") mentorshipIds.add(r.itemId);
    }
    return { moduleIds, courseIds, mentorshipIds };
  } catch (error) {
    console.error("[payments/catalog] Failed loading entitlements:", error);
    return {
      moduleIds: new Set(),
      courseIds: new Set(),
      mentorshipIds: new Set(),
    };
  }
}

export async function logPaymentAudit(params: {
  transactionId?: string | null;
  actorType: "USER" | "ADMIN" | "WEBHOOK" | "SYSTEM";
  actorId?: string | null;
  action: string;
  summary: string;
  ipHash?: string | null;
}): Promise<void> {
  try {
    await prisma.paymentAuditLog.create({
      data: {
        transactionId: params.transactionId ?? null,
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        action: params.action,
        summary: params.summary.slice(0, 1000),
        ipHash: params.ipHash ?? null,
      },
    });
  } catch (error) {
    console.error("[payments/audit] Failed writing audit log:", error);
  }
}

function computeEntitlementExpiry(interval: string | undefined): Date | null {
  if (interval === "MONTHLY") {
    return new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
  }
  if (interval === "QUARTERLY") {
    return new Date(Date.now() + 92 * 24 * 60 * 60 * 1000);
  }
  return null;
}

/**
 * Atomically transitions a transaction to COMPLETED (idempotent) and grants
 * the corresponding CourseEntitlement in a single PostgreSQL transaction.
 */
export async function completeTransactionAndGrantEntitlement(params: {
  transactionId: string;
  providerReceipt?: string | null;
  providerRef?: string | null;
  verifiedBy: string;
  actorType: "WEBHOOK" | "ADMIN" | "SYSTEM";
  actorId?: string | null;
  adminReviewNote?: string | null;
  ipHash?: string | null;
}): Promise<{ transitioned: boolean; transaction: { id: string; reference: string; status: string } }> {
  const now = new Date();

  const txResult = await prisma.$transaction(async (tx) => {
    const existing = await tx.paymentTransaction.findUnique({
      where: { id: params.transactionId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!existing) {
      throw new Error("Transaction not found.");
    }

    if (existing.status === "COMPLETED") {
      return { transitioned: false, existing, billingInterval: "ONE_TIME" };
    }

    const updatedCount = await tx.paymentTransaction.updateMany({
      where: {
        id: existing.id,
        status: { not: "COMPLETED" },
      },
      data: {
        status: "COMPLETED",
        providerReceipt: params.providerReceipt ?? existing.providerReceipt,
        providerRef: params.providerRef ?? existing.providerRef,
        verifiedAt: now,
        verifiedBy: params.verifiedBy,
        adminReviewNote: params.adminReviewNote ?? existing.adminReviewNote,
        failureReason: null,
      },
    });

    if (updatedCount.count === 0) {
      return { transitioned: false, existing, billingInterval: "ONE_TIME" };
    }

    let billingInterval = "ONE_TIME";
    if (
      existing.itemType === "MANAGED_COURSE" ||
      existing.itemType === "MENTORSHIP"
    ) {
      const course = await tx.managedCourse.findUnique({
        where: { id: existing.itemId },
        select: { billingInterval: true },
      });
      if (course?.billingInterval) {
        billingInterval = course.billingInterval;
      }
    }

    const expiresAt = computeEntitlementExpiry(billingInterval);

    await tx.courseEntitlement.upsert({
      where: {
        userId_itemType_itemId: {
          userId: existing.userId,
          itemType: existing.itemType,
          itemId: existing.itemId,
        },
      },
      create: {
        userId: existing.userId,
        itemType: existing.itemType,
        itemId: existing.itemId,
        status: "ACTIVE",
        transactionId: existing.id,
        grantedBy: params.actorType === "ADMIN" ? "ADMIN" : "PAYMENT",
        grantedAt: now,
        expiresAt,
      },
      update: {
        status: "ACTIVE",
        transactionId: existing.id,
        grantedBy: params.actorType === "ADMIN" ? "ADMIN" : "PAYMENT",
        grantedAt: now,
        expiresAt,
        revokedAt: null,
      },
    });

    await tx.paymentAuditLog.create({
      data: {
        transactionId: existing.id,
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        action: "PAYMENT_COMPLETED",
        summary: `Completed ${existing.reference} (${formatMinorAmount(existing.amountMinor, existing.currency)}) via ${existing.provider} and granted entitlement for ${existing.itemTitle}. Verified by ${params.verifiedBy}.`,
        ipHash: params.ipHash ?? null,
      },
    });

    return { transitioned: true, existing, billingInterval };
  });

  if (txResult.transitioned) {
    const settings = await getPaymentSettings().catch(() => null);
    if (settings?.receiptEmailEnabled !== false && txResult.existing.user?.email) {
      void sendPaymentReceiptEmail({
        to: txResult.existing.user.email,
        name: txResult.existing.user.name || "Trader",
        reference: txResult.existing.reference,
        itemTitle: txResult.existing.itemTitle,
        amountFormatted: formatMinorAmount(
          txResult.existing.amountMinor,
          txResult.existing.currency,
        ),
        provider: txResult.existing.provider,
        receiptCode: params.providerReceipt ?? txResult.existing.providerReceipt ?? txResult.existing.reference,
        paidAt: now.toISOString(),
      }).catch((err) => {
        console.error("[payments/receipt] Non-blocking receipt email failed:", err instanceof Error ? err.message : String(err));
      });
    }
  }

  return {
    transitioned: txResult.transitioned,
    transaction: {
      id: txResult.existing.id,
      reference: txResult.existing.reference,
      status: "COMPLETED",
    },
  };
}
