import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import {
  BRAND_EMAILS,
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";
import { FAQ_ITEMS } from "@/content/faq";
import { FaqExplorer } from "@/components/faq/faq-explorer";
import { BrandLogo } from "@/components/brand-logo";
import { FooterContactSocialsRow } from "@/components/contact-socials-section";
import type { PublicContactChannel } from "@/lib/contact-channels";

const ACADEMY_QUICK_FACTS = [
  {
    label: "Market Heritage",
    value: `Est. ${FOUNDING_YEAR} · Rebranded ${REBRAND_YEAR}`,
    detail: `Evolved from ${LEGACY_BRAND_NAME} into global ${BRAND_NAME}`,
  },
  {
    label: "Global Footprint",
    value: "18,400+ Traders · 38+ Countries",
    detail: "Live cohorts across UTC, GMT, EST & GST sessions",
  },
  {
    label: "FinTech & Risk Stack",
    value: "AI Ledger + ≤ 1.5% Cap",
    detail: "Automated behavioral leak audits & Monte Carlo math",
  },
  {
    label: "B2B & Compliance",
    value: "Prop-Sponsor Ready",
    detail: "100% education only — zero trade signals or fund custody",
  },
] as const;

export function InstitutionalFaqSection() {
  return (
    <section
      aria-label="Institutional overview and frequently asked questions"
      className="grid gap-12 lg:grid-cols-12 lg:gap-14"
    >
      {/* Left editorial overview column — open canvas, hairline rules only */}
      <div
        id="institutional-overview"
        className="scroll-mt-24 lg:col-span-5"
      >
        <div className="space-y-4 lg:sticky lg:top-24">
          <p className="landing-eyebrow m-0">
            Global Trading Institution &bull; Prop-Firm Talent Incubator
          </p>
          <h2
            className="font-editorial m-0 text-[28px] leading-[1.14] font-semibold tracking-[-0.02em] sm:text-[34px]"
            style={{ color: "var(--text)" }}
          >
            Five years of institutional trading education,{" "}
            <em className="italic" style={{ color: "var(--p1)" }}>
              AI risk telemetry
            </em>{" "}
            &amp; prop-firm sponsorships
          </h2>
          <p
            className="m-0 max-w-[56ch] text-[14.5px] leading-[1.72]"
            style={{ color: "var(--muted)" }}
          >
            Founded in {FOUNDING_YEAR} as the{" "}
            <strong style={{ color: "var(--text)" }}>
              {LEGACY_BRAND_NAME}
            </strong>{" "}
            and transitioned in October {REBRAND_YEAR} into{" "}
            <strong style={{ color: "var(--text)" }}>{BRAND_NAME}</strong>, our
            platform operates as an international trading academy and B2B
            proprietary trading firm incubation partner. Across four graded
            academic terms, every module prioritizes quantitative drawdown
            governance and AI-audited execution ledgers.
          </p>
          <p
            className="m-0 max-w-[56ch] text-[14.5px] leading-[1.72]"
            style={{ color: "var(--muted)" }}
          >
            Serving learners across Europe, the Middle East, North America,
            Asia-Pacific, and Africa, {BRAND_NAME} bridges rigorous multi-asset
            education with sponsored evaluation pathways for leading global prop
            firms. Strictly educational — never financial advice or trade
            signals.
          </p>

          {/* Hairline-ruled key facts ledger (zero card boxes) */}
          <dl
            className="mt-8 mb-0 divide-y pt-2"
            style={{
              borderTop: "1px solid var(--line)",
              borderColor: "var(--line)",
            }}
          >
            {ACADEMY_QUICK_FACTS.map((fact) => (
              <div
                key={fact.label}
                className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-3"
                style={{ borderColor: "var(--line)" }}
              >
                <dt
                  className="text-[10.5px] font-bold tracking-[0.18em] uppercase sm:col-span-4"
                  style={{ color: "var(--label)" }}
                >
                  {fact.label}
                </dt>
                <dd className="m-0 sm:col-span-8">
                  <span
                    className="font-editorial block text-[15px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {fact.value}
                  </span>
                  <span
                    className="mt-0.5 block text-[13px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    {fact.detail}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          {/* Flat multi-asset & quick links block */}
          <div
            className="pt-6"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <p
              className="m-0 text-[10.5px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Multi-Asset Coverage &amp; Execution Telemetry
            </p>
            <p
              className="mt-2 mb-4 max-w-[54ch] text-[13.5px] leading-[1.65]"
              style={{ color: "var(--muted)" }}
            >
              Labs synchronize with peak London &amp; New York interbank
              liquidity (UTC / GMT / EST) across EUR/USD, GBP/USD, XAU/USD
              (Gold), NAS100, US30, USD/JPY, GBP/JPY, and BTC/USD — backed by
              MT5/cTrader telemetry, 100+ backtested setups, and 60-day audited
              ledgers.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] font-semibold">
              <Link
                href="/classes#programs-portfolio"
                className="inline-flex items-center gap-1.5 no-underline underline-offset-4 hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Global Programs</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/events/archive"
                className="inline-flex items-center gap-1.5 no-underline underline-offset-4 hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Rebrand &amp; Past Events</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/events/sponsorships"
                className="inline-flex items-center gap-1.5 no-underline underline-offset-4 hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Prop-Firm Sponsorships</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right flat interactive FAQ explorer */}
      <div className="lg:col-span-7">
        <FaqExplorer items={FAQ_ITEMS} />
      </div>
    </section>
  );
}

export function SiteFooter({
  contactChannels = [],
}: {
  contactChannels?: readonly PublicContactChannel[];
} = {}) {
  return (
    <footer
      className="w-full"
      style={{
        borderTop: "1px solid var(--line)",
        backgroundColor: "var(--bg)",
      }}
    >
      <div className="w-full px-4 pt-16 pb-14 sm:px-6 lg:px-8 lg:pt-20 xl:px-10">
        <FooterContactSocialsRow channels={contactChannels} />

        <div className="grid gap-12 md:grid-cols-12 lg:gap-14">
          {/* Brand + Mission + Support Email */}
          <div className="space-y-5 md:col-span-6 lg:col-span-4">
            <Link
              href="/"
              aria-label={`${BRAND_NAME} Home`}
              className="inline-flex items-center no-underline"
            >
              <BrandLogo size="sm" />
            </Link>
            <p
              className="m-0 max-w-[40ch] text-[13.5px] leading-[1.7]"
              style={{ color: "var(--muted)" }}
            >
              {BRAND_NAME} is a trading education, mentorship and financial
              industry community organisation with a foundation dating back to{" "}
              {FOUNDING_YEAR} and physical presence in Nairobi, Kenya and Cape
              Town, South Africa.
            </p>
            <div className="pt-1">
              <p className="landing-eyebrow m-0">Support Desk</p>
              <a
                href={`mailto:${BRAND_EMAILS.support}`}
                className="mt-2 inline-flex items-center gap-2 text-[13.5px] font-medium no-underline transition-colors hover:underline"
                style={{ color: "var(--label)" }}
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{BRAND_EMAILS.support}</span>
              </a>
            </div>
          </div>

          {/* Physical Locations */}
          <div className="md:col-span-6 lg:col-span-3">
            <p className="landing-eyebrow m-0">Physical Locations</p>
            <ul
              className="mt-5 mb-0 list-none space-y-4 p-0 text-[13.5px]"
              style={{ color: "var(--muted)" }}
            >
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
                <div>
                  <span
                    className="block font-medium"
                    style={{ color: "var(--text)" }}
                  >
                    {BRAND_NAME} – Nairobi Hub
                  </span>
                  <span className="text-[12.5px]">
                    Corner Delta Towers, 12th Floor, Westlands, Nairobi, Kenya
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
                <div>
                  <span
                    className="block font-medium"
                    style={{ color: "var(--text)" }}
                  >
                    {BRAND_NAME} – Cape Town Hub
                  </span>
                  <span className="text-[12.5px]">Cape Town, South Africa</span>
                </div>
              </li>
            </ul>
          </div>

          {/* What We Do */}
          <div className="md:col-span-6 lg:col-span-2">
            <p className="landing-eyebrow m-0">What we do</p>
            <ul className="mt-5 mb-0 list-none space-y-3 p-0 text-[13.5px]">
              <li>
                <Link
                  href="/classes"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Trading Education
                </Link>
              </li>
              <li>
                <Link
                  href="/classes#prop-firm-programs"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Mentorship Programmes
                </Link>
              </li>
              <li>
                <Link
                  href="/classes#prop-firm-programs"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Prop-Firm &amp; Broker Guidance
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Events &amp; Seminars
                </Link>
              </li>
              <li>
                <Link
                  href="/events/sponsorships"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Sponsorship
                </Link>
              </li>
            </ul>
          </div>

          {/* The Guild */}
          <div className="md:col-span-6 lg:col-span-3">
            <p className="landing-eyebrow m-0">The Guild</p>
            <ul className="mt-5 mb-0 list-none space-y-3 p-0 text-[13.5px]">
              <li>
                <Link
                  href="/about"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Our story &amp; partners
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/help"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Help Centre
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Terms &amp; Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Risk Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SeoSection() {
  return (
    <div
      className="mt-10 w-full px-4 pt-12 pb-4 sm:px-6 lg:px-8 xl:px-10"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <InstitutionalFaqSection />
      <SiteFooter />
    </div>
  );
}
