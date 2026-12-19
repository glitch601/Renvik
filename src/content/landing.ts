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
  day: string;
  month: string;
  weekday: string;
  timeEat: string;
  title: string;
  location: string;
  format: "Nairobi Campus" | "Live Online" | "Hybrid Summit";
  category: string;
  seatsTaken: number;
  seatsTotal: number;
  imageUrl: string;
  imageAlt: string;
  audienceTag: string;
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
  "Financial School",
  "Prop-Firm Desk",
  "Risk Academy",
  "Trading Institution",
] as const;

export const HERO_LIVE_STATUS_ITEMS = [
  "Institutional Trading Academy · Nairobi & Online",
  "Next Nairobi Cohort Enrolling · Graded 12-Week Syllabus",
  "Zero Signals · Prop-Firm Risk & Drawdown Governance",
  "Hybrid Campus · Westlands Labs + Live Global Broadcast",
] as const;

export const HERO_KINETIC_FOCUS_LINES = [
  "Master FX liquidity, multi-timeframe structure & institutional risk math.",
  "Prepare for prop-firm evaluations with strict ≤ 2% daily drawdown drills.",
  "Build an auditable 60-day trade journal reviewed by faculty mentors.",
  "Learn inside live Nairobi workshops and structured online execution labs.",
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
    value: "4 Tracks",
    label: "Progressive Academic Terms",
    detail: "101 to 401 Prop-Ready",
  },
  {
    value: "12 Weeks",
    label: "Structured Core Syllabus",
    detail: "Labs, Audits & Exams",
  },
  {
    value: "40%",
    label: "Risk & Drawdown Weight",
    detail: "Capital-First Mandate",
  },
  {
    value: "Nairobi + Online",
    label: "Hybrid Campus Delivery",
    detail: "East Africa & Global",
  },
] as const;

export const ACADEMIC_PATHWAY: readonly AcademicStage[] = [
  {
    step: "01",
    code: "MKT-101",
    title: "Market Foundations",
    weeks: "Weeks 1–3",
    focus: "FX liquidity, sessions, order types & chart literacy",
    carouselQuote:
      "Build institutional fluency from day one — understand FX liquidity windows, London–New York session overlaps, order execution mechanics, and clean price chart literacy.",
    highlights: ["FX Liquidity", "Session Windows", "Order Types", "Chart Literacy"],
    masteryMetric: "Demo Desk Setup",
    progressPercent: 25,
  },
  {
    step: "02",
    code: "STR-201",
    title: "Structure & Macro Lab",
    weeks: "Weeks 4–6",
    focus: "Multi-timeframe analysis, central bank drivers & price structure",
    carouselQuote:
      "Turn raw candles into a repeatable playbook — align higher-timeframe bias, central bank macro catalysts, and structured break-of-structure entries with zero guesswork.",
    highlights: ["Multi-Timeframe Bias", "Central Bank Drivers", "Price Structure", "Playbook Design"],
    masteryMetric: "Playbook Drafted",
    progressPercent: 50,
  },
  {
    step: "03",
    code: "RSK-301",
    title: "Risk & Drawdown Control",
    weeks: "Weeks 7–9",
    focus: "Position sizing math, R-multiples, daily loss caps & journaling",
    carouselQuote:
      "Protect capital before chasing returns — master volatility-adjusted position sizing, asymmetric R-multiples, hard daily drawdown caps, and graded trade journaling.",
    highlights: ["Position Sizing Math", "R-Multiples", "Daily Loss Caps", "Trade Journaling"],
    masteryMetric: "Risk Audit Pass",
    progressPercent: 75,
  },
  {
    step: "04",
    code: "PRO-401",
    title: "Prop-Firm Readiness",
    weeks: "Weeks 10–12",
    focus: "Simulated evaluation rules, consistency metrics & desk review",
    carouselQuote:
      "Graduate ready for funded-account evaluations — complete simulated trailing drawdown stress tests, consistency scorecards, and a live 1-on-1 faculty desk capstone review.",
    highlights: ["Evaluation Rules", "Consistency Metrics", "Drawdown Stress Tests", "Faculty Desk Review"],
    masteryMetric: "Cohort Capstone",
    progressPercent: 100,
  },
] as const;

export const PROGRAM_SUMMARIES: readonly ProgramSummary[] = [
  {
    id: "foundations-101",
    code: "TERM 1 · MKT-101",
    term: "Foundation Certificate",
    level: "Beginner",
    title: "Forex & Global Markets Foundations",
    tagline: "Core market mechanics, chart reading & demo-account discipline.",
    duration: "4 Weeks · 16 Modules",
    format: "Self-Paced + Weekly Live Lab",
    imageUrl: "/images/programs/foundations-chart-study.jpg",
    imageAlt:
      "Student laptop open to a dark market chart with volume bars during a foundations study session",
    audience: "New Learners & University Students",
    allocation: {
      riskManagement: 35,
      marketStructure: 45,
      executionLab: 20,
    },
    outcomes: [
      "Currency pairs & macro sessions",
      "Stop-loss & position sizing math",
      "Structured daily trade journal",
    ],
  },
  {
    id: "applied-risk-201",
    code: "TERM 2 · RSK-201",
    term: "Applied Risk Diploma",
    level: "Intermediate",
    title: "Technical Structure & Risk Engineering",
    tagline: "Repeatable strategy architecture, expectancy modeling & drawdown control.",
    duration: "6 Weeks · 24 Labs",
    format: "Hybrid · Nairobi & Live Online",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imageAlt:
      "Trader calculating risk ratios with a calculator, financial metrics sheet, and ruled trading journal",
    audience: "Developing Traders & Analysts",
    allocation: {
      riskManagement: 45,
      marketStructure: 30,
      executionLab: 25,
    },
    outcomes: [
      "Backtesting & expectancy logs",
      "Volatility-adjusted lot sizing",
      "Peer & instructor desk reviews",
    ],
  },
  {
    id: "prop-firm-401",
    code: "TERM 3 · PRO-401",
    term: "Institutional & Prop Track",
    level: "Advanced",
    title: "Prop-Firm Evaluation & Desk Readiness",
    tagline: "Institutional risk governance built for funded-account evaluations.",
    duration: "8 Weeks · Capstone Audit",
    format: "Cohort Mentorship · Live Reviews",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imageAlt:
      "Multi-screen prop-firm evaluation study desk with tablet candlestick chart, moving averages, and study notes",
    audience: "Prop-Firm Candidates & Partners",
    allocation: {
      riskManagement: 50,
      marketStructure: 20,
      executionLab: 30,
    },
    outcomes: [
      "Max daily & trailing drawdown drills",
      "Audit-ready 60-day journal metrics",
      "Simulated evaluation stress tests",
    ],
  },
] as const;

export const EVENT_SUMMARIES: readonly EventSummary[] = [
  {
    id: "nairobi-risk-summit",
    day: "16",
    month: "MAY",
    weekday: "SAT",
    timeEat: "09:30 – 13:30 EAT",
    title: "Nairobi Institutional Risk & Market Structure Workshop",
    location: "Westlands Campus, Nairobi",
    format: "Nairobi Campus",
    category: "In-Person Lab",
    seatsTaken: 46,
    seatsTotal: 60,
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imageAlt:
      "Attendees in a Nairobi seminar hall following a live financial markets presentation with laptops",
    audienceTag: "Students & Prop Candidates",
  },
  {
    id: "prop-firm-roundtable",
    day: "21",
    month: "MAY",
    weekday: "THU",
    timeEat: "19:00 – 20:30 EAT",
    title: "Prop-Firm Evaluation Rules & Drawdown Math Briefing",
    location: "Live Interactive Broadcast",
    format: "Live Online",
    category: "Partner Webinar",
    seatsTaken: 142,
    seatsTotal: 200,
    imageUrl: "/images/events/speaker-qa-mic.jpg",
    imageAlt:
      "Keynote educator speaking with microphone during a live financial markets Q&A briefing",
    audienceTag: "Prop Firms & Traders",
  },
  {
    id: "investor-demo-day",
    day: "06",
    month: "JUN",
    weekday: "SAT",
    timeEat: "14:00 – 17:00 EAT",
    title: "Cohort Journal Audit & Institutional Partner Open Day",
    location: "Nairobi Hub + Livestream",
    format: "Hybrid Summit",
    category: "Academic Open Day",
    seatsTaken: 58,
    seatsTotal: 80,
    imageUrl: "/images/events/networking-mixer.jpg",
    imageAlt:
      "Finance educators and prospective institutional partners discussing academy outcomes at a Nairobi hub",
    audienceTag: "Investors & Clients",
  },
] as const;

export const STAKEHOLDER_CARDS: readonly StakeholderCard[] = [
  {
    id: "prop-firms",
    badge: "For Proprietary Trading Firms",
    title: "Drawdown-Disciplined Talent Pipeline",
    headlineMetric: "≤ 2.0%",
    metricLabel: "Target simulated daily risk cap taught across all cohorts",
    points: [
      "Curriculum aligned with trailing & daily drawdown rules",
      "Standardized 60-day digital trade journals for review",
      "Zero signal-copying — strictly independent decision training",
    ],
  },
  {
    id: "investors",
    badge: "For Investors & EdTech Partners",
    title: "Scalable East Africa Financial Academy",
    headlineMetric: "Hybrid",
    metricLabel: "Nairobi campus anchor + low-overhead digital cohort delivery",
    points: [
      "High-retention 4-term academic progression model",
      "Compliance-first education posture (Kenya Data Protection aligned)",
      "Clear institutional positioning in a rapidly growing market",
    ],
  },
  {
    id: "clients",
    badge: "For Individual & Corporate Clients",
    title: "Transparent, School-Grade Clarity",
    headlineMetric: "100%",
    metricLabel: "Strictly educational curriculum with transparent risk disclosure",
    points: [
      "Defined syllabi, graded rubrics & mentor desk audits",
      "Live Nairobi seminars paired with structured online modules",
      "Free account entry to inspect schedules before committing",
    ],
  },
] as const;

export const CAMPUS_GALLERY = [
  {
    imageUrl: "/images/programs/cohort-classroom.jpg",
    alt: "Cohort seminar room with students seated around a conference table with laptops during a financial markets class",
    label: "Cohort Seminar Rooms",
    tag: "Classroom Labs",
  },
  {
    imageUrl: "/images/programs/one-on-one-debrief.jpg",
    alt: "One-on-one trading mentor and student reviewing performance across a bright sunlit desk",
    label: "1-on-1 Risk Desk Audits",
    tag: "Faculty Mentorship",
  },
  {
    imageUrl: "/images/programs/risk-management-journal.jpg",
    alt: "Student calculating position sizing and risk metrics using a calculator and structured journal",
    label: "Graded Risk Journals",
    tag: "Position Math",
  },
  {
    imageUrl: "/images/events/live-chart-desk.jpg",
    alt: "Dark multi-panel candlestick trading monitor displaying structured technical market setups",
    label: "Live Market Chart Labs",
    tag: "Technical Desk",
  },
] as const;

/** Illustrative academic progression benchmark data for visual charts */
export const CURRICULUM_ALLOCATION_CHART = [
  { label: "Risk & Capital Preservation", percent: 40, color: "#0EA5E9" },
  { label: "Market Structure & Macro", percent: 30, color: "#2563EB" },
  { label: "Live Chart Execution Labs", percent: 20, color: "#38BDF8" },
  { label: "Journaling, Ethics & Audits", percent: 10, color: "#FBBF24" },
] as const;

export interface CohortReadinessBenchmark {
  term: string;
  code: string;
  title: string;
  weeks: string;
  /** Adherence to ≤ 2% simulated daily drawdown cap (%) */
  riskCompliance: number;
  /** Structured 60-day trade journal audit consistency (%) */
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
    title: "Market Foundations",
    weeks: "Wks 1–3",
    discipline: 52,
    riskCompliance: 64,
    journalScore: 58,
    drawdownCap: "≤ 2.5%",
    milestone: "Demo execution setup & 1% per-trade sizing baseline",
  },
  {
    term: "Term 2",
    code: "STR-201",
    title: "Structure & Macro Lab",
    weeks: "Wks 4–6",
    discipline: 68,
    riskCompliance: 76,
    journalScore: 72,
    drawdownCap: "≤ 2.0%",
    milestone: "Multi-timeframe playbook & weekly journal audits",
  },
  {
    term: "Term 3",
    code: "RSK-301",
    title: "Risk & Drawdown Control",
    weeks: "Wks 7–9",
    discipline: 81,
    riskCompliance: 87,
    journalScore: 84,
    drawdownCap: "≤ 2.0%",
    milestone: "Hard daily loss-cap drills & expectancy log review",
  },
  {
    term: "Term 4",
    code: "PRO-401",
    title: "Prop-Firm Readiness",
    weeks: "Wks 10–12",
    discipline: 91,
    riskCompliance: 94,
    journalScore: 93,
    drawdownCap: "≤ 1.5%",
    milestone: "60-day consistency audit & trailing drawdown capstone",
  },
] as const;
