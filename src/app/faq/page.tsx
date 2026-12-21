import type { Metadata } from "next";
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
    <div className="flex min-h-dvh flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main
        id="main-content"
        className="w-full flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12 xl:px-10"
      >
        <div className="glass-card p-6 sm:p-8 lg:p-10">
          <div
            className="mb-8 pb-6"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {BRAND_NAME} Global Knowledge Base &bull; Est. {FOUNDING_YEAR}
            </p>
            <h1
              className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]"
              style={{ color: "var(--text)" }}
            >
              Institutional Overview, Heritage &amp; FAQ
            </h1>
          </div>

          <InstitutionalFaqSection />
        </div>
      </main>

      <SiteFooter contactChannels={contactChannels} />
    </div>
  );
}
