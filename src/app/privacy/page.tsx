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
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Legal
              </p>
              <h1
                className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.02em]"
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

          <p className="mt-5 mb-0 text-[14.5px] leading-[1.65]" style={{ color: "var(--muted)" }}>
            {BRAND_NAME} respects your privacy and processes personal data in
            accordance with GDPR and international data protection standards
            across all jurisdictions we serve.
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
                1. Information We Collect
              </h2>
              <p className="m-0">
                We collect the name and email address you provide during
                registration, your acceptance record for our Terms version, and
                essential session metadata used to protect your account against
                unauthorized access.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                2. Security Practices
              </h2>
              <p className="m-0">
                Passwords are stored using strong Argon2id hashing and are never
                stored in plaintext. One-time email verification codes are stored
                exclusively as cryptographic hashes and expire after 10 minutes.
              </p>
            </section>
            <section
              className="rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                3. Cookies
              </h2>
              <p className="m-0">
                We use strictly necessary httpOnly session cookies for
                authentication, lightweight functional cookies to remember your
                selected class module, return destination, and signed progress
                cache for faster page loading, plus a local theme preference to
                remember your light or dark mode selection.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
