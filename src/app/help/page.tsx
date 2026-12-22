import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/seo-section";
import {
  buildContactHref,
  type PublicContactChannel,
} from "@/lib/contact-channels";
import { BRAND_NAME, FOUNDING_YEAR } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Help & Support",
  description: `Account, verification, and learning support for ${BRAND_NAME}.`,
  alternates: { canonical: "/help" },
};

export const dynamic = "force-dynamic";

function ChannelIcon({
  channel,
  className = "h-4 w-4",
}: {
  channel: PublicContactChannel;
  className?: string;
}) {
  if (channel.kind === "EMAIL") {
    return <Mail className={className} aria-hidden="true" />;
  }
  if (channel.kind === "PHONE") {
    return <Phone className={className} aria-hidden="true" />;
  }
  const lower = channel.platform.toLowerCase();
  if (lower.includes("telegram")) {
    return <Send className={className} aria-hidden="true" />;
  }
  if (lower.includes("whatsapp") || lower.includes("discord")) {
    return <MessageCircle className={className} aria-hidden="true" />;
  }
  return <Globe className={className} aria-hidden="true" />;
}

const HELP_GUIDES = [
  {
    id: "email-verification",
    index: "01",
    eyebrow: "Registration & OTP",
    title: "Email Verification Codes",
    body: `After signing up, check your inbox and spam folder for a 6-digit verification code from ${BRAND_NAME}. Codes expire after 10 minutes and you can request a fresh code after the 60-second cooldown timer resets.`,
    tips: [
      "Search your spam, junk, or promotions folder for the latest code if it does not arrive within a minute.",
      "Always enter the most recent code — requesting a new OTP automatically invalidates the previous one.",
    ],
    cta: { href: "/auth#signup", label: "Go to Sign In / Register" },
  },
  {
    id: "forgot-password",
    index: "02",
    eyebrow: "Account Recovery",
    title: "Forgot Your Password?",
    body: "If you originally registered with Google, return to the Sign In screen and choose \"Continue with Google\" for immediate access. For email and password account recovery, contact our support desk from your registered email address.",
    tips: [
      "Include your registered email address and approximate sign-up date so the desk can verify ownership quickly.",
      "Never share your password or 6-digit OTP verification code with anyone — support will never ask for them.",
    ],
    cta: { href: "/auth", label: "Return to Sign In" },
  },
  {
    id: "account-access",
    index: "03",
    eyebrow: "Multi-Device Portal",
    title: "Google Sign-In & Session Access",
    body: `Your ${BRAND_NAME} portal account synchronizes lesson completions, comprehension checks, and webinar reservations across up to 6 devices with encrypted session cookies.`,
    tips: [
      "Keep using the same authentication method (email/password or Google) you selected during registration.",
      "If you hit a Terms update prompt, accept the latest version to resume full dashboard and course access.",
    ],
    cta: { href: "/dashboard", label: "Open Student Dashboard" },
  },
  {
    id: "classes-progress",
    index: "04",
    eyebrow: "Curriculum & Labs",
    title: "Course Progress & CRASH-101 Access",
    body: "New learners can unlock all 5 modules (15 structured lessons) of the Trading Industry & Prop-Firm Crash Course (CRASH-101) along with interactive risk calculators immediately after verifying their free account.",
    tips: [
      "Progress is saved to your cloud study record each time you complete a lesson or self-check.",
      "Live webinars and HD studio replays are organized in UTC inside the Classes hub.",
    ],
    cta: { href: "/classes", label: "Browse Classes & Labs" },
  },
  {
    id: "educational-scope",
    index: "05",
    eyebrow: "Compliance & Policy",
    title: "Educational Scope & Risk Disclaimer",
    body: `${BRAND_NAME} is strictly an educational trading institution and prop-firm incubation partner. We never issue buy/sell trade signals, run copy-trading rooms, custody client funds, or offer personalized financial advice.`,
    tips: [
      "All foundational and intermediate cohorts train on simulated demo accounts before any evaluation attempts.",
      "Review our Terms, Privacy Policy, and Risk Disclaimer for full governance details.",
    ],
    cta: { href: "/disclaimer", label: "Read Risk Disclaimer" },
  },
] as const;

export default async function HelpPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  const directContacts = contactChannels.filter(
    (item) => item.kind === "EMAIL" || item.kind === "PHONE",
  );
  const socialChannels = contactChannels.filter(
    (item) => item.kind === "SOCIAL",
  );

  return (
    <div className="editorial-grid-bg flex min-h-dvh flex-col">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main id="main-content" className="landing-body-gradient w-full flex-1">
        <div className="mx-auto w-full max-w-[1680px] space-y-14 px-4 py-10 sm:px-6 sm:py-14 lg:space-y-16 lg:px-8 lg:py-16 xl:px-10">
          {/* Open editorial page header — zero enclosing card box */}
          <header
            className="pb-10"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <p className="landing-eyebrow m-0">
              {BRAND_NAME} Support &middot; Est. {FOUNDING_YEAR}
            </p>

            <div className="mt-3 max-w-[64ch]">
              <h1
                className="font-editorial m-0 font-semibold tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(34px, 4.6vw, 58px)",
                  lineHeight: 1.05,
                }}
              >
                Help Center &amp;{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  Direct Support
                </em>
              </h1>
              <p
                className="mt-4 mb-0 max-w-[58ch] text-[15.5px] leading-[1.68] sm:text-[16.5px]"
                style={{ color: "var(--muted)" }}
              >
                Guidance for registration, email verification codes, account
                recovery, and accessing your classes — plus every official
                channel to reach our desk directly.
              </p>
            </div>

            {/* Quiet inline facts strip (borrowed from /events) */}
            <dl className="mt-8 mb-0 flex flex-wrap gap-x-10 gap-y-3">
              {[
                { value: "6-digit", label: "Email OTP verification" },
                { value: "10 min", label: "Verification code validity" },
                { value: "60 sec", label: "OTP resend cooldown" },
                { value: "6", label: "Synced devices per account" },
              ].map((item) => (
                <div key={item.label} className="flex items-baseline gap-2.5">
                  <dt
                    className="font-editorial text-[22px] font-semibold tracking-[-0.02em]"
                    style={{ color: "var(--text)" }}
                  >
                    {item.value}
                  </dt>
                  <dd
                    className="m-0 text-[13px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </header>

          {/* Flat editorial anchor jump bar */}
          <nav
            aria-label="Jump to help topic"
            className="flex flex-wrap gap-x-6 gap-y-2.5 pb-6"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            {HELP_GUIDES.map((guide) => (
              <a
                key={guide.id}
                href={`#${guide.id}`}
                className="text-[12.5px] font-semibold tracking-[0.06em] uppercase no-underline transition-colors hover:text-[var(--label)]"
                style={{ color: "var(--muted)" }}
              >
                <span className="mr-1.5 tabular-nums" style={{ color: "var(--label)" }}>
                  {guide.index}
                </span>
                {guide.title}
              </a>
            ))}
          </nav>

          {/* Hairline-divided support guide rows (zero cards) */}
          <section aria-labelledby="support-guides-heading">
            <h2 id="support-guides-heading" className="sr-only">
              Support Guides
            </h2>
            <div className="divide-y" style={{ borderColor: "var(--line)" }}>
              {HELP_GUIDES.map((guide) => (
                <article
                  key={guide.id}
                  id={guide.id}
                  className="grid scroll-mt-24 gap-6 py-9 lg:grid-cols-12 lg:gap-12"
                  style={{ borderColor: "var(--line)" }}
                >
                  <div className="lg:col-span-5">
                    <div className="flex items-baseline gap-4">
                      <span
                        className="font-editorial text-[22px] leading-none font-semibold tabular-nums"
                        style={{ color: "var(--label)" }}
                      >
                        {guide.index}
                      </span>
                      <div>
                        <p
                          className="m-0 text-[10.5px] font-bold tracking-[0.16em] uppercase"
                          style={{ color: "var(--label)" }}
                        >
                          {guide.eyebrow}
                        </p>
                        <h3
                          className="font-editorial mt-1.5 mb-0 text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] sm:text-[28px]"
                          style={{ color: "var(--text)" }}
                        >
                          {guide.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 lg:col-span-7">
                    <p
                      className="m-0 max-w-[68ch] text-[15px] leading-[1.72]"
                      style={{ color: "var(--muted)" }}
                    >
                      {guide.body}
                    </p>

                    <ul
                      className="m-0 max-w-[68ch] list-none space-y-2 p-0 pl-4"
                      style={{ borderLeft: "2px solid var(--line-strong)" }}
                    >
                      {guide.tips.map((tip) => (
                        <li
                          key={tip}
                          className="text-[13.5px] leading-[1.6]"
                          style={{ color: "var(--muted)" }}
                        >
                          {tip}
                        </li>
                      ))}
                    </ul>

                    <div className="pt-1">
                      <Link
                        href={guide.cta.href}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline underline-offset-4 hover:underline"
                        style={{ color: "var(--label)" }}
                      >
                        <span>{guide.cta.label}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Flat hairline-divided Direct Contact & Official Channels ledger */}
          {contactChannels.length > 0 ? (
            <section
              id="direct-contact"
              aria-labelledby="direct-contact-heading"
              className="scroll-mt-24 pt-12"
              style={{ borderTop: "1px solid var(--line)" }}
            >
              <div className="max-w-[64ch]">
                <p className="landing-eyebrow m-0">
                  Direct Support &amp; Official Socials
                </p>
                <h2
                  id="direct-contact-heading"
                  className="font-editorial mt-2 mb-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[38px]"
                  style={{ color: "var(--text)" }}
                >
                  Contact our team{" "}
                  <em className="italic" style={{ color: "var(--p1)" }}>
                    directly.
                  </em>
                </h2>
                <p
                  className="mt-3 mb-0 text-[14.5px] leading-[1.68]"
                  style={{ color: "var(--muted)" }}
                >
                  Use any of the official emails, phone lines, or social
                  channels below to reach our support and partnerships desk.
                </p>
              </div>

              <div className="mt-10 grid gap-12 lg:grid-cols-12">
                {directContacts.length > 0 ? (
                  <div className={socialChannels.length > 0 ? "lg:col-span-6" : "lg:col-span-12"}>
                    <p
                      className="m-0 pb-3 text-[11px] font-bold tracking-[0.16em] uppercase"
                      style={{
                        color: "var(--label)",
                        borderBottom: "1px solid var(--line)",
                      }}
                    >
                      Email &amp; Phone Desks
                    </p>
                    <ul
                      className="m-0 list-none divide-y p-0"
                      style={{ borderColor: "var(--line)" }}
                    >
                      {directContacts.map((item) => {
                        const href = buildContactHref(item);
                        return (
                          <li
                            key={item.id}
                            style={{ borderColor: "var(--line)" }}
                          >
                            <a
                              href={href}
                              className="group flex items-center justify-between gap-4 py-4 no-underline"
                            >
                              <div className="flex min-w-0 items-start gap-3.5">
                                <span
                                  className="mt-0.5 shrink-0"
                                  style={{ color: "var(--label)" }}
                                >
                                  <ChannelIcon channel={item} />
                                </span>
                                <div className="min-w-0">
                                  <span
                                    className="font-heading block text-[15px] font-bold transition-colors group-hover:text-[var(--label)]"
                                    style={{ color: "var(--text)" }}
                                  >
                                    {item.label}
                                  </span>
                                  <span
                                    className="block break-all text-[13.5px]"
                                    style={{ color: "var(--muted)" }}
                                  >
                                    {item.value}
                                    {item.handle ? ` · ${item.handle}` : ""}
                                  </span>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                style={{ color: "var(--label)" }}
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}

                {socialChannels.length > 0 ? (
                  <div className={directContacts.length > 0 ? "lg:col-span-6" : "lg:col-span-12"}>
                    <p
                      className="m-0 pb-3 text-[11px] font-bold tracking-[0.16em] uppercase"
                      style={{
                        color: "var(--label)",
                        borderBottom: "1px solid var(--line)",
                      }}
                    >
                      Official Social Channels
                    </p>
                    <ul
                      className="m-0 list-none divide-y p-0"
                      style={{ borderColor: "var(--line)" }}
                    >
                      {socialChannels.map((item) => {
                        const href = buildContactHref(item);
                        return (
                          <li
                            key={item.id}
                            style={{ borderColor: "var(--line)" }}
                          >
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between gap-4 py-4 no-underline"
                            >
                              <div className="flex min-w-0 items-start gap-3.5">
                                <span
                                  className="mt-0.5 shrink-0"
                                  style={{ color: "var(--label)" }}
                                >
                                  <ChannelIcon channel={item} />
                                </span>
                                <div className="min-w-0">
                                  <span
                                    className="font-heading block text-[15px] font-bold transition-colors group-hover:text-[var(--label)]"
                                    style={{ color: "var(--text)" }}
                                  >
                                    {item.label}
                                  </span>
                                  <span
                                    className="block text-[13.5px]"
                                    style={{ color: "var(--muted)" }}
                                  >
                                    {item.platform}
                                    {item.handle ? ` · ${item.handle}` : ""}
                                  </span>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                style={{ color: "var(--label)" }}
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* Flat editorial handoff band */}
          <section
            aria-labelledby="help-faq-handoff"
            className="flex flex-col items-start justify-between gap-6 pt-12 lg:flex-row lg:items-center"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <div className="max-w-[58ch]">
              <p className="landing-eyebrow m-0">Looking for programme details?</p>
              <h2
                id="help-faq-handoff"
                className="font-editorial mt-2 mb-0 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[36px]"
                style={{ color: "var(--text)" }}
              >
                Explore our full{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  institutional FAQ.
                </em>
              </h2>
              <p
                className="mt-3 mb-0 text-[14.5px] leading-[1.68]"
                style={{ color: "var(--muted)" }}
              >
                Read searchable guides on our curriculum, prop-firm challenge
                preparation, AI trade journal tools, global access, and 2021–2026
                rebrand history.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/faq"
                className="btn-primary h-11 px-6 text-[14px] no-underline"
              >
                <span>Browse FAQ</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/"
                className="btn-secondary h-11 px-6 text-[14px] no-underline"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter contactChannels={contactChannels} />
    </div>
  );
}
