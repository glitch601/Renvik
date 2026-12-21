import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";

export interface FaqItem {
  category: string;
  question: string;
  /** Concise direct answer optimized for Google AI Overviews, ChatGPT, Perplexity & SERP snippets */
  answer: string;
  /** Scannable factual bullet points matching the academy syllabus, heritage, and B2B operations */
  details?: readonly string[];
  /** Optional contextual internal link for deeper user navigation */
  relatedLink?: {
    href: string;
    label: string;
  };
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    category: "Heritage & Rebrand",
    question: `Why did ${LEGACY_BRAND_NAME} rebrand to ${BRAND_NAME}, and how long has the academy operated?`,
    answer: `${BRAND_NAME} was originally founded in ${FOUNDING_YEAR} as the ${LEGACY_BRAND_NAME} and officially rebranded in October ${REBRAND_YEAR} during our Global Evolution Summit. The rebrand reflects our expansion from a regional forex school into a borderless FinTech trading institution serving 18,400+ learners across 38+ countries with AI-assisted trade journal telemetry and global proprietary trading firm sponsorships.`,
    details: [
      `2021–2024 (${LEGACY_BRAND_NAME} Era): Built four years of classroom risk-first pedagogy, multi-asset XAU/USD & Index labs, and our standardized 60-day R-multiple audit framework.`,
      `Oct 18, ${REBRAND_YEAR} Global Rebrand Summit: Hosted 340 in-hall delegates and 2,900+ international stream attendees across 31 countries to unveil ${BRAND_NAME}.`,
      "FinTech Stack Upgrade: Introduced AI-assisted behavioral leak detection, Monte Carlo risk-of-ruin engines, and MT5/cTrader automated drawdown compliance tracking.",
      "68+ Verified Past Events: Full multi-year historical event dispatches and cohort benchmarks remain publicly documented in our Events Archive.",
    ],
    relatedLink: {
      href: "/events/archive",
      label: "Inspect 2021–2026 Rebrand & Past Events Archive",
    },
  },
  {
    category: "Prop-Firm Sponsorships",
    question:
      "How can proprietary trading firms sponsor cohorts, summits, or funded trader incubation?",
    answer: `Global proprietary trading firms, regulated brokers, and trading fintechs partner with ${BRAND_NAME} through co-branded 8-week incubation cohorts, quarterly global hybrid summits, 30-day demo drawdown contests, and merit-based evaluation scholarships across 38+ countries.`,
    details: [
      "Non-Toxic, High-LTV Order Flow: Candidates train under strict 0.5%–1.0% position sizing and ≤ 1.5% daily drawdown caps — zero copy-trading signals or HFT abuse.",
      "Audited 60-Day Talent Pipeline: Sponsoring prop firms can award evaluation vouchers strictly to PRO-401 graduates holding AI-verified 60-day MT5/cTrader trade ledgers.",
      "Multi-Channel B2B Attribution: Includes main-stage hybrid keynotes, live UTC/EST Risk-Officer AMA broadcasts, co-branded risk calculators, and UTM-tracked portal placements.",
    ],
    relatedLink: {
      href: "/events/sponsorships",
      label: "Open Global Prop-Firm Sponsorship Prospectus",
    },
  },
  {
    category: "Curriculum",
    question: `What does the global institutional trading curriculum at ${BRAND_NAME} cover?`,
    answer: `The ${BRAND_NAME} international curriculum progresses across four graded academic terms over a 12-week core syllabus (MKT-101 through PRO-401), integrating interbank FX liquidity, smart money market structure, Monte Carlo risk governance, AI trade journal diagnostics, and funded prop-firm evaluation readiness.`,
    details: [
      "Term 1 (MKT-101 · Global Market Mechanics): Interbank FX liquidity, London–New York UTC/EST session overlaps, MT5/cTrader execution routing, and demo terminal certification.",
      "Term 2 (STR-201 · Institutional Structure & Macro): Multi-timeframe order flow, G10 central bank rate catalysts (FOMC, ECB, BoE), liquidity sweeps, and 100-trade backtested playbooks.",
      "Term 3 (RSK-301 · Quantitative Risk & AI Diagnostics): ATR volatility sizing, asymmetric 1:2–1:3 R-multiples, automated daily loss locks, and AI behavioral leak scoring.",
      "Term 4 (PRO-401 · Prop-Firm Incubation): Simulated 1-step & 2-step evaluation stress tests, high-water-mark trailing drawdown drills, and 60-day sponsor-auditable ledger certification.",
    ],
    relatedLink: {
      href: "/classes#programs-portfolio",
      label: "Explore Classes & Incubation Tracks",
    },
  },
  {
    category: "Evaluation Prep",
    question:
      "How does The Trader's Guild train traders to pass 1-step and 2-step prop-firm challenges?",
    answer:
      "Rather than teaching high-variance gambling tactics, Terms 3 and 4 engineer mathematical survival across 1-phase, 2-step, and instant-funding prop-firm evaluations using ≤ 1.5% simulated daily drawdown ceilings, Monte Carlo pacing models, and 60-day audited consistency scorecards.",
    details: [
      "Static vs. Trailing Drawdown Mastery: Hands-on simulations of balance-based static limits versus equity high-water-mark trailing drawdowns on $25K–$200K evaluation tiers.",
      "News & Execution Governance: Pre-session protocols for red-folder US CPI, NFP, and FOMC spread widening plus MT5/cTrader daily equity-protector configuration.",
      "85%+ Prop-Readiness Benchmark: PRO-401 cohorts achieve a 91%+ rulebook compliance benchmark prior to attempting third-party or sponsor-backed evaluations.",
    ],
    relatedLink: {
      href: "/classes#prop-firm-evaluation-readiness",
      label: "View PRO-401 Funded Readiness Track",
    },
  },
  {
    category: "FinTech & AI Tools",
    question:
      "What AI and quantitative trading technologies are integrated into the learning platform?",
    answer: `${BRAND_NAME} embeds AI-assisted trade journal diagnostics, interactive position-sizing and expectancy simulators, and automated behavioral leak telemetry — helping traders eliminate hidden execution errors without ever issuing automated buy/sell signals.`,
    details: [
      "AI Behavioral Leak Detection: Flags recurring execution drags such as post-loss revenge sizing, premature stop-loss movement, FOMO chasing, and off-session drift.",
      "Quantitative Interactive Labs: Browser-native position-size calculators, R-multiple expectancy simulators, and drawdown stress models inside the Classes hub.",
      "Platform-Agnostic Workflow: Aligned with MetaTrader 5 (MT5), cTrader, DXtrade, and TradingView bar-replay workflows.",
    ],
    relatedLink: {
      href: "/classes",
      label: "Launch Interactive Quantitative Labs",
    },
  },
  {
    category: "Global Access",
    question:
      "Which regions and timezones can join live cohorts, webinars, and hybrid summits?",
    answer: `${BRAND_NAME} operates borderlessly across 38+ countries, with live faculty sessions, risk-desk AMAs, and accountability pods scheduled across Universal Coordinated Time (UTC), London (GMT/BST), New York (EST/EDT), Dubai (GST), and African/APAC session windows.`,
    details: [
      "Synchronized Session Overlaps: Core live execution labs run during the high-liquidity London Open (07:00–10:00 UTC) and London–New York Overlap (13:00–17:00 UTC).",
      "On-Demand HD Studio Vault: Every live cohort clinic and guest prop-firm AMA is indexed in HD for asynchronous global study.",
      "International Hybrid Summits: Combine physical convention hub seating with interactive low-latency global broadcasts.",
    ],
    relatedLink: {
      href: "/events",
      label: "Browse Global Events & Broadcast Schedule",
    },
  },
  {
    category: "Compliance",
    question: `Does ${BRAND_NAME} provide trade signals, copy-trading, or financial advice?`,
    answer:
      "No. Every course, AI journal audit, global webinar, and hybrid summit is 100% educational. We never issue buy/sell trade signals, operate copy-trading rooms, custody client funds, or guarantee trading profits. Trading leveraged derivatives carries a high risk of capital loss.",
    details: [
      "Zero-Signal Charter (Since 2021): Maintained continuously from our founding African School of Forex days through our global The Trader's Guild platform.",
      "Demo-First Mandate: All foundational and intermediate cohorts execute strictly on simulated demo accounts until 60-day risk compliance is verified.",
      "Global Regulatory Respect: Full Terms of Use, GDPR-aligned Privacy Policy, and Risk Disclaimer govern every learner and B2B sponsor engagement.",
    ],
    relatedLink: {
      href: "/disclaimer",
      label: "Read Full Institutional Risk Disclaimer",
    },
  },
  {
    category: "Beginners",
    question:
      "Can complete beginners start for free before applying to a multi-week global cohort?",
    answer:
      "Yes. New entrants worldwide can register a free student portal account to unlock all 5 modules (15 structured lessons, 145 minutes) of the Trading Industry & Prop-Firm Crash Course (CRASH-101) plus interactive risk calculators before enrolling in Term 1 (MKT-101).",
    details: [
      "CRASH-101 Syllabus: Covers Global Market Mechanics, How Prop Firms Operate, Funded Account Drawdown Math, Order Execution Mechanics, and Essential Desk Tools.",
      "Cloud Study Record: Tracks lesson completions, self-check comprehension scores, and webinar reservations across up to 6 devices.",
      "Instant Verification: Supports 6-digit email OTP verification and one-click Google authentication.",
    ],
    relatedLink: {
      href: "/classes",
      label: "Start Free CRASH-101 Modules",
    },
  },
] as const;

export function getFaqPlainTextAnswer(item: FaqItem): string {
  if (!item.details?.length) {
    return item.answer;
  }
  return `${item.answer} ${item.details.join(" ")}`;
}
