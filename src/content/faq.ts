import { BRAND_NAME } from "@/lib/brand";

export interface FaqItem {
  category: string;
  question: string;
  /** Concise direct answer optimized for search snippets and AI answer engines */
  answer: string;
  /** Scannable factual bullet points matching the academy syllabus and operations */
  details?: readonly string[];
  /** Optional contextual internal link for deeper user navigation */
  relatedLink?: {
    href: string;
    label: string;
  };
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    category: "Curriculum",
    question: `What does the forex trading academy Kenya curriculum at ${BRAND_NAME} cover?`,
    answer: `The ${BRAND_NAME} forex trading course in Kenya progresses across four structured academic terms over a 12-week core syllabus (MKT-101 through PRO-401), combining market structure, macro liquidity, risk management in trading, and proprietary trading firm preparation — strictly educational with zero trade signals.`,
    details: [
      "Term 1 (MKT-101 · Market Foundations): FX liquidity windows, London–New York session overlaps in EAT, order execution mechanics, chart literacy, and demo desk setup.",
      "Term 2 (STR-201 · Structure & Macro Lab): Multi-timeframe bias, central bank macro drivers, break-of-structure (BOS/CHoCH) playbooks, and supply-demand imbalances.",
      "Term 3 (RSK-301 · Risk & Drawdown Control): Volatility-adjusted position sizing math, 1:2 to 1:3 R-multiples, hard daily loss caps, and graded trade journaling.",
      "Term 4 (PRO-401 · Prop-Firm Readiness): Simulated trailing drawdown stress tests, consistency scorecards, 60-day journal audits, and a 1-on-1 faculty desk capstone review.",
      "Syllabus allocation weighting: 40% Risk & Capital Preservation, 30% Market Structure & Macro, 20% Live Chart Execution Labs, and 10% Journaling, Ethics & Audits.",
    ],
    relatedLink: {
      href: "/programs",
      label: "Explore Structured Trading Programs",
    },
  },
  {
    category: "Prop Firms",
    question:
      "How does the academy prepare candidates for proprietary trading firms (prop firms)?",
    answer:
      "Our Term 3 (RSK-301) and Term 4 (PRO-401) prop firm trading education tracks train candidates on strict daily and trailing drawdown limits, consistency rules, and 60-day audited digital trade journals so traders build the measurable discipline funded-account evaluations require.",
    details: [
      "Simulated daily risk ceiling starts at ≤ 2.5% in Term 1, tightens to ≤ 2.0% in Terms 2–3, and reaches ≤ 1.5% in Term 4 Prop-Firm Readiness.",
      "Graduates target an 85% Prop Readiness benchmark across rulebook discipline, risk compliance, and trade journal consistency.",
      "Covers funded-account evaluation pitfalls including news-spike slippage on XAU/USD and NAS100, lot-size over-leveraging, and emotional revenge trading after consecutive losses.",
      "Includes 100+ backtested historical chart drills and 30-day to 60-day simulated evaluation audits before attempting third-party prop-firm challenges.",
    ],
    relatedLink: {
      href: "/programs#prop-firm-programs",
      label: "View Prop-Firm Readiness Track",
    },
  },
  {
    category: "Partnerships",
    question:
      "Can investors, prop firms, or corporate clients partner with the academy?",
    answer: `Yes. ${BRAND_NAME} operates a compliance-first institutional trading academy in East Africa with auditable learning rubrics, hybrid Nairobi campus workshops, and scalable online cohorts — allowing proprietary trading firms, fintech investors, and corporate training partners to engage with full transparency.`,
    details: [
      "Prop-Firm Cohort Sponsorships: Sponsor evaluation scholarships, co-host Nairobi drawdown briefings, and connect directly with graduates holding audited 60-day journals.",
      "Investors & EdTech Partners: High-retention 4-term academic progression anchored in Nairobi with low-overhead nationwide digital delivery and Kenya Data Protection alignment.",
      "Individual & Corporate Clients: Defined syllabi, graded risk rubrics, and transparent risk disclosures with zero signal-copying or fund-management conflicts.",
    ],
    relatedLink: {
      href: "/events",
      label: "Explore Partner & Community Events",
    },
  },
  {
    category: "Workshops & Events",
    question:
      "How do I join trading workshops in Nairobi and live online webinars?",
    answer:
      "Create a free student account and verify your email with the 6-digit OTP code (or sign in with Google). Once signed in, you can browse upcoming East Africa Time (EAT) schedules, reserve in-person seats at our Nairobi venues, and join live interactive chart Q&A webinars.",
    details: [
      "Nairobi Campus & Regional Reach: In-person workshops hosted across Westlands, Kilimani, and Nairobi CBD, alongside online cohorts serving Mombasa, Kisumu, Nakuru, and East Africa.",
      "Live Session Format: Hands-on London–New York session chart breakdowns followed by 60+ minutes of open-floor Q&A and peer accountability pods.",
      "Cohort & Event Scale: Small-group classroom cohorts of 35–50 learners and larger Nairobi seminars hosting 60–200+ attendees.",
    ],
    relatedLink: {
      href: "/events",
      label: "Browse Nairobi Workshops & Events",
    },
  },
  {
    category: "Compliance",
    question: `Does ${BRAND_NAME} provide trade signals or financial advice?`,
    answer:
      "No. Every class, crash-course lesson, cohort program, and Nairobi workshop is strictly educational. We never issue buy/sell trade signals, run copy-trading groups, manage client capital, or promise trading profits. Leveraged financial trading carries a substantial risk of loss.",
    details: [
      "Zero Signals Policy: Students learn independent chart analysis, expectancy modeling, and calculator-verified risk math rather than following alerts.",
      "Demo-First Mandate: All beginners and cohort learners practice execution and journal auditing on simulated demo terminals before ever risking live capital.",
      "Full Legal Transparency: Public Terms of Service, Privacy Policy, and Risk Disclaimer govern every enrollment and event registration.",
    ],
    relatedLink: {
      href: "/disclaimer",
      label: "Read Full Risk Disclaimer",
    },
  },
  {
    category: "Beginners",
    question:
      "Is there a beginner forex trading course in Kenya if I have zero prior experience?",
    answer:
      "Yes. Complete beginners start with the free 5-module Trading Industry Crash Course (CRASH-101) — comprising 15 structured lessons and 145 minutes of foundational training — before advancing into Term 1 (MKT-101: Forex & Global Markets Foundations).",
    details: [
      "CRASH-101 covers Basics of Trading, Proprietary Trading Firms, Funded Accounts, Trading Mechanics (pips, spreads, leverage, order types), and Essential Trading Tools.",
      "Includes worked mathematical examples, self-check comprehension prompts, and digital study-record tracking inside the Classes hub.",
      "Designed for university students, career switchers, and aspiring Kenyan retail traders seeking structured education without YouTube overwhelm.",
    ],
    relatedLink: {
      href: "/classes",
      label: "Start the Trading Industry Crash Course",
    },
  },
  {
    category: "Instruments & Sessions",
    question:
      "Which forex pairs, commodities, and indices are covered in the training?",
    answer:
      "The curriculum focuses on liquid global instruments suited to East Africa Time (EAT) trading hours, including major currency pairs (EUR/USD, GBP/USD, USD/JPY, AUD/USD), regional USD/KES context, Gold (XAU/USD), and US equity indices (NAS100, US30).",
    details: [
      "London & New York Overlap: Labs align with peak institutional liquidity windows in EAT so Kenyan students can practice clean, low-spread price action.",
      "Instrument-Specific Risk Math: Learners practice computing exact pip values and point-based lot sizes separately for FX majors, XAU/USD volatility, and NAS100/US30 indices.",
      "Multi-Timeframe Playbooks: Combines higher-timeframe directional bias with disciplined lower-timeframe execution triggers.",
    ],
    relatedLink: {
      href: "/programs",
      label: "See Program Instruments & Syllabi",
    },
  },
  {
    category: "Risk Management",
    question:
      "How is risk management in trading and position sizing taught at Renvik Labs?",
    answer:
      "Capital preservation is the centerpiece of our trading school in Nairobi, accounting for 40% of the core 12-week curriculum and 50% of the Prop-Firm Track. Every trade must begin with predefined stop-loss placement, fixed percentage risk, and an audited journal entry.",
    details: [
      "0.5% to 1.0% Per-Trade Risk Baseline: Students use ATR and percentage position-sizing formulas so no single loss compromises account survival.",
      "Asymmetric Expectancy Modeling: Focuses on 1:2 to 1:3 R-multiple reward-to-risk structures evaluated over 50+ trade sample sizes.",
      "Hard Daily Drawdown Caps: Trains traders to stop executing immediately once a ≤ 1.5%–2.0% simulated daily loss threshold is reached.",
    ],
    relatedLink: {
      href: "/classes",
      label: "Access Risk Labs & Lessons",
    },
  },
  {
    category: "Account & Access",
    question:
      "Is creating a Renvik Labs account free, and how does verification work?",
    answer:
      "Yes. Registering a student account is completely free and lets you inspect full program schedules, unlock all 15 lessons of the Trading Industry Crash Course (CRASH-101), track study progress, and register for Nairobi workshops and live webinars.",
    details: [
      "Email OTP Verification: Sign up with your email and enter the 6-digit verification code (valid for 10 minutes, with a 60-second resend cooldown).",
      "Google Sign-In Support: One-click authentication via Google is supported alongside standard email and password accounts.",
      "Support & Recovery: Account troubleshooting guides for verification codes and sign-in recovery are available anytime in the Help Center.",
    ],
    relatedLink: {
      href: "/help",
      label: "Visit Account Help Center",
    },
  },
  {
    category: "Assessment & Certification",
    question:
      "Do students receive graded rubrics, trade journal audits, or completion certificates?",
    answer:
      "Yes. Rather than passive video-watching, learners complete graded risk rubrics, 100+ backtested chart drills, weekly mentor desk reviews, and a 60-day audited digital trade journal to earn Foundation Certificate, Applied Risk Diploma, and Prop-Firm Readiness milestones.",
    details: [
      "Trackable Milestones: Progression across MKT-101 (Demo Desk Setup), STR-201 (Playbook Drafted), RSK-301 (Risk Audit Pass), and PRO-401 (Cohort Capstone).",
      "1-on-1 Desk Debriefs: Faculty mentors audit stop-loss discipline, rule adherence, and journal completeness rather than cherry-picked screenshots.",
      "Audit-Ready Outcomes: Graduating portfolios provide transparent proof of consistency for both personal growth and prop-firm partner evaluations.",
    ],
    relatedLink: {
      href: "/programs",
      label: "Review Academic Progression Tracks",
    },
  },
] as const;

export function getFaqPlainTextAnswer(item: FaqItem): string {
  if (!item.details?.length) {
    return item.answer;
  }
  return `${item.answer} ${item.details.join(" ")}`;
}
