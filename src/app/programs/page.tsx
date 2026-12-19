import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Handshake,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { TradingSymbolTicker } from "@/components/portfolio/trading-symbol-ticker";
import {
  HeroKineticHeadline,
  TextCarouselBanner,
} from "@/components/portfolio/text-carousel-banner";
import { ProgramsPortfolioGrid } from "@/components/portfolio/programs-portfolio-grid";
import { PropFirmPartnerDeck } from "@/components/portfolio/prop-firm-partner-deck";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  PROGRAMS_CAROUSEL_QUOTES,
  PROGRAMS_HERO_PHRASES,
  PROGRAMS_PARTNER_METRICS,
  PROGRAMS_PARTNER_TIERS,
  PROGRAMS_PARTNER_WHY,
  PROGRAMS_PORTFOLIO_ITEMS,
  PROGRAMS_TICKER_KEYWORDS,
  PROGRAMS_TICKER_SYMBOLS,
} from "@/content/programs-portfolio";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Programs Portfolio & Prop-Firm Cohort Sponsorships",
  description: `Structured multi-week forex, indices, risk management, and prop-firm readiness programs for Kenyan youth traders at ${BRAND_NAME}. Educational only.`,
};

export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />
      <TradingSymbolTicker
        symbols={PROGRAMS_TICKER_SYMBOLS}
        keywords={PROGRAMS_TICKER_KEYWORDS}
      />

      <main className="w-full space-y-14 px-4 py-10 sm:space-y-18 sm:px-6 sm:py-12 lg:px-8 xl:px-10">
        {/* 1. Editorial Hero Showcase */}
        <section id="programs-overview" className="glass-card relative scroll-mt-20 overflow-hidden p-6 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full blur-3xl"
            style={{ background: "var(--glow)" }}
          />
          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Structured Trading Programs Portfolio
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--input)",
                    color: "var(--muted)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <TrendingUp
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--status)" }}
                    aria-hidden="true"
                  />
                  4–12 Week Guided Tracks &bull; Nairobi Hybrid &amp; Online
                </span>
              </div>

              <h1
                className="font-heading mt-4 mb-0 font-extrabold tracking-[-0.03em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(30px, 4.4vw, 50px)",
                  lineHeight: 1.08,
                }}
              >
                Disciplined Trading Programs Built to Turn Ambition Into
                Repeatable Market Skill
              </h1>

              <HeroKineticHeadline phrases={PROGRAMS_HERO_PHRASES} />

              <p
                className="mt-4 mb-0 max-w-[66ch] text-[15px] leading-[1.7]"
                style={{ color: "var(--muted)" }}
              >
                Designed for Kenyan beginners, developing chart readers, and
                future prop-firm candidates. Every cohort pairs clean price
                action with strict risk math, weekly after-class Q&amp;A
                clinics, peer accountability pods, and direct industry
                sponsorship pathways.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/auth#signup"
                  className="btn-primary h-11 px-5 text-[14px] no-underline"
                >
                  Apply Free for Next Cohort
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#prop-firm-programs"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline"
                >
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                  Sponsor a Cohort (Prop Firms)
                </a>
                <Link
                  href="/events"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline"
                >
                  Explore Events Portfolio
                </Link>
              </div>
            </div>

            {/* Right Program Proof Stack */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              {[
                {
                  value: "3 Tracks",
                  label: "Beginner to Prop-Ready",
                  accent: "var(--label)",
                },
                {
                  value: "100+",
                  label: "Backtested Chart Drills",
                  accent: "var(--status)",
                },
                {
                  value: "89%",
                  label: "Journal & Q&A Completion",
                  accent: "#34D399",
                },
                {
                  value: "30-Day",
                  label: "Simulated Prop Audit",
                  accent: "var(--label)",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[20px] p-4"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p
                    className="font-heading m-0 text-[24px] font-extrabold tracking-[-0.03em] sm:text-[26px]"
                    style={{ color: stat.accent }}
                  >
                    {stat.value}
                  </p>
                  <p
                    className="mt-1 mb-0 text-[12px] leading-[1.4] font-semibold"
                    style={{ color: "var(--muted)" }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
              <div
                className="col-span-2 flex items-center gap-2.5 rounded-[18px] px-4 py-3 text-[12.5px]"
                style={{
                  backgroundColor: "rgba(14, 165, 233, 0.10)",
                  border: "1px solid var(--line)",
                  color: "var(--text)",
                }}
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#34D399]"
                  aria-hidden="true"
                />
                <span>
                  Demo-first discipline &bull; No signals or financial advice
                  &bull; Transparent risk-management education.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Rotating Kinetic Text Carousel Banner */}
        <TextCarouselBanner
          eyebrow="Cohort Discipline & Mastery Principles"
          slides={PROGRAMS_CAROUSEL_QUOTES}
        />

        {/* 3. Three Alternating Flagship Program Articles */}
        <ProgramsPortfolioGrid
          items={PROGRAMS_PORTFOLIO_ITEMS.filter(
            (item) =>
              item.id === "forex-foundations-track" ||
              item.id === "price-action-market-structure-lab" ||
              item.id === "prop-firm-evaluation-readiness",
          )}
        />

        {/* 4. Prop-Firm Cohort Sponsorship, Scholarships & Advertising Deck */}
        <PropFirmPartnerDeck
          sectionId="prop-firm-programs"
          context="programs"
          eyebrow="Prop-Firm Cohort Sponsorships & Adverts"
          title="Co-Brand Kenya's Premier Prop-Firm Readiness Pipeline"
          subtitle={`Instead of competing for low-retention ad clicks, leading prop firms and fintechs partner with ${BRAND_NAME}'s multi-week programs to sponsor evaluation scholarships, educate Kenyan cohorts directly on risk rules, and interact with disciplined graduates ready for funded evaluations.`}
          metrics={PROGRAMS_PARTNER_METRICS}
          tiers={PROGRAMS_PARTNER_TIERS}
          whyPartnerPoints={PROGRAMS_PARTNER_WHY}
        />
      </main>

      <PortfolioFooter activePage="programs" contactChannels={contactChannels} />
    </div>
  );
}
