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
                className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Risk Notice
              </p>
              <h1
                className="font-editorial mt-2 mb-0 text-[28px] font-semibold tracking-[-0.02em]"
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
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--status)" }}>
                <em className="italic">High Risk of Loss</em>
              </h2>
              <p className="m-0 text-[15px] leading-[1.72]">
                Trading{" "}
                <span className="font-medium" style={{ color: "var(--text)" }}>
                  foreign exchange (forex), CFDs, and other leveraged financial
                  instruments
                </span>{" "}
                carries a{" "}
                <span className="font-semibold" style={{ color: "var(--status)" }}>
                  high level of risk
                </span>{" "}
                and may not be suitable for every individual. You can lose some
                or all of your invested capital. Never trade money you cannot
                afford to lose.
              </p>
            </div>
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--p1)" }}>
                <em className="italic">Educational Platform Only</em>
              </h2>
              <p className="m-0 text-[15px] leading-[1.72]">
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {BRAND_NAME}
                </span>{" "}
                is an{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  international educational platform only
                </span>
                . Nothing presented in our classes, webinars, global hybrid
                summits, AI journal audits, or study programs constitutes
                financial, investment, legal, or tax advice, nor a
                recommendation to buy or sell any financial instrument.
              </p>
            </div>
            <div
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--label)" }}>
                <em className="italic">Illustrative Benchmarks</em>
              </h2>
              <p className="m-0 text-[15px] leading-[1.72]">
                Any{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  charts, equity curves, or member stories
                </span>{" "}
                displayed on this site are illustrative only.{" "}
                <span className="font-medium" style={{ color: "var(--text)" }}>
                  Past performance is not indicative of future results
                </span>
                , and individual outcomes are not typical.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
