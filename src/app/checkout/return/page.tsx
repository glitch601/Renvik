import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { CheckoutReturnClient } from "@/components/payments/checkout-return-client";

export const metadata: Metadata = {
  title: "Payment Verification",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{
    ref?: string | string[];
    provider?: string | string[];
    token?: string | string[];
  }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth#signin");
  }

  const resolved = await searchParams;
  const ref = (Array.isArray(resolved.ref) ? resolved.ref[0] : resolved.ref) ?? "";
  const provider =
    (Array.isArray(resolved.provider)
      ? resolved.provider[0]
      : resolved.provider) ?? "";
  const paypalOrderId =
    (Array.isArray(resolved.token) ? resolved.token[0] : resolved.token) ?? "";

  if (!/^TTG-\d{6}-[A-F0-9]{8}$/.test(ref)) {
    redirect("/dashboard?section=billing");
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader
        isSignedIn={true}
        isAdmin={session.user.role === "ADMIN"}
      />
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <CheckoutReturnClient
          reference={ref}
          provider={provider.toUpperCase()}
          paypalOrderId={paypalOrderId}
        />
      </main>
    </div>
  );
}
