import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { APP_URL, BRAND_NAME, SEO_KEYWORDS } from "@/lib/brand";
import { FAQ_ITEMS, getFaqPlainTextAnswer } from "@/content/faq";
import { SiteHeader } from "@/components/site-header";
import {
  InstitutionalFaqSection,
  SiteFooter,
} from "@/components/seo-section";

const faqTitle = "Forex & Prop-Firm Trading Academy Kenya FAQ";
const faqDescription = `Comprehensive FAQ for ${BRAND_NAME}, a forex trading academy in Kenya and trading school in Nairobi. Explore our 4-term curriculum, prop-firm evaluation prep, risk management training, Nairobi workshops, and education-only compliance.`;

export const metadata: Metadata = {
  title: faqTitle,
  description: faqDescription,
  keywords: [
    ...SEO_KEYWORDS,
    "forex trading academy Kenya FAQ",
    "prop firm evaluation rules Kenya",
    "Renvik Labs curriculum",
    "Nairobi trading workshops schedule",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    locale: "en_KE",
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
  name: `${BRAND_NAME} Academy Overview & FAQ`,
  description: faqDescription,
  inLanguage: "en-KE",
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
              {BRAND_NAME} Knowledge Base
            </p>
            <h1
              className="font-heading mt-2 mb-0 text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]"
              style={{ color: "var(--text)" }}
            >
              Academy Overview &amp; FAQ
            </h1>
          </div>

          <InstitutionalFaqSection />
        </div>
      </main>

      <SiteFooter contactChannels={contactChannels} />
    </div>
  );
}
