import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, Mail, MapPin } from "lucide-react";
import {
  BRAND_EMAILS,
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";
import { FAQ_ITEMS } from "@/content/faq";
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
      className="grid gap-10 lg:grid-cols-12"
    >
      <div
        id="institutional-overview"
        className="scroll-mt-20 space-y-5 lg:col-span-5"
      >
        <div className="space-y-4">
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Global Trading Institution &bull; Prop-Firm Talent Incubator
          </p>
          <h2
            className="font-heading m-0 text-[22px] font-bold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            Five years of institutional trading education, AI risk telemetry
            &amp; global prop-firm sponsorships
          </h2>
          <p
            className="m-0 text-[14.5px] leading-[1.68]"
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
            className="m-0 text-[14.5px] leading-[1.68]"
            style={{ color: "var(--muted)" }}
          >
            Serving learners across Europe, the Middle East, North America,
            Asia-Pacific, and Africa, {BRAND_NAME} bridges rigorous multi-asset
            education with sponsored evaluation pathways for leading global prop
            firms. Strictly educational — never financial advice or trade
            signals.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {ACADEMY_QUICK_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="rounded-2xl p-4"
              style={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <p
                className="m-0 text-[10.5px] font-semibold tracking-[0.12em] uppercase"
                style={{ color: "var(--label)" }}
              >
                {fact.label}
              </p>
              <p
                className="font-heading mt-1 mb-0 text-[15px] font-bold"
                style={{ color: "var(--text)" }}
              >
                {fact.value}
              </p>
              <p
                className="mt-1 mb-0 text-[12.5px] leading-[1.5]"
                style={{ color: "var(--muted)" }}
              >
                {fact.detail}
              </p>
            </div>
          ))}
        </div>

        <div
          className="rounded-2xl p-4"
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--line)",
          }}
        >
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.12em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Multi-Asset Coverage &amp; Execution Telemetry
          </p>
          <p
            className="mt-2 mb-3 text-[13px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            Labs synchronize with peak London &amp; New York interbank liquidity
            (UTC / GMT / EST) across EUR/USD, GBP/USD, XAU/USD (Gold), NAS100,
            US30, USD/JPY, GBP/JPY, and BTC/USD — backed by MT5/cTrader
            telemetry, 100+ backtested setups, and 60-day audited ledgers.
          </p>
          <div className="flex flex-wrap gap-2 text-[12.5px] font-semibold">
            <Link
              href="/classes#programs-portfolio"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Global Programs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/events/archive"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Rebrand &amp; Past Events</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/events/sponsorships"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Prop-Firm Sponsorships</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div id="faq-list" className="scroll-mt-20 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="font-heading m-0 text-[18px] font-bold tracking-[-0.015em] sm:text-[20px]"
            style={{ color: "var(--text)" }}
          >
            Frequently Asked Questions
          </h2>
          <span
            className="text-[12px] font-medium"
            style={{ color: "var(--muted)" }}
          >
            {FAQ_ITEMS.length} institutional guides
          </span>
        </div>
        <div
          className="divide-y rounded-[20px] px-5"
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--line)",
          }}
        >
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.question}
              id={`faq-${idx}`}
              open={idx === 0}
              className="group scroll-mt-24 py-4"
              style={{ borderColor: "var(--line)" }}
            >
              <summary
                className="flex list-none items-center justify-between gap-3 text-[14.5px] font-semibold cursor-pointer [&::-webkit-details-marker]:hidden"
                style={{ color: "var(--text)" }}
              >
                <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
                  <span
                    className="inline-flex w-fit shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] uppercase"
                    style={{
                      backgroundColor: "var(--input)",
                      color: "var(--label)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    {item.category}
                  </span>
                  <span>{item.question}</span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
                  style={{ color: "var(--muted)" }}
                />
              </summary>
              <div className="mt-3 space-y-3">
                <p
                  className="m-0 text-[13.5px] leading-[1.65]"
                  style={{ color: "var(--muted)" }}
                >
                  {item.answer}
                </p>
                {item.details && item.details.length > 0 && (
                  <ul className="m-0 list-none space-y-1.5 p-0">
                    {item.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2 text-[13px] leading-[1.55]"
                        style={{ color: "var(--muted)" }}
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--label)" }}
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {item.relatedLink && (
                  <div>
                    <Link
                      href={item.relatedLink.href}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold no-underline hover:underline"
                      style={{ color: "var(--label)" }}
                    >
                      <span>{item.relatedLink.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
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
              className="m-0 max-w-[38ch] text-[13.5px] leading-[1.7]"
              style={{ color: "var(--muted)" }}
            >
              Mentorship, prop-firm &amp; brokerage guidance, and live community
              education for youth and serious traders. Over five years in the
              markets — now under one name.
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
                    Nairobi, Kenya
                  </span>
                  <span className="text-[12.5px]">
                    Flagship Convention &amp; Youth Clinic Hub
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
                    Lagos · Johannesburg · Accra
                  </span>
                  <span className="text-[12.5px]">
                    Regional Mentorship &amp; Seminar Hubs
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
                    London · Dubai · New York
                  </span>
                  <span className="text-[12.5px]">
                    Global Hybrid Desks &amp; Partner Summits
                  </span>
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
                  Classes &amp; Trading Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/classes#programs-portfolio"
                  className="no-underline transition-colors hover:text-[var(--label)]"
                  style={{ color: "var(--muted)" }}
                >
                  Mentorship Programs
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

        <div
          className="mt-14 flex flex-col items-start justify-between gap-4 pt-8 text-[12px] sm:flex-row sm:items-center"
          style={{ borderTop: "1px solid var(--line)", color: "var(--muted)" }}
        >
          <div>
            <p className="m-0 leading-[1.6]">
              Risk notice: trading financial markets carries a high level of risk
              and is not suitable for everyone. Everything {BRAND_NAME} shares is
              education, not financial advice, and past results never guarantee
              future ones.
            </p>
            <p className="mt-2.5 mb-0">
              &copy; {FOUNDING_YEAR}&ndash;{new Date().getFullYear()}{" "}
              {BRAND_NAME} (formerly {LEGACY_BRAND_NAME}). All rights reserved.
            </p>
          </div>
          <Link
            href="/admin/login"
            className="shrink-0 no-underline transition-colors hover:text-[var(--label)]"
            style={{ color: "var(--muted)" }}
          >
            Admin Portal
          </Link>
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
