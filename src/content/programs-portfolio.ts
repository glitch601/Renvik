import type { PortfolioMediaSlide } from "@/components/portfolio/portfolio-media-carousel";
import type { RotatingTextSlide } from "@/components/portfolio/text-carousel-banner";
import type { TickerItem } from "@/components/portfolio/trading-symbol-ticker";
import type {
  AudienceMetric,
  PartnerTier,
} from "@/components/portfolio/prop-firm-partner-deck";

export type ProgramTrackLevel =
  | "Beginner Foundations"
  | "Technical & Price Action"
  | "Risk & Psychology"
  | "Prop-Firm Readiness";

export interface ProgramPortfolioItem {
  id: string;
  level: ProgramTrackLevel;
  badge: string;
  title: string;
  duration: string;
  format: string;
  cohortSize: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  symbols: readonly string[];
  keywords: readonly string[];
  summary: string;
  learningExperience: {
    liveClasses: string;
    afterQuestions: string;
    communityAndNetworking: string;
  };
  tradeExperienceEncouragement: string;
  propFirmSponsorshipSlot: string;
}

export const PROGRAMS_TICKER_SYMBOLS: readonly TickerItem[] = [
  { symbol: "EUR/USD", tag: "INTERBANK FX", tone: "accent" },
  { symbol: "GBP/USD", tag: "LONDON LIQUIDITY", tone: "emerald" },
  { symbol: "XAU/USD", tag: "GOLD ORDER FLOW", tone: "amber" },
  { symbol: "NAS100", tag: "NY INDEX DESK", tone: "accent" },
  { symbol: "US30", tag: "MACRO VOLATILITY", tone: "amber" },
  { symbol: "USD/JPY", tag: "G10 YIELD FLOW", tone: "emerald" },
  { symbol: "GBP/JPY", tag: "SESSION EXPANSION", tone: "accent" },
  { symbol: "BTC/USD", tag: "24/7 LIQUIDITY LAB", tone: "emerald" },
];

export const PROGRAMS_TICKER_KEYWORDS: readonly string[] = [
  "4–12 WEEK GLOBAL COHORTS (UTC / GMT / EST)",
  "AI-ASSISTED JOURNAL & LEAK DIAGNOSTICS",
  "MONTE CARLO DRAWDOWN GOVERNANCE",
  "100+ BACKTESTED INSTITUTIONAL SETUPS",
  "MT5 & cTRADER EXECUTION TELEMETRY",
  "1-STEP & 2-STEP PROP EVALUATION PREP",
  "60-DAY SPONSOR-AUDITABLE LEDGERS",
  "EST. 2021 • FORMERLY AFRICAN SCHOOL OF FOREX",
  "ZERO SIGNALS — PURE QUANT & MANUAL SKILL",
];

export const PROGRAMS_HERO_PHRASES: readonly string[] = [
  "From Interbank Market Mechanics to Sponsored Prop-Desk Certification.",
  "Global Multi-Timezone Cohorts (UTC • GMT • EST) Across 38+ Countries.",
  "AI Trade Journal Telemetry + Monte Carlo Risk Math Built for Funded Longevity.",
  "Co-Branded Incubation Tracks Where Global Prop Firms Sponsor & Recruit Verified Talent.",
];

export const PROGRAMS_MEDIA_SLIDES: readonly PortfolioMediaSlide[] = [
  {
    id: "pg-slide-cohort",
    phase: "01 • Global Cohort Lab",
    title: "Multi-Timezone International Cohorts Studying Live Order Flow",
    location: "Hybrid Hubs + Global UTC/EST Studio",
    attendance: "35–50 Vetted Learners / Intake",
    imageUrl: "/images/programs/cohort-classroom.jpg",
    imagePosition: "object-center",
    alt: "International cohort members collaborating with open laptops around a modern conference table",
    description:
      "Replace fragmented retail tutorials with a 5-year battle-tested academic syllabus — mapping interbank liquidity, stress-testing one playbook on MT5/cTrader, and auditing performance together.",
    encouragement:
      "The Incubation Experience: Institutional skill isn't a secret indicator. Studying a structured syllabus alongside global peers across London, Dubai, New York, and emerging hubs turns noise into precision.",
    symbols: ["EUR/USD", "GBP/USD", "GLOBAL SYLLABUS", "38+ COUNTRIES"],
  },
  {
    id: "pg-slide-charts",
    phase: "02 • Institutional Order Flow",
    title: "Interbank Liquidity Sweeps, Macro Catalysts & Clean Price Action",
    location: "Live Bar-Replay & Macro Labs",
    attendance: "100+ Backtested Chart Drills",
    imageUrl: "/images/programs/price-action-lab.jpg",
    imagePosition: "object-center",
    alt: "Crisp dark trading monitor showing institutional candlestick structure and volume expansion",
    description:
      "Strip away lagging retail indicators and decode raw institutional price delivery, liquidity pools, central bank rate differentials, and London–New York session overlaps.",
    encouragement:
      "The Incubation Experience: When you understand where institutional orders rest, you stop chasing impulsive candles and execute calmly at pre-defined invalidation levels.",
    symbols: ["XAU/USD", "NAS100", "ORDER FLOW", "SMC / LIQUIDITY"],
  },
  {
    id: "pg-slide-risk",
    phase: "03 • AI & Quantitative Risk",
    title: "Monte Carlo Sizing Math & AI-Assisted Journal Telemetry",
    location: "Quantitative Risk Desk",
    attendance: "Automated Weekly Leak Audits",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imagePosition: "object-center",
    alt: "Quantitative trader verifying risk ratios and financial telemetry alongside a structured trade journal",
    description:
      "Every simulated order begins with ATR volatility sizing and ends inside our AI-assisted trade ledger — flagging session bias, stop-moving, revenge sizing, and R-multiple expectancy.",
    encouragement:
      "The Incubation Experience: Obeying a ≤ 1.5% daily drawdown lock transforms trading psychology. You stay composed across 50-trade distributions because survival is mathematically engineered.",
    symbols: ["≤ 1.5% DAILY CAP", "AI DIAGNOSTICS", "MONTE CARLO", "R-MULTIPLE"],
  },
  {
    id: "pg-slide-roundtable",
    phase: "04 • Faculty Risk Roundtables",
    title: "Live Risk-Officer Roundtables & Unfiltered Ledger Reviews",
    location: "UTC / GMT / EST Faculty Floor",
    attendance: "Direct Senior Desk Feedback",
    imageUrl: "/images/programs/mentorship-roundtable.jpg",
    imagePosition: "object-top",
    alt: "Senior trading mentor with laptop leading a technical roundtable review with cohort members",
    description:
      "Each week concludes with live faculty clinics dissecting real student execution logs, spread widening around CPI/FOMC releases, and psychological composure.",
    encouragement:
      "The Incubation Experience: Objective feedback on your losing days is the fastest catalyst from erratic retail execution to funded institutional consistency.",
    symbols: ["FACULTY AUDIT", "FOMC / CPI PREP", "PSYCHOLOGY", "PEER PODS"],
  },
  {
    id: "pg-slide-prop",
    phase: "05 • Sponsored Prop Incubation",
    title: "60-Day Verified Ledger Audits & Prop-Firm Sponsor Matching",
    location: "Global Funded-Track Capstone",
    attendance: "Prop-Desk Rule Certification",
    imageUrl: "/images/programs/one-on-one-debrief.jpg",
    imagePosition: "object-top",
    alt: "Faculty risk officer and capstone candidate holding a 1-on-1 ledger certification debrief",
    description:
      "PRO-401 candidates execute a 60-day simulated evaluation under strict static and high-water-mark trailing drawdown rules — qualifying top graduates for partner prop-firm evaluation scholarships.",
    encouragement:
      "The Incubation Experience: Entering a funded evaluation backed by 60 days of audited compliance removes performance anxiety — you have already proven you own the rulebook.",
    symbols: ["1-STEP & 2-STEP", "TRAILING DD", "60-DAY LEDGER", "SPONSOR MATCH"],
  },
];

export const PROGRAMS_CAROUSEL_QUOTES: readonly RotatingTextSlide[] = [
  {
    badge: "5-YEAR ACADEMIC EVOLUTION",
    headline: "Refined since 2021 — from African School of Forex to The Trader's Guild AI-powered global curriculum.",
    subcopy:
      "Five years of live cohort data shaped our 4-term syllabus, uniting classic price-action discipline with automated journal diagnostics and global UTC/EST delivery.",
    symbols: ["EST. 2021", "OCT 2025 REBRAND", "18,400+ LEARNERS", "GLOBAL COHORTS"],
  },
  {
    badge: "DRAWDOWN GOVERNANCE FIRST",
    headline: "Prop evaluations aren't failed by bad strategies — they are failed by unmanaged daily drawdowns.",
    subcopy:
      "40% to 50% of every program at The Trader's Guild is dedicated to Monte Carlo risk math, MT5/cTrader daily loss locks, and asymmetric expectancy across FX, Gold, and Indices.",
    symbols: ["XAU/USD", "NAS100", "0.5%–1% SIZING", "EQUITY PROTECTOR"],
  },
  {
    badge: "B2B COHORT SPONSORSHIPS",
    headline: "Sponsoring an 8-week incubation cohort builds 100x deeper trader LTV than cold affiliate banners.",
    subcopy:
      "Global prop firms co-brand our Funded Readiness Track, award merit evaluation scholarships, host live Risk-Officer AMAs, and onboard rule-certified graduates across 38+ countries.",
    symbols: ["COHORT SPONSORSHIP", "MERIT SCHOLARSHIPS", "GLOBAL PIPELINE", "HIGH LTV"],
  },
];

export const PROGRAMS_PORTFOLIO_ITEMS: readonly ProgramPortfolioItem[] = [
  {
    id: "forex-foundations-track",
    level: "Beginner Foundations",
    badge: "Track 01 • Global Foundation",
    title: "Global FX, Macro Liquidity & Execution Mechanics (MKT-101)",
    duration: "4 Weeks • 8 Live Multi-Timezone Labs + HD Studio Library",
    format: "Global Online (UTC / GMT / EST) + Hybrid Hubs",
    cohortSize: "45 Learners / Global Intake",
    imageUrl: "/images/programs/foundations-chart-study.jpg",
    imagePosition: "object-center",
    alt: "Laptop workstation displaying a clean institutional price and volume chart",
    symbols: ["EUR/USD", "GBP/USD", "USD/JPY", "XAU/USD"],
    keywords: ["Interbank Spreads", "MT5 & cTrader Setup", "UTC Session Overlaps", "Zero-Signal Literacy"],
    summary:
      "Engineered for ambitious global entrants starting from first principles. Master how Tier-1 interbank liquidity operates, calibrate TradingView, MT5, and cTrader demo terminals, and establish institutional journaling habits before ever risking live capital.",
    learningExperience: {
      liveClasses:
        "Twice-weekly live execution walkthroughs synced to London and New York UTC session windows covering order routing, pip/tick math, and clean chart anatomy.",
      afterQuestions:
        "30-minute open-floor faculty Q&A after every module — structured, jargon-free guidance for international career switchers and analysts.",
      communityAndNetworking:
        "Matched into a timezone-aligned 5-person study pod (UK/EU, MENA, Americas, Africa, or APAC) inside our verified portal.",
    },
    tradeExperienceEncouragement:
      "Every institutional desk trader began by mastering basic order mechanics and risk math. Build an unshakeable foundation on demo first — precision compounds for decades.",
    propFirmSponsorshipSlot:
      "Global Financial Literacy Sponsor Credit • Co-Branded Demo Terminal & Risk Calculator Kit",
  },
  {
    id: "price-action-market-structure-lab",
    level: "Technical & Price Action",
    badge: "Track 02 • Institutional Craft",
    title: "Interbank Order Flow, Smart Money Structure & Macro Execution (STR-201)",
    duration: "6 Weeks • 12 Live Bar-Replay Labs + 100-Trade Backtest",
    format: "Live Global Broadcast (London–NY Overlap) + Replay Vault",
    cohortSize: "40 Learners / Global Intake",
    imageUrl: "/images/programs/price-action-lab.jpg",
    imagePosition: "object-center",
    alt: "Dark multi-timeframe monitor displaying high-contrast candlestick market structure and volume flow",
    symbols: ["EUR/USD", "GBP/USD", "XAU/USD", "NAS100"],
    keywords: ["BOS / CHoCH", "Interbank Liquidity", "Central Bank Macro", "London–NY Overlap"],
    summary:
      "Graduate from retail indicator clutter to institutional top-down price delivery. Align Weekly/Daily macro bias with precision 15m/5m liquidity sweeps and FOMC/ECB/BoE rate drivers across major FX pairs, Gold, and US Indices.",
    learningExperience: {
      liveClasses:
        "High-speed historical bar-replay labs logging 100+ verified setups with strict invalidation and R-multiple expectancy scoring.",
      afterQuestions:
        "Live student chart-markup audit & Q&A where senior strategists critique liquidity mapping and session timing.",
      communityAndNetworking:
        "Weekend global backtesting sprints and peer-reviewed playbook repositories across 38+ countries.",
    },
    tradeExperienceEncouragement:
      "One backtested institutional model traded during one liquid session overlap outperforms ten unverified strategies chased round the clock.",
    propFirmSponsorshipSlot:
      "Co-Branded 100-Trade Backtest Challenge • Sponsored Top Expectancy Ledger Awards",
  },
  {
    id: "risk-management-psychology-academy",
    level: "Risk & Psychology",
    badge: "Track 03 • AI & Quant Risk",
    title: "Quantitative Risk Engineering & AI Behavioral Diagnostics (RSK-301)",
    duration: "4 Weeks • Monte Carlo Labs + Automated AI Journal Audits",
    format: "Interactive Global Cohort + 1-on-1 Telemetry Audit",
    cohortSize: "35 Learners / Global Intake",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imagePosition: "object-center",
    alt: "Trader calculating quantitative risk ratios over performance telemetry sheets and a trade ledger",
    symbols: ["XAU/USD", "NAS100", "US30", "EUR/USD"],
    keywords: ["≤ 1.5% Daily Lock", "Monte Carlo Sim", "AI Behavioral Leak", "Sharpe & Expectancy"],
    summary:
      "Built for technical traders whose equity curves bleed from over-leveraging, moving stops, or post-loss tilt. Deploy The Trader's Guild AI journal telemetry and Monte Carlo drawdown models to enforce automated capital preservation.",
    learningExperience: {
      liveClasses:
        "Quantitative workshops modeling 500-trade risk-of-ruin curves, ATR volatility lot sizing, and automated MT5/cTrader daily equity locks.",
      afterQuestions:
        " Behavioral diagnostic roundtables reviewing AI-flagged execution leaks (revenge sizing, session drift, early profit-cutting).",
      communityAndNetworking:
        "Daily pre-session risk sign-off pods verifying drawdown ceilings prior to London and New York market opens.",
    },
    tradeExperienceEncouragement:
      "Edge without risk governance is temporary luck. Automate your daily loss boundary and watch calm institutional execution become automatic.",
    propFirmSponsorshipSlot:
      "Quantitative Risk Desk Sponsor • Co-Branded AI Drawdown & Position-Size Telemetry Suite",
  },
  {
    id: "prop-firm-evaluation-readiness",
    level: "Prop-Firm Readiness",
    badge: "Track 04 • B2B Sponsor Flagship",
    title: "Prop-Firm Evaluation Readiness & Sponsored Funded Incubation (PRO-401)",
    duration: "8 Weeks • 60-Day Simulated Evaluation + Sponsor Debrief",
    format: "Vetted Global Cohort • MT5 & cTrader Telemetry",
    cohortSize: "30 Vetted Candidates / Intake",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Multi-screen prop-firm evaluation workstation displaying candlestick telemetry and a 60-day audited trading plan",
    symbols: ["XAU/USD", "EUR/USD", "NAS100", "US30", "GBP/USD"],
    keywords: ["1-Step & 2-Step Rules", "Static vs Trailing DD", "60-Day Verified Ledger", "Sponsor Scholarships"],
    summary:
      "Our premier global incubation capstone connecting disciplined traders with international proprietary trading firms. Candidates execute a strict 60-day simulated evaluation under live telemetry — certifying zero rule breaches, consistent lot sizing, and news-window compliance.",
    learningExperience: {
      liveClasses:
        "Surgical rulebook engineering for 1-phase, 2-step, and instant-funding models: high-water-mark trailing drawdowns, consistency rules, and payout scaling.",
      afterQuestions:
        "Exclusive live AMAs with partner prop-firm risk directors and multi-payout funded The Trader's Guild alumni.",
      communityAndNetworking:
        "Induction into the Global Funded Alumni Network plus eligibility for sponsor-backed evaluation challenge scholarships.",
    },
    tradeExperienceEncouragement:
      "Prop firms actively seek calm, low-drawdown operators who treat funded capital like an institutional mandate. Let your 60-day verified ledger speak for itself.",
    propFirmSponsorshipSlot:
      "Official Cohort Title Sponsor • Merit Evaluation Scholarships for Top Audited Graduates • Guest Risk-Officer AMA",
  },
];

export const PROGRAMS_PARTNER_METRICS: readonly AudienceMetric[] = [
  {
    value: "4–12 wks",
    label: "Deep Cohort Brand Immersion",
    detail: "Embed your prop firm across 30+ hours of live international execution labs & AI journal reviews.",
  },
  {
    value: "38+ Countries",
    label: "Borderless Multi-Timezone Talent",
    detail: "Reach high-intent traders across UK/EU, MENA, North America, Africa & APAC in UTC/GMT/EST.",
  },
  {
    value: "89%",
    label: "60-Day Ledger & Audit Completion",
    detail: "AI-tracked accountability pods drive industry-leading syllabus & demo-challenge completion.",
  },
  {
    value: "Est. 2021",
    label: "5-Year Institutional Track Record",
    detail: "Evolved from African School of Forex into The Trader's Guild — zero signals, 100% compliance-clean.",
  },
];

export const PROGRAMS_PARTNER_WHY = [
  {
    title: "Educate Global Cohorts on Your Exact Rulebook",
    body: "Accidental rule breaches destroy trader confidence and retention. Co-branding PRO-401 lets your prop firm train international candidates directly on your static/trailing drawdowns, news rules, and MT5/cTrader execution specs.",
  },
  {
    title: "Merit Scholarships Backed by AI-Audited Ledgers",
    body: "Sponsoring 15–30 evaluation vouchers awarded strictly to graduates who pass our 60-day ≤ 1.5% drawdown telemetry audit generates authentic global case studies, organic authority in AI search engines, and high-LTV funded traders.",
  },
  {
    title: "Turnkey B2B White-Label & Funnel Attribution",
    body: "Unite cohort title naming rights, co-branded risk calculators, live Risk-Officer AMA broadcasts, and UTM-tracked global portal placements inside one measurable quarterly sponsorship.",
  },
] as const;

export const PROGRAMS_PARTNER_TIERS: readonly PartnerTier[] = [
  {
    id: "cohort-title-scholarship",
    name: "Global Incubation Cohort & Scholarship Sponsor",
    badge: "Flagship B2B Program Deal",
    idealFor: "International prop firms building a premier, high-retention funded trader pipeline.",
    reachSummary: "Full 8-Week Global Intake • 18,400+ Portal & Alumni Reach",
    deliverables: [
      "Official 'Incubation Powered by [Your Prop Firm]' naming credit on our PRO-401 Funded Readiness Track",
      "Sponsor 15–30 merit evaluation scholarships awarded to graduates passing our 60-day AI ledger audit",
      "2x live international Risk-Desk AMA broadcasts (UTC / EST) hosted with your firm's risk or executive team",
      "Co-branded Drawdown Telemetry Checklist, Position-Size Calculator & Cohort Certification credential",
      "Priority featured sponsor showcase across Homepage, Programs, Events & Student Dashboard with UTM analytics",
    ],
    interactionFormat:
      "8-week curriculum co-branding + 2 live global AMAs + audited graduate scholarship ceremony.",
  },
  {
    id: "demo-challenge-lab-partner",
    name: "Global 30-Day Demo Discipline Contest Sponsor",
    badge: "High-Intent Trader Acquisition",
    idealFor: "Prop firms driving direct platform adoption (MT5 / cTrader / DXtrade) & challenge conversions.",
    reachSummary: "1,000+ Global Contestants • 4-Week Campaign",
    deliverables: [
      "Co-host a 30-Day International Demo Drawdown Contest scored on risk compliance, consistency & R-multiples",
      "Weekly live leaderboard broadcasts across UTC/EST sessions, Telegram channels, and portal dashboards",
      "Dedicated global partner spotlight dispatch detailing your evaluation models, profit splits, and payout speed",
      "Exclusive tracked partner offer & onboarding funnel delivered to all registered contestants",
    ],
    interactionFormat:
      "Gamified global risk-first demo competition + weekly live leaderboard audits + Q&A debrief.",
  },
  {
    id: "portal-alumni-advert",
    name: "Global Curriculum & AI Toolkit Media Partner",
    badge: "Always-On International Media",
    idealFor: "Prop firms, regulated brokers & charting/analytics platforms seeking continuous multi-region reach.",
    reachSummary: "18,400+ Verified Global Portal & Newsletter Learners",
    deliverables: [
      "Persistent Verified Partner integration across all 4 program syllabi and downloadable risk workbooks",
      "Bi-weekly global educational newsletter spotlight reaching verified traders across 38+ countries",
      "Quarterly guest educational clinic inside our global Webinar Studio calendar",
      "Transparent monthly attribution report covering impressions, CTR, webinar registrations & AMA engagement",
    ],
    interactionFormat:
      "Always-on syllabus & portal placement + bi-weekly international dispatches + quarterly live clinic.",
  },
];
