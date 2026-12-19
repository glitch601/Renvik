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
  { symbol: "EUR/USD", tag: "FOUNDATION PAIR", tone: "accent" },
  { symbol: "GBP/USD", tag: "LONDON STRUCTURE", tone: "emerald" },
  { symbol: "XAU/USD", tag: "GOLD RISK LAB", tone: "amber" },
  { symbol: "NAS100", tag: "NY INDEX LAB", tone: "accent" },
  { symbol: "US30", tag: "MOMENTUM SIZING", tone: "amber" },
  { symbol: "USD/JPY", tag: "MACRO COHORT", tone: "emerald" },
  { symbol: "AUD/USD", tag: "CLEAN SWING STUDY", tone: "accent" },
  { symbol: "USD/KES", tag: "REGIONAL FX CONTEXT", tone: "amber" },
];

export const PROGRAMS_TICKER_KEYWORDS: readonly string[] = [
  "4–12 WEEK GUIDED COHORTS",
  "DEMO EXECUTION BEFORE LIVE CAPITAL",
  "ATR & PERCENTAGE POSITION SIZING",
  "BACKTESTING 100+ HISTORICAL SETUPS",
  "WEEKLY LIVE Q&A CHART CLINICS",
  "MAX DRAWDOWN & CONSISTENCY RULES",
  "TRADE JOURNAL SCORECARDS",
  "NAIROBI HYBRID & NATIONWIDE ONLINE",
  "ZERO SIGNALS — SKILL OWNERSHIP",
];

export const PROGRAMS_HERO_PHRASES: readonly string[] = [
  "From First Candlestick to Prop-Firm-Grade Risk Discipline — Step by Step.",
  "Structured Cohorts • Weekly Chart Q&A • Accountability Pods Across Kenya.",
  "EUR/USD • GBP/USD • XAU/USD • NAS100 — Learned Calmly Through Backtested Rules.",
  "Multi-Week Cohort Immersion Where Trading Prop Firms Sponsor & Discover Disciplined Talent.",
];

export const PROGRAMS_MEDIA_SLIDES: readonly PortfolioMediaSlide[] = [
  {
    id: "pg-slide-cohort",
    phase: "01 • Guided Cohort Lab",
    title: "Small-Group Kenyan Cohorts Studying Real Charts Side by Side",
    location: "Nairobi Hybrid Classroom",
    attendance: "35–50 Learners Per Cohort",
    imageUrl: "/images/programs/cohort-classroom.jpg",
    imagePosition: "object-center",
    alt: "Young Black professionals smiling and collaborating with open laptops around a bright conference table",
    description:
      "Forget random 2 AM YouTube rabbit holes. Every cohort follows a clear week-by-week syllabus — mapping price structure, testing one strategy on demo, and reviewing real chart screenshots together.",
    encouragement:
      "The Trade Experience: Consistency is not a mystery talent reserved for Wall Street. When you study one structured playbook alongside disciplined Kenyan peers, clarity replaces overwhelm week after week.",
    symbols: ["EUR/USD", "GBP/USD", "COHORT SYLLABUS", "DEMO MASTERY"],
  },
  {
    id: "pg-slide-charts",
    phase: "02 • Price Action Mastery",
    title: "Clean Candlestick Structure, Liquidity & Higher-Timeframe Bias",
    location: "Live Screen & Replay Labs",
    attendance: "100+ Backtested Chart Drills",
    imageUrl: "/images/programs/price-action-lab.jpg",
    imagePosition: "object-center",
    alt: "Crisp dark trading monitor showing green and red candlestick breakout chart with volume bars",
    description:
      "Learners strip away cluttered indicators and learn to read pure market structure, breakout retests, supply-demand imbalances, and volume expansion across London and New York sessions.",
    encouragement:
      "The Trade Experience: Once you learn to wait patiently for price to come to your pre-marked zone, you stop chasing green candles — and trading begins to feel calm, deliberate, and professional.",
    symbols: ["XAU/USD", "NAS100", "BOS / CHoCH", "VOLUME FLOW"],
  },
  {
    id: "pg-slide-risk",
    phase: "03 • Risk & Journaling",
    title: "Every Trade Starts With Calculator Math & a Written Plan",
    location: "Risk Desk Curriculum",
    attendance: "Weekly Journal Audits",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imagePosition: "object-center",
    alt: "Hands using a calculator over financial ratio sheets and a handwritten spiral notebook on a wooden desk",
    description:
      "Before pressing buy or sell on a demo terminal, students compute exact pip risk, lot size, 1:2 to 1:3 R-multiple targets, and maximum daily loss caps inside standardized trading journals.",
    encouragement:
      "The Trade Experience: Respecting a 0.5% or 1% risk limit is the ultimate badge of maturity. It lets you stay smiling and clear-headed even during a losing streak, knowing your edge plays out over 50 trades.",
    symbols: ["1% RISK CAP", "R-MULTIPLE", "LOT CALCULATOR", "JOURNAL AUDIT"],
  },
  {
    id: "pg-slide-roundtable",
    phase: "04 • After-Class Q&A",
    title: "Live Mentor Roundtables & Unfiltered Chart Question Clinics",
    location: "Weekly Cohort Q&A Floor",
    attendance: "Direct Mentor Feedback",
    imageUrl: "/images/programs/mentorship-roundtable.jpg",
    imagePosition: "object-top",
    alt: "Mentor seated with laptop leading an engaged roundtable discussion with learners holding notebooks",
    description:
      "Every module concludes with an interactive Q&A roundtable where students share winning and losing demo executions, ask candid questions about timing and emotions, and receive tailored adjustments.",
    encouragement:
      "The Trade Experience: You grow fastest when a mentor and peer group review your exact entries honestly. Lean into feedback — every correction today protects your future funded capital.",
    symbols: ["LIVE Q&A", "CHART REVIEW", "PSYCHOLOGY", "PEER COACHING"],
  },
  {
    id: "pg-slide-prop",
    phase: "05 • Prop-Firm Readiness",
    title: "Simulated Evaluation Audits & 1-on-1 Graduation Debriefs",
    location: "Nairobi & Online Evaluation Track",
    attendance: "Prop-Firm Rule Certification",
    imageUrl: "/images/programs/one-on-one-debrief.jpg",
    imagePosition: "object-top",
    alt: "Two professionals in a sunlit office holding a focused one-on-one coaching debrief across a table",
    description:
      "Senior cohorts complete a 30-day simulated evaluation under institutional daily drawdown and consistency rules — culminating in a 1-on-1 performance debrief and alumni community induction.",
    encouragement:
      "The Trade Experience: Walking into a proprietary firm challenge with 30 days of audited rule compliance behind you removes fear. You already know you can obey the rules when it counts.",
    symbols: ["DAILY DD 4%", "MAX DD 8%", "CONSISTENCY", "PROP READY"],
  },
];

export const PROGRAMS_CAROUSEL_QUOTES: readonly RotatingTextSlide[] = [
  {
    badge: "STRUCTURED GROWTH",
    headline: "You don't rise to the level of your profit targets — you fall to the level of your daily routine.",
    subcopy:
      "Our multi-week Kenyan cohorts replace chaotic guessing with repeatable pre-market checklists, weekend backtesting labs, and honest post-session Q&A reviews.",
    symbols: ["DAILY ROUTINE", "BACKTESTING", "EUR/USD", "CONSISTENCY"],
  },
  {
    badge: "RISK LITERACY FIRST",
    headline: "A small account traded with institutional discipline beats a big account traded with emotion.",
    subcopy:
      "Every learner graduates knowing how to size lots precisely, respect daily loss locks, and protect psychological composure across high-volatility XAU/USD and US30 sessions.",
    symbols: ["XAU/USD", "US30", "0.5%–1% RISK", "DRAWDOWN LOCK"],
  },
  {
    badge: "FOR PROP-FIRM SPONSORS",
    headline: "Sponsoring a 6-week cohort builds 100x deeper trader loyalty than a fleeting social media ad.",
    subcopy:
      "Partner prop firms embed directly into Kenya's most structured learning pipeline — sponsoring evaluation scholarships, leading risk-rule clinics, and onboarding rule-trained graduates.",
    symbols: ["COHORT SPONSORSHIP", "SCHOLARSHIP VOUCHERS", "KENYA PIPELINE", "HIGH RETENTION"],
  },
];

export const PROGRAM_FOUR_RITUALS = [
  {
    step: "01",
    label: "Live Cohort Classes",
    title: "Hands-On Market Study in Focused Kenyan Groups",
    imageUrl: "/images/programs/cohort-classroom.jpg",
    imagePosition: "object-center",
    alt: "Young Black cohort members smiling and learning together with laptops at a conference table",
    keywords: ["Weekly Modules", "Live Charts", "Nairobi + Online", "Clear Syllabus"],
    body: "Each cohort moves together through structured lessons — from currency mechanics and candlestick context to multi-timeframe execution — ensuring no beginner gets left behind or overwhelmed.",
    encouragement:
      "Showing up twice a week with a structured cohort turns 'I want to learn trading someday' into measurable, confident weekly progress.",
  },
  {
    step: "02",
    label: "After-Class Q&A Clinics",
    title: "Live Markup Audits & Open-Floor Student Questions",
    imageUrl: "/images/programs/mentorship-roundtable.jpg",
    imagePosition: "object-top",
    alt: "Mentor leading a small-group discussion with notebooks and laptop in a modern office",
    keywords: ["After-Questions", "Chart Audits", "Stop-Loss Clarity", "Mentor Access"],
    body: "Dedicated post-class Q&A blocks let learners ask why a zone failed, how to filter choppy Asian sessions, and how to handle FOMO without breaking their written rules.",
    encouragement:
      "Every tough question you bring to the Q&A roundtable trims months off your learning curve — clarity is always one honest review away.",
  },
  {
    step: "03",
    label: "Risk & Journal Networking Pods",
    title: "Peer Accountability, Spreadsheets & 1-on-1 Reviews",
    imageUrl: "/images/programs/trader-coaching-review.jpg",
    imagePosition: "object-top",
    alt: "Young Black trader smiling at a desk with charts, laptop, and spiral trading notebook",
    keywords: ["Journal Pods", "Peer Networking", "R-Multiple Math", "Habit Tracking"],
    body: "Students are grouped into 5-person Kenyan accountability pods to share weekly demo scorecards, celebrate rule adherence over lucky wins, and build lasting friendships inside the trading community.",
    encouragement:
      "Your trading journal is your private coach. Track your habits faithfully and watch your discipline compound faster than you imagined.",
  },
  {
    step: "04",
    label: "Prop-Firm Readiness & Alumni Network",
    title: "Simulated Challenge Audits & Growing East African Community",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Laptop and tablet displaying candlestick charts with handwritten trading notes on a desk",
    keywords: ["Prop Evaluation", "Drawdown Rules", "Alumni Network", "Partner Access"],
    body: "Graduates test their playbook inside a 30-day simulated prop-firm environment, attend guest Q&As with partner risk managers, and unlock lifelong access to our Nairobi events and alumni mixers.",
    encouragement:
      "Graduation is where your calm, long-term trading career truly begins — armed with a tested edge, strict risk limits, and a nationwide community.",
  },
] as const;

export const PROGRAMS_PORTFOLIO_ITEMS: readonly ProgramPortfolioItem[] = [
  {
    id: "forex-foundations-track",
    level: "Beginner Foundations",
    badge: "Track 01 • Most Popular",
    title: "Forex & Market Mechanics Foundations (Kenya Cohort)",
    duration: "4 Weeks • 8 Live Sessions + Replay Library",
    format: "Nairobi Hybrid + Nationwide Online",
    cohortSize: "45 Learners / Intake",
    imageUrl: "/images/programs/foundations-chart-study.jpg",
    imagePosition: "object-center",
    alt: "MacBook Pro on a wooden desk showing a crisp green financial market line and volume chart",
    symbols: ["EUR/USD", "GBP/USD", "USD/JPY", "USD/KES"],
    keywords: ["Pips & Spreads", "Demo Terminal Setup", "Candlestick Basics", "Scam Protection"],
    summary:
      "Built for Kenyan beginners starting from zero. Learn how global currency markets operate, how to navigate TradingView and demo terminals cleanly, and how to build disciplined study habits without ever risking shilling one prematurely.",
    learningExperience: {
      liveClasses:
        "Twice-weekly guided walkthroughs covering currency pairs, market sessions (EAT timezone), order types, and clean chart reading.",
      afterQuestions:
        "30-minute beginner-safe Q&A after every class — zero jargon intimidation, every basic question welcomed.",
      communityAndNetworking:
        "Matched into a Nairobi/Kenya beginner study pod plus complimentary invite to our monthly Campus & Youth Chart Lab.",
    },
    tradeExperienceEncouragement:
      "Every skilled trader started as a complete beginner staring at confusing green and red bars. Take pride in learning the foundations properly — slow, honest mastery beats rushed hype every single time.",
    propFirmSponsorshipSlot:
      "Youth Financial Literacy Sponsor Credit • Branded Beginner Glossary & Demo Practice Kit",
  },
  {
    id: "price-action-market-structure-lab",
    level: "Technical & Price Action",
    badge: "Track 02 • Core Craft",
    title: "Institutional Price Action, Liquidity & Session Execution Lab",
    duration: "6 Weeks • 12 Live Chart Labs + Weekend Backtests",
    format: "Nairobi Westlands Hub + Live Stream",
    cohortSize: "40 Learners / Intake",
    imageUrl: "/images/programs/price-action-lab.jpg",
    imagePosition: "object-center",
    alt: "Dark trading screen displaying high-contrast green and red candlestick trend and volume bars",
    symbols: ["EUR/USD", "GBP/USD", "XAU/USD", "GBP/JPY"],
    keywords: ["BOS / CHoCH", "Liquidity Sweeps", "Order Blocks", "London–NY Overlap"],
    summary:
      "Transition from cluttered indicators to crisp top-down price action. Master weekly-to-15m market structure alignment, high-probability liquidity zones, and patient entry confirmation during peak Nairobi afternoon sessions.",
    learningExperience: {
      liveClasses:
        "Real-time historical replay drills mapping structure shifts, fair value gaps, and clean invalidation levels.",
      afterQuestions:
        "Live student chart-markup roast & Q&A where mentors refine trendline bias and entry timing on the spot.",
      communityAndNetworking:
        "Weekly Saturday backtesting pairs in Nairobi + shared community chart-review channels.",
    },
    tradeExperienceEncouragement:
      "You do not need ten indicators to hear what price is telling you. One clean chart, two favorite pairs, and the patience to wait for your setup will transform how you experience every trading day.",
    propFirmSponsorshipSlot:
      "Co-Branded Replay Lab Challenge • Sponsored Best Backtest Journal Prize Pool",
  },
  {
    id: "risk-management-psychology-academy",
    level: "Risk & Psychology",
    badge: "Track 03 • Career Protection",
    title: "Risk Engineering, Position Sizing & Trader Psychology Intensive",
    duration: "4 Weeks • Quantitative Risk & Mindset Clinics",
    format: "Interactive Live Cohort + 1-on-1 Journal Audit",
    cohortSize: "35 Learners / Intake",
    imageUrl: "/images/programs/risk-management-journal.jpg",
    imagePosition: "object-center",
    alt: "Hands operating a calculator over financial sheets and a spiral trade journal notebook",
    symbols: ["XAU/USD", "NAS100", "US30", "EUR/USD"],
    keywords: ["0.5%–1% Risk Rule", "Drawdown Math", "FOMO & Tilt Reset", "R-Multiple Analytics"],
    summary:
      "Designed for developing traders who understand charts yet struggle with overtrading, moving stops, or revenge trades. Rewire your execution around hard risk math, daily loss locks, and objective journal metrics.",
    learningExperience: {
      liveClasses:
        "Hands-on spreadsheet workshops computing risk-of-ruin, expectancy, winning-streak sizing, and drawdown recovery.",
      afterQuestions:
        "Candid psychology Q&A roundtables dissecting real emotional triggers, fear of missing out, and cutting winners early.",
      communityAndNetworking:
        "Paired with a daily accountability partner who verifies your pre-session risk checklist before New York open.",
    },
    tradeExperienceEncouragement:
      "Your strategy is only as strong as the calm mind executing it. Forgive past blown demo accounts, lock in your daily risk boundary, and watch peace of mind return to your screen.",
    propFirmSponsorshipSlot:
      "Risk-Literacy Partner Spotlight • Co-Branded Position Sizing & Drawdown Calculator Tool",
  },
  {
    id: "prop-firm-evaluation-readiness",
    level: "Prop-Firm Readiness",
    badge: "Track 04 • Partner Flagship",
    title: "Prop-Firm Evaluation Readiness & Funded-Desk Discipline Program",
    duration: "8 Weeks • 30-Day Simulated Evaluation + Debrief",
    format: "Nairobi Desk Floor + Hybrid Portal",
    cohortSize: "30 Vetted Learners / Intake",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Laptop and tablet displaying candlestick charts above a handwritten trading plan notebook",
    symbols: ["XAU/USD", "EUR/USD", "NAS100", "US30", "GBP/USD"],
    keywords: ["4% Daily Loss Cap", "8–10% Max Drawdown", "Consistency Score", "News Rule Literacy"],
    summary:
      "Our flagship capstone preparing disciplined Kenyan traders for proprietary trading firm challenges. Learners trade a strict 30-day simulated rulebook — mastering pacing, spread awareness, and zero rule violations.",
    learningExperience: {
      liveClasses:
        "Deep dives into Phase 1/Phase 2 pacing, trailing vs. static equity drawdown, weekend holding rules, and scaling plans.",
      afterQuestions:
        "Live guest AMA Q&As with visiting prop-firm risk officers and experienced funded Kenyan alumni.",
      communityAndNetworking:
        "Direct induction into our Nairobi Funded-Mindset Alumni Desk and priority VIP invites to quarterly partner summits.",
    },
    tradeExperienceEncouragement:
      "Prop-firm evaluations reward the steady tortoise, never the reckless sprinter. Aim for clean 0.5% risk trades, protect every green week, and let calm consistency carry you across the finish line.",
    propFirmSponsorshipSlot:
      "Official Cohort Title Sponsor • Sponsored Evaluation Vouchers for Top Rule-Compliant Graduates • Guest Risk Desk AMA",
  },
  {
    id: "gold-indices-ny-session-lab",
    level: "Technical & Price Action",
    badge: "Track 05 • Volatility Lab",
    title: "Gold (XAU/USD) & US Indices (NAS100 / US30) Volatility Playbook",
    duration: "5 Weeks • Afternoon EAT Session Drills",
    format: "Live 15:30–17:30 EAT Practice Labs",
    cohortSize: "35 Learners / Intake",
    imageUrl: "/images/programs/cohort-classroom.jpg",
    imagePosition: "object-center",
    alt: "Young Black learners working together on laptops in a bright modern classroom",
    symbols: ["XAU/USD", "NAS100", "US30", "DXY"],
    keywords: ["NY Open Volatility", "ATR Stop Sizing", "Spread Management", "Macro Catalysts"],
    summary:
      "Timed perfectly for Kenya's afternoon EAT schedule (15:30–17:30 EAT), teaching traders how to respect high-beta instruments like Gold and Nasdaq without getting wiped out by stop hunts or CPI/FOMC spikes.",
    learningExperience: {
      liveClasses:
        "Structured session studies showing how DXY correlations, bond yields, and NY opening range sweeps drive Gold and Indices.",
      afterQuestions:
        "Immediate post-session Q&A comparing disciplined wait-for-confirmation entries vs. impulsive breakout chases.",
      communityAndNetworking:
        "Active EAT afternoon study rooms where Kenyan youths review clean demo markups together after work or lectures.",
    },
    tradeExperienceEncouragement:
      "Fast markets like Gold and NAS100 don't require fast fingers — they require slower thinking and wider respect for volatility. Tame your lot size and volatility becomes an opportunity for patience.",
    propFirmSponsorshipSlot:
      "Indices & Commodities Track Sponsor • Co-Branded Demo Volatility Leaderboard",
  },
  {
    id: "one-on-one-mentor-capstone",
    level: "Prop-Firm Readiness",
    badge: "Track 06 • Executive Review",
    title: "1-on-1 Playbook Audit, Journal Clinic & Career Mentorship",
    duration: "6 Weeks • Weekly Private Audits + Peer Roundtable",
    format: "Nairobi In-Person or Private Video Desk",
    cohortSize: "15 Limited Seats / Quarter",
    imageUrl: "/images/programs/trader-coaching-review.jpg",
    imagePosition: "object-top",
    alt: "Young Black trading mentor smiling over laptop, printed market sheets, and spiral notebook",
    symbols: ["CUSTOM PAIR FOCUS", "EUR/USD", "XAU/USD", "NAS100"],
    keywords: ["Personal Playbook", "Edge Statistics", "Leak Diagnosis", "Quarterly Roadmap"],
    summary:
      "Tailored for committed Kenyan traders with 6+ months of demo or evaluation history who want a surgical audit of their last 100 trades to eliminate hidden leaks and formalize a written personal playbook.",
    learningExperience: {
      liveClasses:
        "Private 1-on-1 statistical reviews breaking down your best session windows, win-rate by pair, and hold-time behavior.",
      afterQuestions:
        "Deep-dive Q&A coaching focused entirely on your personal blind spots, work-life balance, and evaluation pacing.",
      communityAndNetworking:
        "Executive roundtable dinners in Westlands connecting advanced learners with community mentors and partner brand leads.",
    },
    tradeExperienceEncouragement:
      "You are often just one eliminated bad habit away from a completely different equity curve. Treat your data with honesty and respect — your discipline today builds freedom tomorrow.",
    propFirmSponsorshipSlot:
      "Executive Alumni Dinner Co-Host • Private Partner Evaluation Consultation Track",
  },
];

export const PROGRAMS_PARTNER_METRICS: readonly AudienceMetric[] = [
  {
    value: "4–12 wks",
    label: "Deep Multi-Week Brand Immersion",
    detail: "Unlike 3-second ad clicks, cohort partners engage Kenyan learners across dozens of live study hours.",
  },
  {
    value: "6 Tracks",
    label: "Structured Beginner-to-Prop Pipeline",
    detail: "Learners progress systematically from Foundations to our 30-Day Prop-Firm Evaluation Readiness Lab.",
  },
  {
    value: "89%",
    label: "Weekly Live Q&A & Journal Completion",
    detail: "High accountability pods keep cohort engagement active throughout every intake cycle.",
  },
  {
    value: "Zero Hype",
    label: "Compliance-Clean Educational Brand",
    detail: "No signals or unrealistic promises — protecting your prop firm's reputation and global compliance standards.",
  },
];

export const PROGRAMS_PARTNER_WHY = [
  {
    title: "Train Traders on Your Rules Before They Purchase",
    body: "Rule-confusion causes frustration and churn. By co-branding our Evaluation Readiness Lab, your prop firm teaches Kenyan cohorts your exact daily loss limits, scaling plans, and payout criteria transparently.",
  },
  {
    title: "Scholarship Vouchers That Create Viral Community Trust",
    body: "Sponsoring 10–25 evaluation vouchers awarded strictly to top demo-journal and risk-discipline scorers generates authentic social proof, organic Kenyan word-of-mouth, and deeply loyal funded candidates.",
  },
  {
    title: "Full-Funnel Digital + In-Person Program Integration",
    body: "Combine cohort portal branding, downloadable workbook placements, live Risk-Manager guest clinics, and Nairobi graduation-day networking into one measurable quarterly partnership.",
  },
] as const;

export const PROGRAMS_PARTNER_TIERS: readonly PartnerTier[] = [
  {
    id: "cohort-title-scholarship",
    name: "Cohort Title & Scholarship Partner",
    badge: "Flagship Program Deal",
    idealFor: "Prop firms building a premier, long-term East African trader pipeline.",
    reachSummary: "Full 8-Week Intake • 1,200+ Alumni Portal Reach",
    deliverables: [
      "Official 'Powered by [Your Prop Firm]' credit on our Prop-Firm Evaluation Readiness Track",
      "Sponsor 10–20 merit-based evaluation challenge vouchers awarded to top rule-compliant graduates",
      "2x live guest Q&A & Risk-Desk clinics hosted by your firm's regional ambassadors inside the cohort",
      "Co-branded 30-day evaluation checklist, risk calculator & graduation certificate recognition",
      "Featured commercial placement on our Programs & Events pages with UTM tracking",
    ],
    interactionFormat:
      "Multi-week classroom visibility + live guest AMA clinics + Nairobi graduation networking evening.",
  },
  {
    id: "demo-challenge-lab-partner",
    name: "Evaluation-Prep Demo Contest Partner",
    badge: "High-Intent Acquisition",
    idealFor: "Prop firms seeking active trader interaction and direct challenge sign-ups.",
    reachSummary: "500+ Active Contestants • 4-Week Campaign",
    deliverables: [
      "Co-host a 30-day Kenya Educational Demo Discipline Contest scored on drawdown control & consistency",
      "Weekly leaderboard spotlight inside our member portal, Sunday webinars, and Nairobi Friday Q&A",
      "Dedicated firm spotlight email explaining your evaluation tiers, spreads, and payout transparency",
      "Exclusive community coupon code integrated into post-contest debrief packs",
    ],
    interactionFormat:
      "Gamified risk-first demo competition + weekly live leaderboard reviews + Q&A debrief.",
  },
  {
    id: "portal-alumni-advert",
    name: "Curriculum & Alumni Advert Partner",
    badge: "Targeted Media Placement",
    idealFor: "Prop firms, trading journals, and brokers seeking steady visibility across all 6 tracks.",
    reachSummary: "4,800+ Verified Portal & Newsletter Learners",
    deliverables: [
      "Always-on Partner Showcase tile across Programs curriculum guides and downloadable workbooks",
      "Bi-weekly educational newsletter feature reaching verified Kenyan & East African trader accounts",
      "Quarterly guest educational workshop slot inside our nationwide online webinar calendar",
      "Monthly performance report with click-throughs, webinar attendance, and Q&A engagement",
    ],
    interactionFormat:
      "Persistent curriculum placement + newsletter spotlights + quarterly live AMA.",
  },
];
