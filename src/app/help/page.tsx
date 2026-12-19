import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { PublicContactSocialsStrip } from "@/components/contact-socials-section";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Help & Support",
  description: `Account, verification, and learning support for ${BRAND_NAME}.`,
  alternates: { canonical: "/help" },
};

export const dynamic = "force-dynamic";

export default async function HelpPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />
      <main className="w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
        <div className="glass-card p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Support
              </p>
              <h1
                className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Help Center
              </h1>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/faq" className="btn-secondary h-10 px-4 text-[13.5px] no-underline">
                View FAQ
              </Link>
              <Link href="/auth#signup" className="btn-primary h-10 px-4 text-[13.5px] no-underline">
                Sign In / Register
              </Link>
              <Link href="/" className="btn-secondary h-10 px-4 text-[13.5px] no-underline">
                Back to Home
              </Link>
            </div>
          </div>

          <div
            className="mt-8 grid gap-5 pt-6 text-[14.5px] leading-[1.65] md:grid-cols-2"
            style={{ color: "var(--muted)", borderTop: "1px solid var(--line)" }}
          >
            <section
              id="email-verification"
              className="scroll-mt-20 rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                Email Verification Codes
              </h2>
              <p className="m-0">
                After signing up, check your inbox and spam folder for a 6-digit
                code from {BRAND_NAME}. Codes expire after 10 minutes and you
                can request a new code after the 60-second cooldown.
              </p>
            </section>

            <section
              id="forgot-password"
              className="scroll-mt-20 rounded-2xl p-5"
              style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}
            >
              <h2 className="font-heading mt-0 mb-2 text-[17px] font-bold" style={{ color: "var(--text)" }}>
                Forgot Your Password?
              </h2>
              <p className="m-0">
                If you originally registered with Google, return to the Sign In
                card and use &ldquo;Continue with Google&rdquo;. For email and
                password account recovery, contact support from your registered
                email address.
              </p>
            </section>
          </div>
          {contactChannels.length > 0 ? (
            <div
              className="mt-8 pt-6"
              style={{ borderTop: "1px solid var(--line)" }}
            >
              <PublicContactSocialsStrip
                channels={contactChannels}
                sectionId="direct-contact"
                eyebrow="Direct Support & Official Socials"
                title="Contact Our Team Directly"
                subtitle="Use any of the official emails, phone numbers, or social channels below to reach our support desk."
              />
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
