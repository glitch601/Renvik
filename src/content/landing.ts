export interface ProgramSummary {
  id: string;
  code: string;
  term: string;
  level: string;
  title: string;
  tagline: string;
  duration: string;
  format: string;
  imageUrl: string;
  imageAlt: string;
  audience: string;
  /** Visual syllabus allocation percentages (sum to 100) */
  allocation: {
    riskManagement: number;
    marketStructure: number;
    executionLab: number;
  };
  outcomes: readonly string[];
}

export interface EventSummary {
  id: string;
  isoStartDate: string;
  day: string;
  month: string;
  year: string;
  weekday: string;
  timeUtc: string;
  title: string;
  location: string;
  format: "In-Person Hub" | "Live Global Stream" | "Global Hybrid Summit";
  category: string;
  seatsTaken: number;
  seatsTotal: number;
  imageUrl: string;
  imageAlt: string;
  audienceTag: string;
}

export interface PastArchiveEvent {
  id: string;
  isoDate: string;
  dateLabel: string;
  eraBadge: string;
  title: string;
  venue: string;
  attendance: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  techAndOutcomeHighlights: readonly string[];
  isRebrandMilestone?: boolean;
}

export interface HeritageMilestone {
  year: string;
  era: string;
  title: string;
  detail: string;
  metric: string;
}

export interface AcademicStage {
  step: string;
  code: string;
  title: string;
  weeks: string;
  focus: string;
  carouselQuote: string;
  highlights: readonly string[];
  masteryMetric: string;
  progressPercent: number;
}

export const HERO_HEADLINE_ROTATING_WORDS = [
  "Prop-Firm Incubator",
  "FinTech Risk Desk",
  "Global Trading School",
  "Funded Talent Pipeline",
] as const;

export const HERO_LIVE_STATUS_ITEMS = [
  "Est. 2021 as African School of Forex · Now Global: The Trader's Guild",
  "Q1 2027 International Cohort Open · 38+ Countries · UTC / GMT / EST",
  "AI-Audited Trade Ledgers · MT5 & cTrader Prop-Firm Readiness",
  "B2B Prop-Firm Sponsorships & Funded Trader Incubation Desk Active",
] as const;

export const HERO_KINETIC_FOCUS_LINES = [
  "Master interbank FX liquidity, institutional order flow & quantitative risk math.",
  "Prepare for 1-step & 2-step prop-firm evaluations with ≤ 1.5% drawdown telemetry.",
  "Audit your edge with AI-assisted trade journal diagnostics & behavioral leak scoring.",
  "Connect directly with global prop-firm sponsors backing rule-certified graduates.",
] as const;

export interface StakeholderCard {
  id: string;
  badge: string;
  title: string;
  headlineMetric: string;
  metricLabel: string;
  points: readonly string[];
}

export const ACADEMY_STATS = [
  {
    value: "Est. 2021",
    label: "Proven Market Heritage",
    detail: "Formerly African School of Forex",
  },
  {
    value: "18,400+",
    label: "Global Learners & Alumni",
    detail: "Across 38+ Countries Worldwide",
  },
  {
    value: "AI + Quant",
    label: "Execution & Risk Telemetry",
    detail: "Automated Drawdown & Leak Audits",
  },
  {
    value: "≤ 1.5%",
    label: "Prop-Desk Daily Risk Cap",
    detail: "High-LTV Sponsor Talent Standard",
  },
] as const;

export const HERITAGE_TIMELINE: readonly HeritageMilestone[] = [
  {
    year: "2021–2022",
    era: "Foundation Era",
    title: "Launched as African School of Forex",
    detail:
      "Founded as an anti-hype classroom institution teaching raw candlestick structure, calculator-verified stop-losses, and zero-signal independence.",
    metric: "2,400+ Early Classroom Alumni",
  },
  {
    year: "2023–2024",
    era: "Prop-Desk Standardization",
    title: "Cross-Border Prop-Firm Readiness & Multi-Asset Expansion",
    detail:
      "Expanded into XAU/USD, NAS100, US30, and standardized 60-day drawdown ledgers as international prop firms began scouting our rule-compliant cohorts.",
    metric: "14+ Regional & Hybrid Summits",
  },
  {
    year: "Oct 2025",
    era: "Global Rebrand Milestone",
    title: "Transitioned from African School of Forex to The Trader's Guild",
    detail:
      "Retired our regional name at the Q4 2025 Global FinTech Transition Summit — unveiling AI-assisted trade journal telemetry, Monte Carlo risk labs, and global B2B sponsorships.",
    metric: "3,240+ Rebrand Summit Delegates",
  },
  {
    year: "2026–2027",
    era: "International FinTech Scale",
    title: "Global Prop-Firm Sponsorship & AI Execution Ecosystem",
    detail:
      "Serving learners and prop-firm sponsors across London, Dubai, New York, Singapore, and African hubs with automated MT5/cTrader rule-compliance analytics.",
    metric: "18,400+ Traders · 38+ Countries",
  },
] as const;

export const PAST_ARCHIVE_EVENTS: readonly PastArchiveEvent[] = [
  {
    id: "oct-2025-asf-to-traders-guild-rebrand-summit",
    isoDate: "2025-10-18",
    dateLabel: "18 Oct 2025",
    eraBadge: "Landmark Rebrand Event",
    title:
      "Global Evolution Summit: Official Transition from African School of Forex to The Trader's Guild",
    venue: "International Convention Hall + 31-Country Live Global Broadcast",
    attendance: "340 Seated Delegates · 2,900+ Live Stream",
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imageAlt:
      "Packed auditorium of traders and institutional delegates with laptops attending the official African School of Forex to The Trader's Guild global rebrand keynote",
    summary:
      "Our defining institutional inflection point. After four years operating as the African School of Forex, faculty, fintech engineers, and visiting prop-firm executives convened to launch The Trader's Guild — removing regional boundaries and introducing our next-generation quantitative learning stack.",
    techAndOutcomeHighlights: [
      "Official retirement of 'African School of Forex' in favor of our borderless The Trader's Guild institutional identity",
      "Live unveiling of AI-Assisted Trade Journal Telemetry & automated FOMO / revenge-trade leak detection",
      "Launch of the Global Prop-Firm Sponsorship & Funded Trader Incubation Desk for international B2B partners",
    ],
    isRebrandMilestone: true,
  },
  {
    id: "nov-2026-global-prop-ai-telemetry-symposium",
    isoDate: "2026-11-14",
    dateLabel: "14 Nov 2026",
    eraBadge: "Q4 2026 FinTech Lab",
    title:
      "Global Prop-Firm Drawdown Governance & AI Execution Telemetry Symposium",
    venue: "London / Dubai / UTC Global Interactive Studio",
    attendance: "1,850+ Verified Traders & Prop Risk Officers",
    imageUrl: "/images/events/speaker-qa-mic.jpg",
    imageAlt:
      "Keynote risk officer speaking with a microphone during the November 2026 Global Prop-Firm AI Telemetry Q&A Symposium",
    summary:
      "A technical B2B and senior-cohort symposium dissecting 2026 proprietary trading rulebooks, cTrader/MT5 equity-protector automation, high-water-mark trailing drawdowns, and AI-scored 60-day consistency ledgers.",
    techAndOutcomeHighlights: [
      "Monte Carlo 500-trade risk-of-ruin simulations across 1-step, 2-step & instant funding models",
      "22 merit-based evaluation scholarships awarded by visiting international prop-firm sponsors",
      "Published Q4 2026 Cohort Benchmark: 91% rulebook compliance across PRO-401 capstone graduates",
    ],
  },
  {
    id: "may-2026-institutional-orderflow-summit",
    isoDate: "2026-05-09",
    dateLabel: "09 May 2026",
    eraBadge: "Q2 2026 Hybrid Summit",
    title:
      "Cross-Continent Institutional Order Flow, XAU/USD Liquidity & Desk Audit",
    venue: "Hybrid Executive Campus + Global UTC Livestream",
    attendance: "280 In-Hall · 1,420 International Viewers",
    imageUrl: "/images/events/session-workshop.jpg",
    imageAlt:
      "Traders collaborating on laptops during the May 2026 Cross-Continent Institutional Order Flow and Liquidity Workshop",
    summary:
      "Full-day live replay and macro liquidity clinic synchronizing London–New York session execution across EUR/USD, XAU/USD, and NAS100, paired with open-mic risk desk audits and partner networking.",
    techAndOutcomeHighlights: [
      "Multi-timezone session liquidity mapping (London Open 07:00 UTC through NY Close 21:00 UTC)",
      "Live TradingView Bar-Replay & order-block invalidation stress testing",
      "Direct B2B partner roundtable connecting funded alumni with international liquidity & prop desks",
    ],
  },
  {
    id: "aug-2024-legacy-asf-capital-preservation-forum",
    isoDate: "2024-08-24",
    dateLabel: "24 Aug 2024",
    eraBadge: "Legacy ASF Archive",
    title:
      "4th Annual Capital Preservation & Funded-Account Readiness Forum (ASF Era)",
    venue: "Flagship Regional Auditorium + Cross-Border Stream",
    attendance: "260 Seated · 1,100 Online",
    imageUrl: "/images/events/growing-community.jpg",
    imageAlt:
      "Conference delegates wearing event badges and lanyards at the 2024 legacy African School of Forex Capital Preservation Forum",
    summary:
      "Hosted under our founding African School of Forex banner, this sold-out forum drew international prop-firm scouts impressed by our graduates' low breach rates — directly inspiring our 2025 global rebrand into The Trader's Guild.",
    techAndOutcomeHighlights: [
      "First public release of our standardized 60-day R-multiple audit scorecard",
      "Established our zero-signal, 0.5%–1.0% per-trade institutional risk charter",
      "Catalyzed first cross-border B2B evaluation scholarship agreements with global prop firms",
    ],
  },
] as const;

export const ACADEMIC_PATHWAY: readonly AcademicStage[] = [
  {
    step: "01",
    code: "MKT-101",
    title: "Global Market Mechanics",
    weeks: "Weeks 1–3",
    focus: "Interbank FX liquidity, UTC session overlaps, order flow & platform telemetry",
    carouselQuote:
      "Build institutional fluency from day one — decode interbank FX liquidity windows, London–New York UTC session overlaps, MT5/cTrader execution mechanics, and clean price-delivery literacy.",
    highlights: [
      "Interbank Liquidity",
      "London–NY UTC Overlap",
      "MT5 / cTrader Setup",
      "Order Book Mechanics",
    ],
    masteryMetric: "Execution Terminal Certified",
    progressPercent: 25,
  },
  {
    step: "02",
    code: "STR-201",
    title: "Institutional Structure & Macro",
    weeks: "Weeks 4–6",
    focus: "Smart money structure, central bank rate differentials & multi-asset playbooks",
    carouselQuote:
      "Turn raw market data into a repeatable institutional playbook — align higher-timeframe order flow, FOMC/ECB/BoE macro catalysts, and precision break-of-structure entries with zero guesswork.",
    highlights: [
      "Multi-Timeframe Order Flow",
      "G10 Central Bank Macro",
      "Liquidity Sweeps (SMC)",
      "Backtested Playbook",
    ],
    masteryMetric: "100-Trade Backtest Logged",
    progressPercent: 50,
  },
  {
    step: "03",
    code: "RSK-301",
    title: "Quantitative Risk & AI Diagnostics",
    weeks: "Weeks 7–9",
    focus: "Monte Carlo drawdown math, ATR sizing, daily equity locks & AI journal audits",
    carouselQuote:
      "Engineer survival before chasing returns — deploy ATR volatility-adjusted position sizing, asymmetric R-multiples, automated daily loss caps, and AI-assisted journal diagnostics that flag behavioral leaks.",
    highlights: [
      "Monte Carlo Risk Math",
      "AI Journal Diagnostics",
      "Automated Loss Locks",
      "Expectancy Analytics",
    ],
    masteryMetric: "Quantitative Risk Audit Pass",
    progressPercent: 75,
  },
  {
    step: "04",
    code: "PRO-401",
    title: "Prop-Firm Incubation & Sponsorship",
    weeks: "Weeks 10–12",
    focus: "1-step/2-step evaluation stress tests, 60-day verified ledger & sponsor matching",
    carouselQuote:
      "Graduate ready for institutional capital allocation — pass simulated static and trailing drawdown stress tests, certify a 60-day audited ledger, and unlock merit-based prop-firm sponsorship pathways.",
    highlights: [
      "1-Step & 2-Step Sim Labs",
      "Trailing Drawdown Stress",
      "60-Day Verified Ledger",
      "Sponsor Talent Matching",
    ],
    masteryMetric: "Prop-Desk Certified",
    progressPercent: 100,
  },
] as const;

export const PROGRAM_SUMMARIES: readonly ProgramSummary[] = [
  {
    id: "foundations-101",
    code: "TERM 1 · MKT-101",
    term: "Global Foundation Certificate",
    level: "Beginner",
    title: "Global FX, Indices & Execution Foundations",
    tagline:
      "Interbank market mechanics, MT5/cTrader precision & demo-desk discipline across global sessions.",
    duration: "4 Weeks · 16 Modules",
    format: "On-Demand + Live UTC/EST Labs",
    imageUrl: "/images/programs/foundations-chart-study.jpg",
    imageAlt:
      "Trader workstation laptop open to a dark institutional market chart with volume bars during a foundations study session",
    audience: "Global New Entrants & Analysts",
    allocation: {
      riskManagement: 35,
      marketStructure: 45,
      executionLab: 20,
    },
    outcomes: [
      "G10 FX, Gold & Index session liquidity",
      "Calculator-enforced stop-loss & lot math",
      "Cloud-synced daily execution journal",
    ],
  },
  {
    id: "applied-risk-201",
    code: "TERM 2 · RSK-201",
    term: "Quantitative Risk Diploma",
    level: "Intermediate",
    title: "Institutional Order Flow & AI Risk Engineering",
    tagline:
      "Algorithmic expectancy modeling, AI behavioral leak detection & strict drawdown control.",
    duration: "6 Weeks · 24 Labs",
    format: "Global Live Cohorts (GMT / EST)",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imageAlt:
      "Quantitative trader calculating risk ratios with financial metrics sheet and structured trading journal",
    audience: "Developing Traders & Desk Candidates",
    allocation: {
      riskManagement: 45,
      marketStructure: 30,
      executionLab: 25,
    },
    outcomes: [
      "100-setup backtesting & Monte Carlo logs",
      "AI-assisted journal & tilt diagnostics",
      "Live faculty & peer risk-desk audits",
    ],
  },
  {
    id: "prop-firm-401",
    code: "TERM 3 · PRO-401",
    term: "Funded Incubation Track",
    level: "Advanced",
    title: "Prop-Firm Evaluation & Sponsored Desk Readiness",
    tagline:
      "Institutional drawdown governance built for 1-phase, 2-step & sponsored funded accounts.",
    duration: "8 Weeks · 60-Day Ledger Audit",
    format: "Vetted Cohort · Sponsor-Backed",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imageAlt:
      "Multi-screen prop-firm evaluation study desk with candlestick telemetry, moving averages, and risk governance notes",
    audience: "Prop Candidates & B2B Sponsors",
    allocation: {
      riskManagement: 50,
      marketStructure: 20,
      executionLab: 30,
    },
    outcomes: [
      "Static & high-water-mark drawdown drills",
      "Verified 60-day sponsor-auditable ledger",
      "Merit scholarship & prop-firm matching",
    ],
  },
] as const;

export const EVENT_SUMMARIES: readonly EventSummary[] = [
  {
    id: "global-prop-risk-symposium-2027",
    isoStartDate: "2027-01-23T14:00:00Z",
    day: "23",
    month: "JAN",
    year: "2027",
    weekday: "SAT",
    timeUtc: "14:00 – 17:30 UTC",
    title: "Global Prop-Firm Risk Governance & AI Telemetry Workshop",
    location: "London / Dubai Hybrid Hub + Global Stream",
    format: "Global Hybrid Summit",
    category: "Flagship Hybrid Lab",
    seatsTaken: 214,
    seatsTotal: 300,
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imageAlt:
      "International delegates seated with laptops following a live institutional risk and market structure presentation",
    audienceTag: "Global Traders & Prop Scouts",
  },
  {
    id: "prop-firm-sponsor-roundtable-2027",
    isoStartDate: "2027-02-11T17:00:00Z",
    day: "11",
    month: "FEB",
    year: "2027",
    weekday: "THU",
    timeUtc: "17:00 – 18:30 UTC",
    title: "1-Step vs. 2-Step Evaluation Math & Sponsor Risk-Desk AMA",
    location: "Live Global Broadcast (UTC / EST / GMT)",
    format: "Live Global Stream",
    category: "Prop-Firm Partner Briefing",
    seatsTaken: 368,
    seatsTotal: 500,
    imageUrl: "/images/events/speaker-qa-mic.jpg",
    imageAlt:
      "Risk curriculum director speaking during an international prop-firm evaluation Q&A broadcast",
    audienceTag: "Prop Firms & Funded Candidates",
  },
  {
    id: "q1-2027-verified-ledger-demo-day",
    isoStartDate: "2027-03-06T13:00:00Z",
    day: "06",
    month: "MAR",
    year: "2027",
    weekday: "SAT",
    timeUtc: "13:00 – 16:30 UTC",
    title: "Q1 2027 Audited Trader Ledger Showcase & Sponsor Matching Day",
    location: "International Partner Desk + Global Stream",
    format: "Global Hybrid Summit",
    category: "B2B Sponsor Open Day",
    seatsTaken: 142,
    seatsTotal: 200,
    imageUrl: "/images/events/networking-mixer.jpg",
    imageAlt:
      "Trading educators and prop-firm partnership leads reviewing audited cohort performance metrics",
    audienceTag: "Prop Sponsors & Institutional Partners",
  },
] as const;

export const STAKEHOLDER_CARDS: readonly StakeholderCard[] = [
  {
    id: "prop-firms",
    badge: "For Global Proprietary Trading Firms",
    title: "High-LTV, Drawdown-Governed Talent & Sponsorships",
    headlineMetric: "≤ 1.5%",
    metricLabel: "Simulated daily drawdown cap enforced across all sponsored cohorts",
    points: [
      "Co-brand 6–8 week funded-readiness cohorts & evaluation scholarships",
      "Access graduates holding AI-audited 60-day MT5/cTrader trade ledgers",
      "Zero signal-copying or toxic HFT — 100% independent risk-managed execution",
    ],
  },
  {
    id: "fintech-partners",
    badge: "For Brokers, Liquidity & FinTech Platforms",
    title: "Established 5-Year Global Institutional Ecosystem",
    headlineMetric: "38+ Countries",
    metricLabel: "Evolved from African School of Forex (2021) into The Trader's Guild worldwide",
    points: [
      "Multi-timezone cohorts spanning Europe, MENA, Americas, APAC & Africa",
      "Modern stack: AI journal diagnostics, bar-replay & Monte Carlo risk tooling",
      "GDPR & international compliance-first educational posture (zero fund custody)",
    ],
  },
  {
    id: "global-traders",
    badge: "For Independent & Funded-Track Traders",
    title: "University-Grade Syllabus & Sponsor Backing",
    headlineMetric: "100%",
    metricLabel: "Transparent academic rubrics, verifiable past events & risk governance",
    points: [
      "Graded 4-term curriculum from market mechanics to prop-desk certification",
      "Merit-based prop-firm challenge vouchers for top rule-compliant scorers",
      "Free portal registration to inspect full syllabi, tools & past event archives",
    ],
  },
] as const;

export const CAMPUS_GALLERY = [
  {
    imageUrl: "/images/programs/cohort-classroom.jpg",
    alt: "International cohort seminar room with traders seated around a conference table with laptops during a live market structure lab",
    label: "Hybrid Cohort Execution Labs",
    tag: "Global Hubs",
  },
  {
    imageUrl: "/images/programs/one-on-one-debrief.jpg",
    alt: "One-on-one risk faculty mentor and trader reviewing 60-day performance telemetry across a bright desk",
    label: "1-on-1 Ledger & Risk Audits",
    tag: "Faculty Desk",
  },
  {
    imageUrl: "/images/programs/risk-management-journal.jpg",
    alt: "Trader verifying quantitative position sizing and R-multiple risk metrics alongside an audited journal",
    label: "AI & Quant Journal Telemetry",
    tag: "Drawdown Math",
  },
  {
    imageUrl: "/images/events/live-chart-desk.jpg",
    alt: "Dark multi-panel candlestick workstation displaying institutional liquidity levels and order-flow execution setups",
    label: "Multi-Asset Execution Terminals",
    tag: "MT5 · cTrader · TV",
  },
] as const;

/** Illustrative academic progression benchmark data for visual charts */
export const CURRICULUM_ALLOCATION_CHART = [
  { label: "Risk & Drawdown Governance", percent: 40, color: "#0EA5E9" },
  { label: "Interbank Structure & Macro", percent: 30, color: "#2563EB" },
  { label: "Multi-Platform Execution Labs", percent: 20, color: "#38BDF8" },
  { label: "AI Journaling & Sponsor Audits", percent: 10, color: "#FBBF24" },
] as const;

export interface CohortReadinessBenchmark {
  term: string;
  code: string;
  title: string;
  weeks: string;
  /** Adherence to simulated daily drawdown cap (%) */
  riskCompliance: number;
  /** Structured 60-day AI trade journal audit consistency (%) */
  journalScore: number;
  /** Prop-firm evaluation rulebook mastery (%) */
  discipline: number;
  /** Target simulated daily loss ceiling */
  drawdownCap: string;
  /** Key auditable deliverable for this term */
  milestone: string;
}

export const PROP_READINESS_THRESHOLD = 85;

export const COHORT_READINESS_BENCHMARKS: readonly CohortReadinessBenchmark[] = [
  {
    term: "Term 1",
    code: "MKT-101",
    title: "Global Market Mechanics",
    weeks: "Wks 1–3",
    discipline: 54,
    riskCompliance: 66,
    journalScore: 60,
    drawdownCap: "≤ 2.5%",
    milestone: "MT5/cTrader demo terminal calibration & 1% fixed risk baseline",
  },
  {
    term: "Term 2",
    code: "STR-201",
    title: "Institutional Structure & Macro",
    weeks: "Wks 4–6",
    discipline: 70,
    riskCompliance: 78,
    journalScore: 74,
    drawdownCap: "≤ 2.0%",
    milestone: "100-trade multi-timeframe backtest & weekly faculty audits",
  },
  {
    term: "Term 3",
    code: "RSK-301",
    title: "Quant Risk & AI Diagnostics",
    weeks: "Wks 7–9",
    discipline: 83,
    riskCompliance: 88,
    journalScore: 86,
    drawdownCap: "≤ 1.5%",
    milestone: "Monte Carlo drawdown stress pass & AI behavioral leak clearance",
  },
  {
    term: "Term 4",
    code: "PRO-401",
    title: "Prop-Firm Incubation",
    weeks: "Wks 10–12",
    discipline: 92,
    riskCompliance: 95,
    journalScore: 94,
    drawdownCap: "≤ 1.5%",
    milestone: "60-day verified ledger certification & prop-sponsor talent match",
  },
] as const;
