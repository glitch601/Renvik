import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND_NAME} collects, safeguards, and processes global student and B2B partner account information.`,
  alternates: { canonical: "/privacy" },
};

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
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
                Legal
              </p>
              <h1
                className="font-editorial mt-2 mb-0 text-[28px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Privacy Policy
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
            <span className="font-semibold" style={{ color: "var(--text)" }}>
              {BRAND_NAME}
            </span>{" "}
            respects your privacy and processes personal data in accordance with{" "}
            <span className="font-medium" style={{ color: "var(--p1)" }}>
              GDPR and international data protection standards
            </span>{" "}
            across all jurisdictions we serve.
          </p>

          <div
            className="mt-6 grid gap-5 pt-6 text-[15px] leading-[1.72] md:grid-cols-3"
            style={{ color: "var(--muted)", borderTop: "1px solid var(--line)" }}
          >
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--label)" }}>
                <em className="italic">1. Information We Collect</em>
              </h2>
              <p className="m-0">
                We collect the{" "}
                <span className="font-medium" style={{ color: "var(--text)" }}>
                  name and email address
                </span>{" "}
                you provide during registration, your acceptance record for our{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  Terms version
                </span>
                , and essential session metadata used to protect your account
                against unauthorized access.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--p1)" }}>
                <em className="italic">2. Security Practices</em>
              </h2>
              <p className="m-0">
                Passwords are stored using strong{" "}
                <span className="font-semibold" style={{ color: "var(--p1)" }}>
                  Argon2id hashing
                </span>{" "}
                and are never stored in plaintext. One-time email verification
                codes are stored exclusively as cryptographic hashes and expire
                after{" "}
                <span className="font-semibold" style={{ color: "var(--status)" }}>
                  10 minutes
                </span>
                .
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-editorial mt-0 mb-2 text-[22px] font-semibold" style={{ color: "var(--status)" }}>
                <em className="italic">3. Cookies</em>
              </h2>
              <p className="m-0">
                We use strictly necessary{" "}
                <span className="font-medium" style={{ color: "var(--text)" }}>
                  httpOnly session cookies
                </span>{" "}
                for authentication, lightweight functional cookies to remember
                your selected class module, return destination, and signed
                progress cache for faster page loading, plus a local theme
                preference to remember your light or dark mode selection.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
