import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { CheckoutClient } from "@/components/payments/checkout-client";
import { getCustomerCheckoutConfig } from "@/lib/payments/config";
import {
  hasUserEntitlement,
  resolvePurchasableItem,
} from "@/lib/payments/catalog";
import {
  PURCHASABLE_ITEM_TYPES,
  type PurchasableItemType,
} from "@/lib/payments/types";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface CheckoutPageProps {
  searchParams: Promise<{
    type?: string | string[];
    id?: string | string[];
    cancelled?: string | string[];
  }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect("/auth#signin");
  }

  const resolved = await searchParams;
  const rawType = Array.isArray(resolved.type) ? resolved.type[0] : resolved.type;
  const rawId = Array.isArray(resolved.id) ? resolved.id[0] : resolved.id;
  const cancelled =
    (Array.isArray(resolved.cancelled)
      ? resolved.cancelled[0]
      : resolved.cancelled) === "1";

  if (
    !rawType ||
    !rawId ||
    !(PURCHASABLE_ITEM_TYPES as readonly string[]).includes(rawType)
  ) {
    redirect("/classes");
  }

  const itemType = rawType as PurchasableItemType;
  const checkoutConfig = await getCustomerCheckoutConfig();

  const item = await resolvePurchasableItem({
    itemType,
    itemId: rawId,
    usdToKesRate: checkoutConfig.usdToKesRate,
  });

  if (!item) {
    notFound();
  }

  const alreadyOwned = await hasUserEntitlement(
    session.user.id,
    item.itemType,
    item.itemId,
  );
  if (alreadyOwned) {
    redirect(item.returnPath);
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader
        isSignedIn={true}
        isAdmin={session.user.role === "ADMIN"}
      />
      {session.user.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <main className="px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <CheckoutClient
          brandName={BRAND_NAME}
          userEmail={session.user.email}
          userName={session.user.name ?? ""}
          item={item}
          checkoutConfig={checkoutConfig}
          cancelled={cancelled}
        />
      </main>
    </div>
  );
}
