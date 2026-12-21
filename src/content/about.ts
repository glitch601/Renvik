import type { TickerItem } from "@/components/portfolio/trading-symbol-ticker";
import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
  SEO_KEYWORDS,
} from "@/lib/brand";

export interface ImpactCarouselSlide {
  id: string;
  badge: string;
  metricValue: string;
  metricUnit: string;
  headline: string;
  subcopy: string;
  highlights: readonly string[];
  accent: string;
}

export interface OfficialPartnerAmbassador {
  id: string;
  name: string;
  monogram: string;
  roleTitle: string;
  partnershipStatus: string;
  headline: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  benefitsForMentees: readonly string[];
  tags: readonly string[];
  accent: string;
}

export interface StudentTestimonial {
  id: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  regionTag: "Africa" | "Global";
  achievementBadge: string;
  milestoneMetric: string;
  partnerTag: "FundedNext" | "Deriv" | "Multi-Asset Desk";
  programCompleted: string;
  articleHeadline: string;
  readTime: string;
  publishedDate: string;
  quote: string;
  storyParagraphs: readonly string[];
  verificationNote: string;
  imageUrl: string;
  imageAlt: string;
  accent: string;
}

export interface AboutMetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface AboutMilestoneCard {
  id: string;
  category: string;
  title: string;
  description: string;
  meta: string;
}

export const ABOUT_SEO_KEYWORDS: string[] = [
  ...SEO_KEYWORDS,
  `${BRAND_NAME} about us`,
  `${BRAND_NAME} student testimonials and reviews`,
  "100000 clients mentored across Africa forex academy",
  "100000 traders mentored globally trading school",
  "FundedNext official partner and brand ambassador",
  "Deriv official partner and brand ambassador",
  "funded trader mentorship success stories Africa and global",
  "prop firm evaluation pass testimonials FundedNext",
  "Deriv trading education partner and mentorship",
  `${LEGACY_BRAND_NAME} to ${BRAND_NAME} heritage`,
  "verified funded trader remarks and reviews",
  "best forex and prop firm trading mentorship globally",
];

export const ABOUT_TICKER_SYMBOLS: readonly TickerItem[] = [
  { symbol: "FUNDEDNEXT", tag: "OFFICIAL PARTNER & BRAND AMBASSADOR", tone: "amber" },
  { symbol: "DERIV", tag: "OFFICIAL PARTNER & BRAND AMBASSADOR", tone: "emerald" },
  { symbol: "100,000+", tag: "AFRICAN MENTEES BENEFITED", tone: "emerald" },
  { symbol: "100,000+", tag: "GLOBAL MENTEES BENEFITED", tone: "accent" },
  { symbol: "200,000+", tag: "COMBINED TRADERS MENTORED", tone: "amber" },
  { symbol: "68+ EVENTS", tag: "SUMMITS, WORKSHOPS & LIVE LABS", tone: "accent" },
  { symbol: "38+ COUNTRIES", tag: "PROGRAMS & FUNDED COHORTS", tone: "emerald" },
];

export const ABOUT_TICKER_KEYWORDS: readonly string[] = [
  "OFFICIAL PARTNER & BRAND AMBASSADOR FOR FUNDEDNEXT & DERIV",
  "100,000+ MENTEES ACROSS AFRICA BENEFITED FROM OUR PROGRAMS & EVENTS",
  "OVER 100,000+ TRADERS GLOBALLY TRAINED & SUPPORTED",
  "200,000+ COMBINED TRADERS IMPACTED SINCE 2021",
  "68+ VERIFIED HYBRID SUMMITS, CLINICS & LIVE MENTORSHIP EVENTS",
  "FUNDEDNEXT EVALUATION READINESS & DERIV MULTI-ASSET LITERACY",
  "AI-AUDITED TRADE JOURNALS & ≤ 1.5% DRAWDOWN GOVERNANCE",
  `EST. ${FOUNDING_YEAR} AS ${LEGACY_BRAND_NAME.toUpperCase()} · REBRANDED ${REBRAND_YEAR}`,
];

export const ABOUT_HERO_PHRASES: readonly string[] = [
  "100,000+ clients mentored across Africa & over 100,000+ traders guided globally.",
  "Official Partner & Brand Ambassador for FundedNext and Deriv worldwide.",
  "Verified student & mentee milestones built on ≤ 1.5% drawdown discipline.",
  `Founded ${FOUNDING_YEAR} as ${LEGACY_BRAND_NAME} — scaled globally as ${BRAND_NAME}.`,
];

export const ABOUT_IMPACT_CAROUSEL_SLIDES: readonly ImpactCarouselSlide[] = [
  {
    id: "africa-mentorship-scale",
    badge: "Continental Reach · Est. 2021",
    metricValue: "100,000+",
    metricUnit: "Clients Mentored Across Africa",
    headline:
      "Over 100,000+ Traders & Mentees Guided Across Africa Since 2021",
    subcopy:
      "Rooted in our founding heritage as the African School of Forex, our structured risk labs, live convention halls, and multi-asset bootcamps have mentored more than 100,000+ clients across Kenya, Nigeria, South Africa, Ghana, Uganda, Tanzania, and North Africa.",
    highlights: [
      "100,000+ African Mentees",
      "Nairobi · Lagos · Johannesburg · Accra",
      "Live Hybrid Summits & Desk Audits",
      "Zero-Signal Risk Discipline",
    ],
    accent: "#34D399",
  },
  {
    id: "global-traders-mentored",
    badge: "International Scale · 38+ Countries",
    metricValue: "100,000+",
    metricUnit: "Traders Mentored Globally",
    headline:
      "Over 100,000+ International Traders Trained Across Global Market Hubs",
    subcopy:
      "Following our global expansion and rebrand into The Trader's Guild, our UTC, GMT, and EST execution cohorts have mentored over 100,000+ international traders across the United Kingdom, UAE, United States, Europe, and Asia-Pacific.",
    highlights: [
      "100,000+ Global Traders",
      "London · Dubai · New York · Singapore",
      "Multi-Timezone UTC / GMT / EST Cohorts",
      "MT5 · cTrader · TradingView",
    ],
    accent: "#38BDF8",
  },
  {
    id: "official-partner-ambassador",
    badge: "Verified Institutional Alliances",
    metricValue: "Official",
    metricUnit: "FundedNext & Deriv Brand Ambassador",
    headline:
      "Official Partner & Brand Ambassador for FundedNext and Deriv",
    subcopy:
      "We serve as an Official Partner and Brand Ambassador for both FundedNext and Deriv — equipping students and mentees with rule-aligned prop-firm evaluation prep, scaling pathways, and multi-asset FX, Gold, Indices, and Deriv market literacy.",
    highlights: [
      "FundedNext Official Partner",
      "Deriv Official Partner",
      "Verified Brand Ambassador",
      "Prop-Evaluation Rule Alignment",
    ],
    accent: "#FBBF24",
  },
  {
    id: "combined-mentorship-impact",
    badge: "5-Year Audited Track Record",
    metricValue: "200,000+",
    metricUnit: "Combined Africa & Global Traders Impacted",
    headline:
      "200,000+ Combined Traders Mentored Across Africa & Worldwide",
    subcopy:
      "Uniting our 100,000+ African mentorship footprint with over 100,000+ global traders trained, The Trader's Guild delivers institutional order-flow education, AI-assisted journal diagnostics, and verifiable funded-trader readiness.",
    highlights: [
      "200,000+ Combined Footprint",
      "60-Day Audited Trade Ledgers",
      "Monte Carlo Drawdown Governance",
      "Strictly Educational — Zero Signals",
    ],
    accent: "#60A5FA",
  },
];

export const OFFICIAL_PARTNER_AMBASSADORS: readonly OfficialPartnerAmbassador[] = [
  {
    id: "fundednext",
    name: "FundedNext",
    monogram: "FN",
    roleTitle: "Official Partner & Brand Ambassador",
    partnershipStatus: "Verified Prop-Firm Partner",
    headline:
      "FundedNext: Preparing Disciplined Mentees for Funded Evaluation Standards",
    summary:
      "As an Official Partner and Brand Ambassador for FundedNext, The Trader's Guild aligns its PRO-401 prop-firm readiness curriculum with real evaluation mechanics — helping disciplined mentees navigate Express, Evaluation, and Stellar drawdown rules, scale capital responsibly, and protect payout consistency.",
    imageUrl: "/images/events/networking-mixer.jpg",
    imageAlt:
      "Prop-firm partners and The Trader's Guild faculty collaborating over audited 60-day performance ledgers for FundedNext readiness",
    imageCaption: "FundedNext Prop-Desk Readiness & Partner Networking",
    benefitsForMentees: [
      "Evaluation rulebook clinics tailored to FundedNext daily and maximum drawdown caps",
      "60-day AI-audited journal preparation before attempting live funded challenges",
      "Merit-based cohort mentorship pathways & official partner community workshops",
    ],
    tags: [
      "Official Partner",
      "Brand Ambassador",
      "Prop-Firm Evaluations",
      "Funded Scaling",
    ],
    accent: "#8B5CF6",
  },
  {
    id: "deriv",
    name: "Deriv",
    monogram: "DV",
    roleTitle: "Official Partner & Brand Ambassador",
    partnershipStatus: "Verified Global Broker Partner",
    headline:
      "Deriv: Advancing Multi-Asset Market Literacy & Execution Workshops Globally",
    summary:
      "As an Official Partner and Brand Ambassador for Deriv, The Trader's Guild delivers structured multi-asset market literacy, volatility-adjusted position sizing, and disciplined execution workshops across global Forex, Commodities, and Deriv trading platforms (Deriv MT5 & cTrader).",
    imageUrl: "/images/events/growing-community.jpg",
    imageAlt:
      "Global trading community and Deriv partner workshop delegates gathering at a The Trader's Guild hybrid summit",
    imageCaption: "Deriv Multi-Asset Community Summits & Execution Labs",
    benefitsForMentees: [
      "Structured multi-asset execution workshops using Deriv MT5 and cTrader workflows",
      "ATR volatility sizing & strict stop-loss governance for high-beta market sessions",
      "Global community webinars, hybrid education summits & verified partner initiatives",
    ],
    tags: [
      "Official Partner",
      "Brand Ambassador",
      "Deriv MT5 & cTrader",
      "Multi-Asset Risk",
    ],
    accent: "#F43F5E",
  },
];

export const ECOSYSTEM_PLATFORMS = [
  { name: "FundedNext", role: "Official Partner & Brand Ambassador" },
  { name: "Deriv", role: "Official Partner & Brand Ambassador" },
  { name: "MetaTrader 5", role: "Execution Telemetry" },
  { name: "cTrader", role: "Institutional Order Flow" },
  { name: "TradingView", role: "Charting & Bar-Replay" },
] as const;

export const STUDENT_TESTIMONIALS: readonly StudentTestimonial[] = [
  {
    id: "mentee-brian-nairobi",
    name: "Brian K.",
    initials: "BK",
    role: "Funded Prop Trader & Quantitative Analyst",
    location: "Nairobi | Kenya",
    regionTag: "Africa",
    achievementBadge: "FundedNext $100K Funded",
    milestoneMetric: "4 Payouts · 1:3.1 Avg R",
    partnerTag: "FundedNext",
    programCompleted: "PRO-401 Prop-Firm Incubation",
    articleHeadline:
      "How a 1.5% Daily Drawdown Lock Took Brian From Three Failed Challenges to Four FundedNext Payouts",
    readTime: "4 min read",
    publishedDate: "Nov 2026",
    quote:
      "Before joining The Trader's Guild, I blew three evaluations by over-leveraging after a single red day. The 1.5% daily drawdown lock and AI journal audit forced me to respect position sizing math. I passed my FundedNext $100K evaluation in five weeks and have stayed profitable across four consecutive payout cycles.",
    storyParagraphs: [
      "Like many ambitious retail traders in Nairobi, Brian entered the markets believing faster entries and bigger lot sizes would accelerate his path to funding. Instead, three consecutive prop-firm evaluation breaches left him questioning whether he could ever stay consistent under live drawdown rules.",
      "Inside the PRO-401 incubation cohort at The Trader's Guild, mentors stripped away every extra indicator and built a single rulebook around session liquidity and a hard 1.5% daily loss cap. Every evening, his trade logs were reviewed for revenge sizing, moved stops, and emotional re-entries.",
      "Five weeks after completing his 60-day audited ledger, Brian passed his FundedNext $100K evaluation with zero rule violations. He has since collected four consecutive payouts while keeping his average risk-to-reward at 1:3.1.",
    ],
    verificationNote: "Audited 60-day MT5 trade ledger & risk compliance review",
    imageUrl: "/images/programs/one-on-one-debrief.jpg",
    imageAlt:
      "Mentee Brian K. in a one-on-one risk faculty ledger review session at The Trader's Guild",
    accent: "#3ECF8E",
  },
  {
    id: "mentee-amara-lagos",
    name: "Amara O.",
    initials: "AO",
    role: "Multi-Asset FX & Gold Specialist",
    location: "Lagos | Nigeria",
    regionTag: "Africa",
    achievementBadge: "Deriv Partner Desk Mentee",
    milestoneMetric: "94% Risk Rule Adherence",
    partnerTag: "Deriv",
    programCompleted: "RSK-301 Quant Risk & AI Diagnostics",
    articleHeadline:
      "Leaving Signal Groups Behind: Amara's Transition to Disciplined Deriv MT5 Execution",
    readTime: "3 min read",
    publishedDate: "Oct 2026",
    quote:
      "The shift from chasing Telegram signals to actually reading interbank liquidity and volatility-adjusted sizing changed my entire career. Through The Trader's Guild's Deriv MT5 workshops, I built a repeatable London–New York XAU/USD routine and haven't breached a weekly loss cap in eight months.",
    storyParagraphs: [
      "For nearly two years, Amara bounced between paid signal channels that promised daily wins without explaining stop placement or market structure. Whenever volatility spiked on Gold, one unhedged signal wiped out weeks of cautious gains.",
      "Joining The Trader's Guild's RSK-301 workshops gave her a structured framework built around Deriv MT5 workflows, ATR-based position sizing, and pre-market invalidation planning. She stopped outsourcing decisions and started journaling every setup before clicking buy or sell.",
      "Eight months later, Amara runs a calm London–New York XAU/USD execution routine with a 94% risk-rule adherence score and has not breached a weekly drawdown cap since graduating.",
    ],
    verificationNote: "Deriv MT5 session execution journal & Monte Carlo review",
    imageUrl: "/images/events/session-workshop.jpg",
    imageAlt:
      "Amara O. participating in an interactive multi-asset market structure workshop",
    accent: "#38BDF8",
  },
  {
    id: "mentee-daniel-london",
    name: "Daniel M.",
    initials: "DM",
    role: "Software Engineer & Funded Swing Trader",
    location: "London | United Kingdom",
    regionTag: "Global",
    achievementBadge: "FundedNext $200K Scaled",
    milestoneMetric: "+18.4% Q3 Audited Gain",
    partnerTag: "FundedNext",
    programCompleted: "4-Term Global Cohort Graduate",
    articleHeadline:
      "Trading Around a 9-to-5 in London: How Daniel Scaled to a $200K FundedNext Account",
    readTime: "4 min read",
    publishedDate: "Sep 2026",
    quote:
      "Working full-time in London made it impossible to scalp all day. The Trader's Guild taught me how to isolate clean higher-timeframe order blocks around the London-NY overlap and log every trade in the AI ledger. That structure took me from inconsistent demo runs to managing a $200K FundedNext account.",
    storyParagraphs: [
      "Balancing software engineering sprints with active intraday scalping quickly burned Daniel out. Missed alerts, rushed mobile entries, and late-night chart checking eroded both his focus at work and his demo consistency.",
      "Through our multi-timezone UTC global cohort, he built a low-frequency higher-timeframe swing playbook focused strictly on the London–New York overlap. With pre-defined alerts and automated risk calculation, his entire trading window shrank to under 60 focused minutes per day.",
      "The discipline paid off: Daniel closed Q3 with an audited +18.4% gain, met every FundedNext consistency requirement, and scaled smoothly into managing a $200K funded allocation.",
    ],
    verificationNote: "London session multi-timeframe backtest & FundedNext certificate",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imageAlt:
      "Multi-monitor institutional prop-firm workstation representing Daniel M.'s funded desk workflow",
    accent: "#FCD34D",
  },
  {
    id: "mentee-lerato-johannesburg",
    name: "Lerato N.",
    initials: "LN",
    role: "Indices & FX Prop-Firm Graduate",
    location: "Johannesburg | South Africa",
    regionTag: "Africa",
    achievementBadge: "FundedNext $50K → $100K",
    milestoneMetric: "0 Daily Drawdown Breaches",
    partnerTag: "FundedNext",
    programCompleted: "STR-201 & PRO-401 Honors",
    articleHeadline:
      "From the African School of Forex Era to $100K Funded: Eliminating Friday Revenge Trades",
    readTime: "3 min read",
    publishedDate: "Aug 2026",
    quote:
      "I started back when the academy was African School of Forex and stayed through the rebrand to The Trader's Guild. The biggest breakthrough for me was the behavioral leak report — seeing how Friday afternoon revenge trades erased my Monday-to-Thursday edge saved my FundedNext account.",
    storyParagraphs: [
      "Lerato first walked into a regional seminar under our legacy African School of Forex banner, already familiar with basic chart patterns but frustrated by erratic weekly results.",
      "When our faculty ran a 60-day behavioral audit on her journal, the pattern jumped off the page: Monday through Thursday were consistently green, while impulsive Friday afternoon trades accounted for nearly 80% of her monthly losses.",
      "By setting a hard Friday session cutoff and sticking to STR-201 confirmation checklists, Lerato logged zero daily drawdown breaches and doubled her FundedNext allocation from $50K to $100K.",
    ],
    verificationNote: "Alumni cohort 2023–2026 verified drawdown compliance track",
    imageUrl: "/images/programs/cohort-classroom.jpg",
    imageAlt:
      "Lerato N. collaborating during a live cohort evaluation readiness session",
    accent: "#3ECF8E",
  },
  {
    id: "mentee-tariq-dubai",
    name: "Tariq A.",
    initials: "TA",
    role: "Full-Time Macro & Commodities Trader",
    location: "Dubai | UAE",
    regionTag: "Global",
    achievementBadge: "cTrader & Deriv Execution Cert",
    milestoneMetric: "100+ Backtested Drills",
    partnerTag: "Deriv",
    programCompleted: "MKT-101 to PRO-401 Track",
    articleHeadline:
      "Why Treating Trading Like an Institutional Desk Helped Tariq Master Gold & NAS100 Volatility",
    readTime: "4 min read",
    publishedDate: "Jul 2026",
    quote:
      "Most trading communities sell lifestyle noise; The Trader's Guild operates like a serious institutional desk. Their partnership workshops with Deriv and strict focus on invalidation math helped me eliminate impulse entries on Gold and NAS100 and turn consistency into my primary metric.",
    storyParagraphs: [
      "Trading high-beta instruments like XAU/USD and NAS100 without strict invalidation criteria can punish hesitation and greed within minutes. In Dubai, Tariq wanted mentorship grounded in data rather than social-media highlight reels.",
      "Completing over 100 bar-replay backtest drills inside our Deriv and cTrader execution workshops taught him to quantify average drawdowns before risking real capital.",
      "Today, Tariq grades every week strictly on rule execution rather than dollar outcome — giving him the composure to navigate major macro releases without chasing candles.",
    ],
    verificationNote: "Global UTC cohort graduate & 100-trade bar-replay certification",
    imageUrl: "/images/events/live-chart-desk.jpg",
    imageAlt:
      "Dark institutional candlestick workstation displaying Gold and NAS100 liquidity setups",
    accent: "#38BDF8",
  },
  {
    id: "mentee-kwame-accra",
    name: "Kwame B.",
    initials: "KB",
    role: "Quantitative Risk Mentee & Community Lead",
    location: "Accra | Ghana",
    regionTag: "Africa",
    achievementBadge: "Funded & Mentorship Alumni",
    milestoneMetric: "60-Day Green Ledger",
    partnerTag: "Multi-Asset Desk",
    programCompleted: "PRO-401 Capstone Distinction",
    articleHeadline:
      "How Reviewing Red Days Line-by-Line Compressed Three Years of Learning Into One Quarter",
    readTime: "3 min read",
    publishedDate: "Jun 2026",
    quote:
      "Having mentors review my red days line-by-line during open-mic risk clinics compressed three years of trial-and-error into one structured quarter. Today I trade calmly with 0.5% risk per setup and help incoming mentees master the same journal discipline.",
    storyParagraphs: [
      "Kwame spent three years studying free videos alone in Accra, yet still repeated the same timing and sizing mistakes whenever a trade moved against him.",
      "During The Trader's Guild's open-mic risk clinics, hearing faculty openly dissect losing trades instead of hiding them shifted his mindset. He rebuilt his routine around a calm 0.5% risk-per-trade model and documented every red day with complete honesty.",
      "After graduating PRO-401 with a 60-day green ledger, Kwame now leads peer journal reviews to help new cohorts stay accountable from week one.",
    ],
    verificationNote: "60-day audited R-multiple scorecard & faculty endorsement",
    imageUrl: "/images/programs/mentorship-roundtable.jpg",
    imageAlt:
      "Kwame B. reviewing structured execution logs at a mentorship roundtable",
    accent: "#FCD34D",
  },
];

export const ABOUT_METRICS: readonly AboutMetricItem[] = [
  {
    value: "100,000+",
    label: "Clients Mentored Across Africa",
    detail: "Trained via hybrid summits, classrooms & online cohorts since 2021",
  },
  {
    value: "100,000+",
    label: "Traders Mentored Globally",
    detail: "International cohorts across UK, MENA, North America & APAC",
  },
  {
    value: "4.9 / 5.0",
    label: "Mentee Audit Satisfaction",
    detail: "Measured across verified 60-day AI journal & risk-lab graduates",
  },
  {
    value: "Official",
    label: "FundedNext & Deriv Ambassador",
    detail: "Verified Official Partner & Brand Ambassador for global trader growth",
  },
];

export const ABOUT_MILESTONES_GRID: readonly AboutMilestoneCard[] = [
  {
    id: "ms-fundednext",
    category: "OFFICIAL PARTNER & AMBASSADOR",
    title: "FundedNext Prop-Firm Evaluation & Funded Readiness Alliance",
    description:
      "Official Partner and Brand Ambassador equipping traders with rulebook mastery, ≤ 1.5% daily drawdown compliance, and structured evaluation preparation.",
    meta: "Prop-Firm Readiness · Verified Partner",
  },
  {
    id: "ms-deriv",
    category: "OFFICIAL PARTNER & AMBASSADOR",
    title: "Deriv Multi-Asset Education & Execution Literacy",
    description:
      "Official Partner and Brand Ambassador advancing disciplined Deriv MT5 & cTrader execution, volatility sizing, and global community webinars.",
    meta: "Global Broker Partner · Multi-Asset",
  },
  {
    id: "ms-africa",
    category: "CONTINENTAL FOOTPRINT",
    title: "100,000+ Clients Mentored Across Africa Since 2021",
    description:
      "From packed convention halls in Nairobi, Lagos, Johannesburg, and Accra to digital cohorts reaching every corner of the continent.",
    meta: "100,000+ African Traders Mentored",
  },
  {
    id: "ms-global",
    category: "INTERNATIONAL EXPANSION",
    title: "Over 100,000+ Traders Mentored Across Global Markets",
    description:
      "Multi-timezone UTC, GMT, and EST broadcasts uniting retail and aspiring funded traders across 38+ countries worldwide.",
    meta: "100,000+ Global Traders Guided",
  },
  {
    id: "ms-rebrand",
    category: "2025 GLOBAL REBRAND",
    title: `Evolved From ${LEGACY_BRAND_NAME} to ${BRAND_NAME}™`,
    description:
      `Founded in ${FOUNDING_YEAR} and globally rebranded in October 2025 to scale institutional risk engineering and AI trade telemetry worldwide.`,
    meta: `Est. ${FOUNDING_YEAR} · Rebranded ${REBRAND_YEAR}`,
  },
  {
    id: "ms-telemetry",
    category: "AI & QUANT ENGINE",
    title: "AI-Assisted Trade Journals & Monte Carlo Drawdown Governance",
    description:
      "Every mentee trains on transparent R-multiple ledgers, automated leak detection, and strict education-only ethics with zero paid signals.",
    meta: "60-Day Audited Ledger Standard",
  },
];
