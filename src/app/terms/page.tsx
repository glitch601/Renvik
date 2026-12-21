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
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Legal &middot; Version {CURRENT_TERMS_VERSION}
              </p>
              <h1
                className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.02em]"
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

          <p className="mt-5 mb-0 text-[14.5px] leading-[1.65]" style={{ color: "var(--muted)" }}>
            Welcome to {BRAND_NAME} (originally established in 2021 as the
            African School of Forex). By creating an account or signing in, you
            agree to these Terms of Use governing our global educational
            classes, quantitative labs, hybrid summits, and study programs.
          </p>

          <div
            className="mt-6 grid gap-5 pt-6 text-[14.5px] leading-[1.65] md:grid-cols-3"
            style={{ color: "var(--muted)", borderTop: "1px solid var(--line)" }}
          >
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                1. Education Only
              </h2>
              <p className="m-0">
                All materials, live sessions, and recordings are strictly for
                educational purposes. {BRAND_NAME} does not provide financial
                advice, personalized investment recommendations, trade signals, or
                account management services.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                2. Account Security
              </h2>
              <p className="m-0">
                You are responsible for keeping your login credentials private.
                Accounts support up to 6 active device sessions; signing in on a
                7th device automatically revokes the oldest session.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                3. Updates to Terms
              </h2>
              <p className="m-0">
                When these Terms are updated to a new version, you will be asked
                to review and accept the updated version before continuing to use
                your account.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
