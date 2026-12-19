import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { FAQ_ITEMS } from "@/content/faq";
import { BrandLogo } from "@/components/brand-logo";
import { FooterContactSocialsRow } from "@/components/contact-socials-section";
import type { PublicContactChannel } from "@/lib/contact-channels";

const ACADEMY_QUICK_FACTS = [
  {
    label: "Academic Pathway",
    value: "4 Terms · 12 Weeks",
    detail: "MKT-101, STR-201, RSK-301 & PRO-401 progression",
  },
  {
    label: "Risk Weighting",
    value: "40%–50% Core Focus",
    detail: "≤ 1.5%–2.0% daily drawdown & R-multiple math",
  },
  {
    label: "Campus & Online",
    value: "Nairobi + East Africa",
    detail: "Westlands, Kilimani & CBD labs plus live EAT webinars",
  },
  {
    label: "Compliance Posture",
    value: "100% Education Only",
    detail: "Zero trade signals, zero fund management",
  },
] as const;

export function InstitutionalFaqSection() {
  return (
    <section
      aria-label="Institutional overview and frequently asked questions"
      className="grid gap-10 lg:grid-cols-12"
    >
      <div id="institutional-overview" className="scroll-mt-20 space-y-5 lg:col-span-5">
        <div className="space-y-4">
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Institutional Trading Academy · Kenya &amp; East Africa
          </p>
          <h2
            className="font-heading m-0 text-[22px] font-bold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            School-grade financial markets education for students, prop firms &amp; partners
          </h2>
          <p
            className="m-0 text-[14.5px] leading-[1.68]"
            style={{ color: "var(--muted)" }}
          >
            {BRAND_NAME} is an independent forex trading academy in Kenya built
            around structured academic terms, graded risk rubrics, and transparent
            learning outcomes. Whether you are starting a beginner forex trading
            course in Kenya or preparing for proprietary trading firm evaluations,
            every module places capital preservation and disciplined journaling
            first.
          </p>
          <p
            className="m-0 text-[14.5px] leading-[1.68]"
            style={{ color: "var(--muted)" }}
          >
            By uniting in-person trading workshops in Nairobi with scalable live
            online labs, {BRAND_NAME} serves aspiring traders, funded-account
            candidates, prop firms seeking drawdown-disciplined talent, and
            investors looking for credible financial education infrastructure in
            East Africa. Strictly educational — never financial advice or trade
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
            Core Instruments &amp; Curriculum Pillars
          </p>
          <p
            className="mt-2 mb-3 text-[13px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            Training spans London &amp; New York session liquidity in East Africa
            Time (EAT) across EUR/USD, GBP/USD, XAU/USD (Gold), NAS100, US30,
            USD/JPY, AUD/USD, and regional USD/KES context — backed by 100+
            backtested drills and 60-day audited trade journals.
          </p>
          <div className="flex flex-wrap gap-2 text-[12.5px] font-semibold">
            <Link
              href="/programs"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Programs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/classes"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Crash Course</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 no-underline transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <span>Nairobi Events</span>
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
            {FAQ_ITEMS.length} detailed guides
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
      className="mt-10 w-full px-4 pt-8 pb-12 sm:px-6 lg:px-8 xl:px-10"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <FooterContactSocialsRow channels={contactChannels} />
      <div
        className="flex flex-col items-start justify-between gap-5 text-[12.5px] lg:flex-row lg:items-center"
        style={{ color: "var(--muted)" }}
      >
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} Home`}
            className="inline-flex shrink-0 items-center no-underline"
          >
            <BrandLogo size="sm" />
          </Link>
          <p className="m-0">
            &copy; {new Date().getFullYear()} {BRAND_NAME}. Institutional trading
            academy in Kenya. Educational only — not financial advice.
          </p>
        </div>
        <nav aria-label="Legal and support links" className="flex flex-wrap gap-5">
          <Link
            href="/programs"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Programs
          </Link>
          <Link
            href="/events"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Events
          </Link>
          <Link
            href="/faq"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            FAQ
          </Link>
          <Link
            href="/terms"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Privacy Policy
          </Link>
          <Link
            href="/disclaimer"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Risk Disclaimer
          </Link>
          <Link
            href="/help"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Help
          </Link>
          <Link
            href="/admin/login"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Admin Portal
          </Link>
        </nav>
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
