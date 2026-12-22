import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { TradingSymbolTicker } from "@/components/portfolio/trading-symbol-ticker";
import { ImpactHighlightCarousel } from "@/components/about/impact-highlight-carousel";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  ABOUT_IMPACT_CAROUSEL_SLIDES,
  ABOUT_SEO_KEYWORDS,
  ABOUT_TICKER_KEYWORDS,
  ABOUT_TICKER_SYMBOLS,
  ECOSYSTEM_PLATFORMS,
  OFFICIAL_PARTNER_AMBASSADORS,
  STUDENT_TESTIMONIALS,
} from "@/content/about";
import {
  APP_URL,
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";

const aboutTitle =
  "About Us | 200K+ Traders Mentored, Student Stories & FundedNext / Deriv Partner";
const aboutDescription = `Discover ${BRAND_NAME} (formerly ${LEGACY_BRAND_NAME}, est. ${FOUNDING_YEAR}): 100,000+ clients mentored across Africa, over 100,000+ traders globally, featured student success articles, and Official Partner & Brand Ambassador for FundedNext and Deriv.`;

export const metadata: Metadata = {
  title: aboutTitle,
  description: aboutDescription,
  keywords: ABOUT_SEO_KEYWORDS,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/about",
    siteName: BRAND_NAME,
    title: `${aboutTitle} | ${BRAND_NAME}`,
    description: aboutDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${aboutTitle} | ${BRAND_NAME}`,
    description: aboutDescription,
  },
};

export const dynamic = "force-dynamic";

const baseUrl = APP_URL.replace(/\/$/, "");
const FEATURED_STUDENT_ARTICLES = STUDENT_TESTIMONIALS.slice(0, 3);

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${baseUrl}/about#aboutpage`,
      url: `${baseUrl}/about`,
      name: `About ${BRAND_NAME} — Student Stories, Global Reach & Official Partnerships`,
      description: aboutDescription,
      inLanguage: "en",
      isPartOf: { "@id": `${baseUrl}/#website` },
      about: { "@id": `${baseUrl}/#organization` },
      mainEntity: { "@id": `${baseUrl}/#organization` },
    },
    {
      "@type": "ItemList",
      "@id": `${baseUrl}/about#featured-student-articles`,
      name: `${BRAND_NAME} Featured Student Success Articles`,
      itemListElement: FEATURED_STUDENT_ARTICLES.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Article",
          headline: item.articleHeadline,
          author: {
            "@type": "Person",
            name: item.name,
          },
          url: `${baseUrl}/about/stories#${item.id}`,
        },
      })),
    },
  ],
};

export default async function AboutPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";
  const primaryHref = isSignedIn ? "/dashboard" : "/auth#signup";

  return (
    <div className="editorial-grid-bg min-h-dvh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main id="main-content" className="landing-body-gradient w-full">
        <div className="mx-auto w-full max-w-[1680px] space-y-16 px-4 py-12 sm:space-y-20 sm:px-6 lg:px-8 lg:py-16 xl:px-10">
          {/* ================================================================
              1. SIMPLE, HIGH-CONTRAST EDITORIAL HERO (NO CARD BOX)
          ================================================================ */}
          <section
            id="about-overview"
            aria-labelledby="about-hero-heading"
            className="mx-auto max-w-4xl scroll-mt-20 text-center"
          >
            <p className="landing-eyebrow m-0">
              About {BRAND_NAME} &middot; Est. {FOUNDING_YEAR} &middot; Official
              Partner &amp; Brand Ambassador for FundedNext &amp; Deriv
            </p>

            <h1
              id="about-hero-heading"
              className="font-editorial mt-4 mb-0 font-semibold tracking-[-0.02em]"
              style={{
                color: "var(--text)",
                fontSize: "clamp(36px, 5vw, 68px)",
                lineHeight: 1.04,
              }}
            >
              Built for disciplined traders across{" "}
              <em className="italic" style={{ color: "var(--p1)" }}>
                Africa &amp; the world.
              </em>
            </h1>

            <p
              className="mx-auto mt-6 mb-0 max-w-[66ch] text-[17.5px] leading-[1.78] sm:text-[19px]"
              style={{ color: "var(--muted)" }}
            >
              Founded in{" "}
              <span className="font-semibold" style={{ color: "var(--status)" }}>
                {FOUNDING_YEAR}
              </span>{" "}
              as{" "}
              <span className="font-semibold" style={{ color: "var(--text)" }}>
                {LEGACY_BRAND_NAME}
              </span>{" "}
              and rebranded in{" "}
              <span className="font-semibold" style={{ color: "var(--status)" }}>
                {REBRAND_YEAR}
              </span>{" "}
              to{" "}
              <span className="font-semibold" style={{ color: "var(--text)" }}>
                {BRAND_NAME}
              </span>
              , we have mentored{" "}
              <span className="font-medium" style={{ color: "var(--label)" }}>
                100,000+ clients across Africa
              </span>{" "}
              and{" "}
              <span className="font-medium" style={{ color: "var(--label)" }}>
                100,000+ traders globally
              </span>{" "}
              through{" "}
              <span className="font-medium" style={{ color: "var(--p1)" }}>
                personalised mentorship, institutional partnerships, and
                structured market education
              </span>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#student-articles"
                className="btn-primary h-11 px-6 text-[14.5px] no-underline"
              >
                <span>Read Student Articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#official-partners"
                className="btn-secondary h-11 px-6 text-[14.5px] no-underline"
                style={{ backgroundColor: "var(--card)" }}
              >
                <Handshake className="h-4 w-4" aria-hidden="true" />
                <span>FundedNext &amp; Deriv Partners</span>
              </a>
            </div>
          </section>

          {/* ================================================================
              2. IMPACT CAROUSEL & 200K+ ECOSYSTEM (SAME ROW, CLEAN & SIMPLE)
          ================================================================ */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-8">
              <ImpactHighlightCarousel slides={ABOUT_IMPACT_CAROUSEL_SLIDES} />
            </div>

            <aside
              aria-label="Combined reach and official ecosystem partners"
              className="arch-grid flex h-full flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-4"
            >
              <div>
                <p className="landing-eyebrow m-0">
                  Combined Reach &amp; Ecosystem
                </p>
                <p
                  className="font-editorial mt-3 mb-0 font-semibold leading-none"
                  style={{
                    color: "var(--status)",
                    fontSize: "clamp(40px, 4vw, 56px)",
                  }}
                >
                  200,000+
                </p>
                <p
                  className="mt-2 mb-0 text-[14px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  Africa &amp; global traders mentored
                </p>
              </div>

              <div className="space-y-2">
                {ECOSYSTEM_PLATFORMS.map((platform, idx) => (
                  <div
                    key={platform.name}
                    className="flex items-center gap-3 px-3.5 py-2.5"
                    style={{
                      backgroundColor:
                        idx < 2 ? "rgba(60, 215, 157, 0.09)" : "var(--input)",
                      border: `1px solid ${
                        idx < 2 ? "var(--line-strong)" : "var(--line)"
                      }`,
                    }}
                  >
                    {idx < 2 ? (
                      <BadgeCheck
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--status)" }}
                        aria-hidden="true"
                      />
                    ) : (
                      <ShieldCheck
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--label)" }}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <span
                        className="font-editorial block text-[14px] font-semibold leading-tight"
                        style={{ color: "var(--text)" }}
                      >
                        {platform.name}
                      </span>
                      <span
                        className="block truncate text-[12px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {platform.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>

        {/* Full-width high-contrast text carousel under the row */}
        <TradingSymbolTicker
          symbols={ABOUT_TICKER_SYMBOLS}
          keywords={ABOUT_TICKER_KEYWORDS}
          variant="prominent"
          showTopBorder
        />

        <div className="mx-auto w-full max-w-[1680px] space-y-20 px-4 py-14 sm:space-y-24 sm:px-6 lg:px-8 lg:py-20 xl:px-10">
          {/* ================================================================
              3. OFFICIAL PARTNERS AS EDITORIAL ARTICLE ROWS
          ================================================================ */}
          <section
            id="official-partners"
            aria-labelledby="partners-heading"
            className="scroll-mt-24 space-y-12"
          >
            <div className="max-w-[66ch]">
              <p className="landing-eyebrow m-0">
                Official Partnerships &amp; Brand Ambassadorship
              </p>
              <h2
                id="partners-heading"
                className="font-editorial mt-2.5 mb-0 font-semibold leading-[1.1]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(30px, 3.6vw, 46px)",
                }}
              >
                Official Partner &amp; Brand Ambassador for{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  FundedNext and Deriv
                </em>
              </h2>
            </div>

            <div className="space-y-12">
              {OFFICIAL_PARTNER_AMBASSADORS.map((partner, idx) => {
                const imageFirst = idx % 2 === 0;
                return (
                  <article
                    key={partner.id}
                    className="arch-grid grid overflow-hidden lg:grid-cols-12"
                  >
                    <figure
                      className={`relative m-0 min-h-[280px] lg:col-span-5 ${
                        imageFirst ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <Image
                        src={partner.imageUrl}
                        alt={partner.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 560px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(4, 21, 34, 0.86) 0%, transparent 55%)",
                        }}
                      />
                      <figcaption className="absolute right-5 bottom-5 left-5">
                        <span className="block text-[11px] font-bold tracking-[0.18em] uppercase text-[#4CE2AA]">
                          {partner.name} &times; {BRAND_NAME}
                        </span>
                        <span className="font-editorial mt-1 block text-[15px] font-semibold text-white">
                          {partner.imageCaption}
                        </span>
                      </figcaption>
                    </figure>

                    <div
                      className={`flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-7 lg:p-10 ${
                        imageFirst ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-bold tracking-[0.1em] uppercase">
                        <span style={{ color: "var(--status)" }}>
                          {partner.partnershipStatus}
                        </span>
                        <span style={{ color: "var(--line-strong)" }}>|</span>
                        <span style={{ color: "var(--label)" }}>
                          {partner.roleTitle}
                        </span>
                      </div>

                      <h3
                        className="font-editorial m-0 font-semibold leading-[1.15]"
                        style={{
                          color: "var(--text)",
                          fontSize: "clamp(24px, 2.5vw, 34px)",
                        }}
                      >
                        {partner.headline}
                      </h3>

                      <p
                        className="m-0 max-w-[62ch] text-[15.5px] leading-[1.72]"
                        style={{ color: "var(--muted)" }}
                      >
                        {partner.summary}
                      </p>

                      <ul className="m-0 list-none space-y-2.5 pt-1 p-0">
                        {partner.benefitsForMentees.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[14.5px] leading-[1.58]"
                            style={{ color: "var(--text)" }}
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: "var(--p1)" }}
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ================================================================
              4. OUR MISSION & HERITAGE (CLEAR 2-COLUMN SPLIT)
          ================================================================ */}
          <section
            id="mission-heritage"
            aria-labelledby="mission-heading"
            className="grid scroll-mt-24 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12"
          >
            <div className="space-y-5 lg:col-span-6">
              <p className="landing-eyebrow m-0">Our Mission &amp; Heritage</p>
              <h2
                id="mission-heading"
                className="font-editorial m-0 font-semibold leading-[1.06] tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(32px, 3.6vw, 48px)",
                }}
              >
                Practical mentorship built on{" "}
                <em className="italic" style={{ color: "var(--label)" }}>
                  risk discipline, not hype.
                </em>
              </h2>
              <p
                className="m-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                style={{ color: "var(--muted)" }}
              >
                What started in{" "}
                <span className="font-semibold" style={{ color: "var(--status)" }}>
                  {FOUNDING_YEAR}
                </span>{" "}
                as{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {LEGACY_BRAND_NAME}
                </span>{" "}
                has grown into{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {BRAND_NAME}
                </span>{" "}
                — guiding traders through{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  structured market education, risk management
                </span>
                , and{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  audited evaluation readiness
                </span>
                .
              </p>

              <dl
                className="m-0 grid grid-cols-3 pt-6"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <div className="pr-4">
                  <dd
                    className="font-editorial m-0 text-[30px] font-semibold leading-none sm:text-[36px]"
                    style={{ color: "var(--p1)" }}
                  >
                    100K+
                  </dd>
                  <dt
                    className="mt-1.5 text-[13px] font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    Mentored across Africa
                  </dt>
                </div>
                <div
                  className="px-4"
                  style={{ borderLeft: "1px solid var(--line)" }}
                >
                  <dd
                    className="font-editorial m-0 text-[30px] font-semibold leading-none sm:text-[36px]"
                    style={{ color: "var(--label)" }}
                  >
                    100K+
                  </dd>
                  <dt
                    className="mt-1.5 text-[13px] font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    Mentored globally
                  </dt>
                </div>
                <div
                  className="pl-4"
                  style={{ borderLeft: "1px solid var(--line)" }}
                >
                  <dd
                    className="font-editorial m-0 text-[30px] font-semibold leading-none sm:text-[36px]"
                    style={{ color: "var(--status)" }}
                  >
                    {FOUNDING_YEAR}
                  </dd>
                  <dt
                    className="mt-1.5 text-[13px] font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    Year established
                  </dt>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <div
                className="relative aspect-[16/10.5] w-full overflow-hidden"
                style={{ border: "1px solid var(--line)" }}
              >
                <Image
                  src="/images/programs/mentorship-roundtable.jpg"
                  alt="Mentors and students reviewing trade journals and risk management frameworks at The Trader's Guild"
                  fill
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(4, 21, 34, 0.78) 0%, transparent 55%)",
                  }}
                />
                <p className="font-editorial absolute right-5 bottom-4 left-5 m-0 text-[15px] font-semibold text-white">
                  Zero Signals &middot; 100% Structured Trading Education
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================
              5. FEATURED STUDENT ARTICLES (EXACTLY 3 + LINK TO ALL STORIES)
          ================================================================ */}
          <section
            id="student-articles"
            aria-labelledby="student-articles-heading"
            className="scroll-mt-24 space-y-10"
          >
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-[62ch]">
                <p className="landing-eyebrow m-0">
                  Student &amp; Mentee Articles
                </p>
                <h2
                  id="student-articles-heading"
                  className="font-editorial mt-2.5 mb-0 font-semibold leading-[1.1]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(30px, 3.6vw, 46px)",
                  }}
                >
                  Stories from students who{" "}
                  <em className="italic" style={{ color: "var(--p1)" }}>
                    excelled with us.
                  </em>
                </h2>
                <p
                  className="mt-3 mb-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                  style={{ color: "var(--muted)" }}
                >
                  Three featured experiences from mentees who turned{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    risk discipline
                  </span>{" "}
                  into{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    funded consistency
                  </span>
                  .
                </p>
              </div>

              <Link
                href="/about/stories"
                className="btn-secondary h-11 shrink-0 px-5 text-[14px] no-underline"
                style={{ backgroundColor: "var(--card)" }}
              >
                <span>View all {STUDENT_TESTIMONIALS.length} stories</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {FEATURED_STUDENT_ARTICLES.map((article) => (
                <article
                  key={article.id}
                  className="arch-grid flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={article.imageUrl}
                      alt={article.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(4, 21, 34, 0.84) 0%, transparent 58%)",
                      }}
                    />
                    <span
                      className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] uppercase"
                      style={{
                        backgroundColor: "rgba(4, 21, 34, 0.84)",
                        color: "#3CD79D",
                        border: "1px solid rgba(60, 215, 157, 0.4)",
                      }}
                    >
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {article.achievementBadge}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="space-y-3">
                      <div
                        className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold"
                        style={{ color: "var(--muted)" }}
                      >
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: "var(--label)" }}
                        >
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {article.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {article.readTime}
                        </span>
                      </div>

                      <h3
                        className="font-editorial m-0 text-[22px] leading-[1.22] font-semibold"
                        style={{ color: "var(--text)" }}
                      >
                        {article.articleHeadline}
                      </h3>

                      <p
                        className="m-0 text-[14.5px] leading-[1.68]"
                        style={{ color: "var(--muted)" }}
                      >
                        &ldquo;{article.quote}&rdquo;
                      </p>
                    </div>

                    <div
                      className="flex items-center justify-between gap-3 pt-4"
                      style={{ borderTop: "1px solid var(--line)" }}
                    >
                      <div>
                        <p
                          className="font-editorial m-0 text-[14.5px] font-semibold"
                          style={{ color: "var(--text)" }}
                        >
                          {article.name}
                        </p>
                        <p
                          className="m-0 text-[12.5px]"
                          style={{ color: "var(--muted)" }}
                        >
                          {article.milestoneMetric}
                        </p>
                      </div>

                      <Link
                        href={`/about/stories#${article.id}`}
                        className="inline-flex shrink-0 items-center gap-1 text-[13.5px] font-semibold no-underline hover:underline"
                        style={{ color: "var(--label)" }}
                      >
                        Read story
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/about/stories"
                className="btn-primary h-12 px-7 text-[15px] no-underline"
              >
                <span>
                  Read More Student Articles &amp; Stories From Our Community
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* ================================================================
              6. CLEAN BOTTOM JOIN CTA
          ================================================================ */}
          <section
            aria-label="Join The Trader's Guild"
            className="arch-grid p-8 text-center sm:p-12 lg:p-14"
            style={{
              backgroundImage:
                "radial-gradient(600px 260px at 50% 0%, rgba(60, 215, 157, 0.14), transparent 72%)",
            }}
          >
            <p className="landing-eyebrow m-0">Join {BRAND_NAME}</p>
            <h2
              className="font-editorial mx-auto mt-3 mb-0 max-w-[20ch] font-semibold leading-[1.06] tracking-[-0.02em]"
              style={{
                color: "var(--text)",
                fontSize: "clamp(30px, 3.8vw, 50px)",
              }}
            >
              Ready to walk your{" "}
              <em className="italic" style={{ color: "var(--p1)" }}>
                trading journey with us?
              </em>
            </h2>
            <p
              className="mx-auto mt-5 mb-0 max-w-[60ch] text-[17.5px] leading-[1.78] sm:text-[19px]"
              style={{ color: "var(--muted)" }}
            >
              Create your free account to access{" "}
              <span className="font-medium" style={{ color: "var(--p1)" }}>
                structured lessons, risk labs, live sessions
              </span>
              , and{" "}
              <span className="font-medium" style={{ color: "var(--label)" }}>
                FundedNext &amp; Deriv aligned mentorship
              </span>
              .
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={primaryHref}
                className="btn-primary h-11 px-6 text-[14.5px] no-underline"
              >
                <span>
                  {isSignedIn ? "Go to Dashboard" : "Create Free Account"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/programs"
                className="btn-secondary h-11 px-6 text-[14.5px] no-underline"
              >
                Explore Programs
              </Link>
            </div>
          </section>
        </div>
      </main>

      <PortfolioFooter activePage="about" contactChannels={contactChannels} />
    </div>
  );
}
