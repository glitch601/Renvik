import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Risk Disclaimer",
  description: `Important trading risk disclaimer for ${BRAND_NAME} educational classes and events.`,
  alternates: { canonical: "/disclaimer" },
};

export const dynamic = "force-dynamic";

export default async function DisclaimerPage() {
  const session = await auth().catch(() => null);
  const isSignedIn = Boolean(session?.user?.id);

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} />
      <main className="w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
        <div className="glass-card p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Risk Notice
              </p>
              <h1
                className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Risk Disclaimer
              </h1>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth#signup" className="btn-primary h-10 px-4 text-[13.5px] no-underline">
                Back to Registration
              </Link>
              <Link href="/" className="btn-secondary h-10 px-4 text-[13.5px] no-underline">
                Back to Home
              </Link>
            </div>
          </div>

          <div
            className="mt-6 grid gap-5 pt-6 text-[14.5px] leading-[1.65] md:grid-cols-3"
            style={{ color: "var(--muted)", borderTop: "1px solid var(--line)" }}
          >
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[16px] font-bold" style={{ color: "var(--text)" }}>
                High Risk of Loss
              </h2>
              <p className="m-0">
                Trading foreign exchange (forex), CFDs, and other leveraged
                financial instruments carries a high level of risk and may not be
                suitable for every individual. You can lose some or all of your
                invested capital. Never trade money you cannot afford to lose.
              </p>
            </div>
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[16px] font-bold" style={{ color: "var(--text)" }}>
                Educational Platform Only
              </h2>
              <p className="m-0">
                {BRAND_NAME} is an international educational platform only.
                Nothing presented in our classes, webinars, global hybrid
                summits, AI journal audits, or study programs constitutes
                financial, investment, legal, or tax advice, nor a
                recommendation to buy or sell any financial instrument.
              </p>
            </div>
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[16px] font-bold" style={{ color: "var(--text)" }}>
                Illustrative Benchmarks
              </h2>
              <p className="m-0">
                Any charts, equity curves, or member stories displayed on this
                site are illustrative only. Past performance is not indicative of
                future results, and individual outcomes are not typical.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
