import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import {
  APP_URL,
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  SEO_KEYWORDS,
} from "@/lib/brand";
import { FAQ_ITEMS, getFaqPlainTextAnswer } from "@/content/faq";
import { SiteHeader } from "@/components/site-header";
import { GuildGuideAgent } from "@/components/faq/guide-agent";
import {
  InstitutionalFaqSection,
  SiteFooter,
} from "@/components/seo-section";

const faqTitle = "Global Prop-Firm & Institutional Trading Academy FAQ";
const faqDescription = `Official knowledge base for ${BRAND_NAME} (founded ${FOUNDING_YEAR} as ${LEGACY_BRAND_NAME}). Explore global prop-firm sponsorships, funded trader incubation, AI trade journal diagnostics, 4-term syllabi, and our 2025 global rebrand.`;

export const metadata: Metadata = {
  title: faqTitle,
  description: faqDescription,
  keywords: [
    ...SEO_KEYWORDS,
    `${BRAND_NAME} FAQ`,
    `African School of Forex rebrand to ${BRAND_NAME}`,
    "prop firm cohort sponsorship FAQ",
    "how to pass 1-step and 2-step prop firm evaluations",
    "AI trade journal diagnostics trading academy",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/faq",
    siteName: BRAND_NAME,
    title: `${faqTitle} | ${BRAND_NAME}`,
    description: faqDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${faqTitle} | ${BRAND_NAME}`,
    description: faqDescription,
  },
};

export const dynamic = "force-dynamic";

const baseUrl = APP_URL.replace(/\/$/, "");

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${baseUrl}/faq#faqpage`,
  url: `${baseUrl}/faq`,
  name: `${BRAND_NAME} Global Institutional Overview & FAQ`,
  description: faqDescription,
  inLanguage: "en",
  isPartOf: { "@id": `${baseUrl}/#website` },
  about: { "@id": `${baseUrl}/#organization` },
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: getFaqPlainTextAnswer(item),
    },
  })),
};

export default async function FaqPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="editorial-grid-bg flex min-h-dvh flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main id="main-content" className="landing-body-gradient w-full flex-1">
        <div className="mx-auto w-full max-w-[1680px] space-y-14 px-4 py-10 sm:px-6 sm:py-14 lg:space-y-16 lg:px-8 lg:py-16 xl:px-10">
          {/* Open editorial page header — zero enclosing card box */}
          <header
            className="pb-10"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <div className="faq-hero-grid">
            <div className="min-w-0">
            <p className="landing-eyebrow m-0">
              {BRAND_NAME} Global Knowledge Base &middot; Est. {FOUNDING_YEAR}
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
                Institutional Overview,{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  Heritage &amp; FAQ
                </em>
              </h1>
              <p
                className="mt-5 mb-0 max-w-[62ch] text-[17.5px] leading-[1.78] sm:text-[19px]"
                style={{ color: "var(--muted)" }}
              >
                Clear answers on our{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  four-term curriculum, prop-firm incubation pathways
                </span>
                ,{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  AI trade journal telemetry, account verification
                </span>
                , and global rebrand from{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {LEGACY_BRAND_NAME}
                </span>
                .
              </p>
              <p
                className="mt-4 mb-0 text-[14.5px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                Ask Guild Guide on the laptop, or search the guides below.
              </p>
            </div>

            {/* Quiet inline facts strip (borrowed from /events) */}
            <dl className="mt-8 mb-0 flex flex-wrap gap-x-10 gap-y-3">
              {[
                { value: String(FAQ_ITEMS.length), label: "Institutional guides", color: "var(--p1)" },
                { value: "4", label: "Graded academic terms", color: "var(--status)" },
                { value: "38+", label: "Countries served", color: "var(--label)" },
                { value: "100%", label: "Educational only", color: "var(--p1)" },
              ].map((item) => (
                <div key={item.label} className="flex items-baseline gap-2.5">
                  <dt
                    className="font-editorial text-[24px] font-semibold tracking-[-0.02em]"
                    style={{ color: item.color }}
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
            </div>

            {/* Interactive Guild Guide assistant (FAQ + About + Help knowledge, ticket handoff) */}
            <GuildGuideAgent
              isSignedIn={isSignedIn}
              userName={session?.user?.name ?? null}
              userEmail={session?.user?.email ?? null}
            />
            </div>
          </header>

          {/* Main open-canvas overview + interactive FAQ explorer */}
          <InstitutionalFaqSection />

          {/* Flat editorial support handoff band */}
          <section
            aria-labelledby="faq-help-handoff"
            className="flex flex-col items-start justify-between gap-6 pt-12 lg:flex-row lg:items-center"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <div className="max-w-[58ch]">
              <p className="landing-eyebrow m-0">Still have a question?</p>
              <h2
                id="faq-help-handoff"
                className="font-editorial mt-2 mb-0 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] sm:text-[36px]"
                style={{ color: "var(--text)" }}
              >
                Visit the Help Center or reach our{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  support desk directly.
                </em>
              </h2>
              <p
                className="mt-4 mb-0 text-[17.5px] leading-[1.78] sm:text-[18.5px]"
                style={{ color: "var(--muted)" }}
              >
                Need assistance with{" "}
                <span className="font-medium" style={{ color: "var(--status)" }}>
                  6-digit email verification codes
                </span>
                ,{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  password recovery
                </span>
                , or{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  partnership inquiries
                </span>
                ? Our team responds through our official channels listed below.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/help"
                className="btn-primary h-11 px-6 text-[14px] no-underline"
              >
                <span>Go to Help Center</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events/sponsorships"
                className="btn-secondary h-11 px-6 text-[14px] no-underline"
              >
                Sponsorship Inquiries
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter contactChannels={contactChannels} />
    </div>
  );
}
