import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of Use for ${BRAND_NAME}, an international trading education and prop-firm incubation platform.`,
  alternates: { canonical: "/terms" },
};

export const dynamic = "force-dynamic";

export default async function TermsPage() {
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
                Legal &middot; Version {CURRENT_TERMS_VERSION}
              </p>
              <h1
                className="font-editorial mt-2 mb-0 text-[28px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Terms of Use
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

          <p className="mt-5 mb-0 max-w-[68ch] text-[17.5px] leading-[1.78]" style={{ color: "var(--muted)" }}>
            Welcome to{" "}
            <span className="font-semibold" style={{ color: "var(--text)" }}>
              {BRAND_NAME}
            </span>{" "}
            (originally established in{" "}
            <span className="font-semibold" style={{ color: "var(--status)" }}>
              2021
            </span>{" "}
            as the{" "}
            <span className="font-semibold" style={{ color: "var(--text)" }}>
              African School of Forex
            </span>
            ). By creating an account or signing in, you agree to these Terms of
            Use governing our{" "}
            <span className="font-medium" style={{ color: "var(--p1)" }}>
              global educational classes, quantitative labs, hybrid summits, and
              study programs
            </span>
            .
          </p>

          <div
            className="mt-6 grid gap-5 pt-6 text-[15px] leading-[1.72] md:grid-cols-3"
            style={{ color: "var(--muted)", borderTop: "1px solid var(--line)" }}
          >
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--p1)" }}>
                <em className="italic">1. Education Only</em>
              </h2>
              <p className="m-0">
                All materials, live sessions, and recordings are strictly for{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  educational purposes
                </span>
                .{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {BRAND_NAME}
                </span>{" "}
                does not provide financial advice, personalized investment
                recommendations, trade signals, or account management services.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--label)" }}>
                <em className="italic">2. Account Security</em>
              </h2>
              <p className="m-0">
                You are responsible for keeping your login credentials private.
                Accounts support up to{" "}
                <span className="font-semibold" style={{ color: "var(--status)" }}>
                  6 active device sessions
                </span>
                ; signing in on a{" "}
                <span className="font-semibold" style={{ color: "var(--status)" }}>
                  7th device
                </span>{" "}
                automatically revokes the oldest session.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--status)" }}>
                <em className="italic">3. Updates to Terms</em>
              </h2>
              <p className="m-0">
                When these Terms are updated to a new version, you will be asked
                to review and accept the{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  updated version
                </span>{" "}
                before continuing to use your account.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
