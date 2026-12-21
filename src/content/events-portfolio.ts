import type { PortfolioMediaSlide } from "@/components/portfolio/portfolio-media-carousel";
import type { RotatingTextSlide } from "@/components/portfolio/text-carousel-banner";
import type {
  AudienceMetric,
  PartnerTier,
} from "@/components/portfolio/prop-firm-partner-deck";

export type EventCategory =
  | "Global Hybrid Summit"
  | "Prop-Firm & Desk Labs"
  | "Q&A & Networking"
  | "Online Live";

export interface EventPortfolioItem {
  id: string;
  category: EventCategory;
  badge: string;
  title: string;
  schedule: string;
  venue: string;
  attendance: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  symbols: readonly string[];
  keywords: readonly string[];
  summary: string;
  sessionHighlights: {
    inSession: string;
    afterQuestions: string;
    networking: string;
  };
  tradeExperienceEncouragement: string;
  propFirmActivation: string;
}

export const EVENTS_HERO_PHRASES: readonly string[] = [
  "Est. 2021 as African School of Forex • Rebranded 2025 to The Trader's Guild Global FinTech Desk.",
  "London • Dubai • New York • Global Live UTC — 68+ Verified Events & Hybrid Summits.",
  "AI Journal Telemetry + Quantitative Drawdown Labs Built for Prop-Firm Sponsorships.",
  "18,400+ Traders Across 38+ Countries Turning Screen Time Into Audited Institutional Craft.",
];

export const EVENTS_MEDIA_SLIDES: readonly PortfolioMediaSlide[] = [
  {
    id: "ev-slide-rebrand",
    phase: "01 • Oct 2025 Rebrand Keynote",
    title: "Historic Transition: African School of Forex → The Trader's Guild",
    location: "Flagship Convention Hall + 31-Country Stream",
    attendance: "340 Seated • 2,900+ Global Live",
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imagePosition: "object-center",
    alt: "Packed auditorium of traders and institutional delegates with laptops during the October 2025 global rebrand summit",
    description:
      "After four years building disciplined retail talent as the African School of Forex, our October 2025 Global Evolution Summit unveiled The Trader's Guild — introducing AI-assisted journal diagnostics, Monte Carlo drawdown engines, and borderless prop-firm sponsorships.",
    encouragement:
      "Institutional Evolution: Real market credibility is earned year after year. Our transition into The Trader's Guild united five years of live classroom proof with next-generation quantitative execution tooling.",
    symbols: ["EST. 2021", "OCT 2025 REBRAND", "AI TELEMETRY", "38+ COUNTRIES"],
  },
  {
    id: "ev-slide-session",
    phase: "02 • Multi-Asset Order Flow Lab",
    title: "Synchronized London–New York Session Liquidity & Execution",
    location: "Hybrid Hub + Global UTC Studio",
    attendance: "240+ In-Hall • 1,400+ Stream",
    imageUrl: "/images/events/session-workshop.jpg",
    imagePosition: "object-center",
    alt: "Traders seated around a modern conference table with laptops open while an instructor diagrams institutional market structure",
    description:
      "Terminals synced to the 13:00–17:00 UTC London–New York overlap. Every delegate maps higher-timeframe order flow, interbank liquidity sweeps, and calculator-verified stop placement before simulated execution.",
    encouragement:
      "The Desk Experience: Precision replaces hesitation when you analyze live order flow alongside rule-governed peers and institutional risk faculty.",
    symbols: ["EUR/USD", "XAU/USD", "BOS / CHoCH", "1% RISK CAP"],
  },
  {
    id: "ev-slide-qa",
    phase: "03 • Risk-Officer Open-Mic Q&A",
    title: "Unfiltered Drawdown & Prop-Rulebook Dissections",
    location: "International Hybrid Floor",
    attendance: "60+ Min Live Risk-Desk AMA",
    imageUrl: "/images/events/after-session-qa.jpg",
    imagePosition: "object-center",
    alt: "Workshop delegates raising their hands around a conference table with laptops during a technical risk-desk Q&A session",
    description:
      "Visiting proprietary trading firm risk managers and The Trader's Guild faculty take unscripted audience questions — dissecting high-water-mark trailing drawdowns, CPI/NFP spread slippage, and AI leak reports.",
    encouragement:
      "The Desk Experience: Auditing red days transparently in front of a risk desk compresses years of trial-and-error into measurable, repeatable edge.",
    symbols: ["STATIC VS TRAILING DD", "MT5 / cTRADER", "AI LEAK AUDIT", "PSYCHOLOGY"],
  },
  {
    id: "ev-slide-networking",
    phase: "04 • B2B Sponsor & Alumni Mixers",
    title: "Where Global Prop-Firm Scouts Meet 60-Day Audited Traders",
    location: "Executive Partner Lounge",
    attendance: "Sponsor Booths & Talent Pods",
    imageUrl: "/images/events/networking-mixer.jpg",
    imagePosition: "object-top",
    alt: "Trading professionals and prop-firm representatives conversing around a lounge table with performance ledgers",
    description:
      "Beyond the stage, funded alumni, quantitative analysts, and visiting prop-firm marketing & risk directors connect directly — reviewing standardized 60-day performance ledgers and awarding evaluation scholarships.",
    encouragement:
      "The Desk Experience: Global prop firms don't want reckless gamblers — they want verifiable drawdown control. Your audited ledger opens institutional doors.",
    symbols: ["PROP SPONSORSHIPS", "60-DAY LEDGER", "R-MULTIPLE", "B2B SCOUTING"],
  },
  {
    id: "ev-slide-community",
    phase: "05 • Five-Year Global Alumni Network",
    title: "68+ Completed Summits Across Five Years of Market Cycles",
    location: "Europe • MENA • Americas • Africa • APAC",
    attendance: "18,400+ Verified Portal Learners",
    imageUrl: "/images/events/growing-community.jpg",
    imagePosition: "object-top",
    alt: "International conference delegates wearing summit lanyards and badges smiling together",
    description:
      "From our founding 2021 cohorts to multi-timezone hybrid summits today, our global community upholds strict education-only ethics, modern fintech telemetry, and institutional risk discipline.",
    encouragement:
      "The Desk Experience: Join a battle-tested global network that has weathered five years of macro regime shifts without ever relying on signal hype.",
    symbols: ["NAS100", "US30", "5-YEAR LEGACY", "FUNDED INCUBATION"],
  },
];

export const EVENTS_CAROUSEL_QUOTES: readonly RotatingTextSlide[] = [
  {
    badge: "PROVEN MARKET HERITAGE",
    headline: "Five years in the market — evolved from African School of Forex into The Trader's Guild.",
    subcopy:
      "Our October 2025 rebrand expanded four years of proven classroom risk pedagogy into an international FinTech platform with AI journal diagnostics and 38-country cohort delivery.",
    symbols: ["EST. 2021", "REBRANDED 2025", "AI DIAGNOSTICS", "GLOBAL REACH"],
  },
  {
    badge: "QUANTITATIVE RISK TELEMETRY",
    headline: "Protect the downside with math — let asymmetric R-multiples compound the upside.",
    subcopy:
      "Every symposium at The Trader's Guild trains Monte Carlo risk-of-ruin modeling, automated MT5/cTrader daily equity locks, and strict 0.5%–1.0% volatility-adjusted sizing.",
    symbols: ["XAU/USD", "≤ 1.5% DAILY CAP", "MONTE CARLO", "cTRADER / MT5"],
  },
  {
    badge: "GLOBAL PROP-FIRM SPONSORSHIPS",
    headline: "Where international prop firms acquire high-LTV, rule-governed funded candidates.",
    subcopy:
      "Partner brands receive co-headlined hybrid summits, live Risk-Desk AMA stages, tracked digital portal placements, and direct access to graduates with 60-day audited ledgers.",
    symbols: ["B2B SPONSORSHIP", "HIGH-LTV TRADERS", "GLOBAL HYBRID STAGE", "AUDITED LEDGERS"],
  },
];

export const EVENTS_PORTFOLIO_ITEMS: readonly EventPortfolioItem[] = [
  {
    id: "global-hybrid-execution-summit",
    category: "Global Hybrid Summit",
    badge: "Flagship Quarterly Hybrid",
    title: "Global Institutional Order Flow & Prop-Firm Execution Summit",
    schedule: "Quarterly • Full-Day Saturday (10:00–17:30 UTC)",
    venue: "Rotating International Convention Hub + 38-Country HD Broadcast",
    attendance: "300+ In-Hall + 2,200+ Global Stream",
    imageUrl: "/images/events/session-workshop.jpg",
    imagePosition: "object-center",
    alt: "Lead strategist presenting multi-timeframe order flow to delegates seated with laptops in a modern conference hall",
    symbols: ["EUR/USD", "XAU/USD", "NAS100", "GBP/JPY"],
    keywords: ["Interbank Liquidity", "London–NY UTC Overlap", "AI Journal Audit", "Order Blocks"],
    summary:
      "Our flagship international gathering uniting funded-track traders, quantitative analysts, and visiting proprietary trading firm sponsors for live multi-asset structure labs, AI telemetry demos, and open-floor risk audits.",
    sessionHighlights: {
      inSession:
        "3-hour institutional order-flow & macro liquidity lab mapping weekly bias, central bank catalysts, and invalidation precision.",
      afterQuestions:
        "60-minute open-mic Risk-Desk AMA dissecting attendee MT5/cTrader equity curves, news-slippage defense, and tilt recovery.",
      networking:
        "Executive sponsor lounge with prop-firm activation booths, 60-day ledger reviews, and merit scholarship awards.",
    },
    tradeExperienceEncouragement:
      "Institutional consistency isn't built by chasing every tick — it is forged by mastering one high-probability liquidity model under strict drawdown governance.",
    propFirmActivation:
      "Global Title Stage Naming Rights • 25-Min Prop-Firm Keynote & Fireside AMA • Exhibition Desk + Merit Evaluation Scholarships",
  },
  {
    id: "prop-firm-readiness-desk-lab",
    category: "Prop-Firm & Desk Labs",
    badge: "B2B Sponsor Flagship Lab",
    title: "1-Step & 2-Step Prop Evaluation Math + AI Drawdown Clinic",
    schedule: "Monthly • Saturday Intensive (13:00–17:00 UTC / 08:00–12:00 EST)",
    venue: "Interactive Quantitative Studio + Hybrid Partner Hubs",
    attendance: "150 Seated + 1,100+ Global Interactive",
    imageUrl: "/images/events/live-chart-desk.jpg",
    imagePosition: "object-center",
    alt: "Multi-monitor dark trading workstation displaying candlestick order flow, drawdown telemetry, and execution levels",
    symbols: ["XAU/USD", "US30", "EUR/USD", "USD/JPY"],
    keywords: ["Static vs Trailing DD", "≤ 1.5% Daily Lock", "Consistency Score", "AI Leak Detection"],
    summary:
      "A quantitative clinic engineered to eliminate the #1 cause of prop-firm evaluation failures — teaching Monte Carlo drawdown pacing, automated equity-protector setup on MT5/cTrader, and AI behavioral leak diagnostics.",
    sessionHighlights: {
      inSession:
        "Live simulation of high-water-mark trailing vs. balance-based static drawdowns across $25K–$200K evaluation structures.",
      afterQuestions:
        "Direct Q&A with visiting prop-firm risk officers clarifying news-window rules, lot-size consistency, and payout scaling.",
      networking:
        "Virtual & in-room sponsor breakout desks matching top risk-scorecard performers with partner evaluation vouchers.",
    },
    tradeExperienceEncouragement:
      "Passing and keeping a funded account is 20% chart entry and 80% drawdown mathematics. Command your risk ceiling and evaluation anxiety disappears.",
    propFirmActivation:
      "Co-Branded Rulebook Simulation Lab • Live Risk-Officer AMA • UTM-Tracked Global Challenge & Voucher Campaign",
  },
  {
    id: "global-open-mic-ledger-audit",
    category: "Q&A & Networking",
    badge: "Bi-Weekly Telemetry Clinic",
    title: "Global Open-Mic Trade Ledger & Behavioral AI Audit Night",
    schedule: "Bi-Weekly • Friday Close (18:00–20:30 UTC)",
    venue: "Global Interactive Broadcast + Regional Accountability Hubs",
    attendance: "650–950 Live Global Traders",
    imageUrl: "/images/events/after-session-qa.jpg",
    imagePosition: "object-center",
    alt: "Traders raising hands around a conference table with laptops during a live post-week trade ledger review",
    symbols: ["GBP/USD", "EUR/USD", "XAU/USD", "BTC/USD"],
    keywords: ["AI Behavioral Audit", "Post-Trade Telemetry", "FOMO Elimination", "R-Multiple Ledger"],
    summary:
      "An unfiltered end-of-week institutional debrief where traders across Europe, MENA, Africa, and the Americas submit real MT5/cTrader trade logs to our AI diagnostic engine for live faculty review.",
    sessionHighlights: {
      inSession:
        "Macro week-in-review (FOMC, CPI, NFP, ECB, BoE) analyzing institutional liquidity traps across G10 FX, Gold, and Indices.",
      afterQuestions:
        "Live diagnostic Q&A exposing hidden session leaks, premature stop-moving, and revenge-sizing patterns.",
      networking:
        "Timezone-matched 5-trader accountability pods (GMT, EST, GST, UTC+3) for structured pre-session checklists.",
    },
    tradeExperienceEncouragement:
      "Data removes ego. When your AI journal audit highlights the exact hour and habit costing you R-multiples, improvement becomes immediate and objective.",
    propFirmActivation:
      "Sponsored AI Audit Scorecard • Guest Funded-Trader Fireside Slot • Tracked Portal & Newsletter Offers",
  },
];

export const EVENTS_PARTNER_METRICS: readonly AudienceMetric[] = [
  {
    value: "18,400+",
    label: "Verified Global Traders & Alumni",
    detail: "Active portal members across 38+ countries spanning UK/EU, MENA, North America, Africa & APAC.",
  },
  {
    value: "Est. 2021",
    label: "5+ Years & 68+ Completed Events",
    detail: "Proven track record from African School of Forex (2021) through our Oct 2025 The Trader's Guild global rebrand.",
  },
  {
    value: "91%",
    label: "Capstone Rulebook Compliance",
    detail: "PRO-401 graduates train under ≤ 1.5% daily drawdown caps — delivering high-retention, non-toxic order flow.",
  },
  {
    value: "3.8+ hrs",
    label: "Avg. Live Summit Engagement",
    detail: "Deep keynote + live risk-desk AMA + tracked portal activation — outperforming cold display ads.",
  },
];

export const EVENTS_PARTNER_WHY = [
  {
    title: "Rule-Compliant, Non-Toxic Order Flow",
    body: "Prop firms suffer when affiliates push reckless gambler traffic or HFT abuse. The Trader's Guild trains independent manual & quantitative risk discipline (0.5%–1% sizing, ≤ 1.5% daily caps, 60-day AI-audited ledgers) — producing sustainable, high-LTV customers.",
  },
  {
    title: "Established 5-Year Institutional Credibility",
    body: "Operating continuously since 2021 (originally founded as the African School of Forex before our landmark 2025 global transition to The Trader's Guild), our stages and digital broadcasts carry authentic multi-year community trust across 38+ countries.",
  },
  {
    title: "Full-Funnel Global & Hybrid Attribution",
    body: "Combine main-stage hybrid summit branding, live Risk-Officer AMA broadcasts across UTC/EST/GMT timezones, co-branded demo discipline competitions, and UTM-tracked member-portal placements.",
  },
] as const;

export const EVENTS_PARTNER_TIERS: readonly PartnerTier[] = [
  {
    id: "global-summit-title-sponsor",
    name: "Global Hybrid Summit Title Sponsor",
    badge: "Flagship International Deal",
    idealFor: "Leading prop firms scaling global brand authority across Europe, MENA, Americas & emerging hubs.",
    reachSummary: "300+ In-Hall • 2,500+ Live Stream • 18.4K Portal",
    deliverables: [
      "Co-headline naming rights ('Powered by [Your Prop Firm]') on our Quarterly Global Hybrid Summit & HD broadcast",
      "25-minute keynote or transparent 'Inside Our Risk Desk' Fireside AMA with your CEO or Head of Risk",
      "Executive partner booth & VIP talent scouting lounge with access to 60-day AI-audited cohort ledgers",
      "Dedicated UTM-tracked sponsor showcase across our Events hub, global email dispatches & Telegram channels",
      "Co-branded merit evaluation scholarship awards presented live to top drawdown-compliant traders",
    ],
    interactionFormat:
      "Hybrid main-stage keynote + 60-min live global AMA + QR/UTM-tracked portal & booth onboarding.",
  },
  {
    id: "prop-lab-ama-partner",
    name: "Evaluation Clinic & Global Contest Sponsor",
    badge: "High-Conversion Activation",
    idealFor: "Prop firms educating international traders on 1-step, 2-step, or instant-funding rules & platforms.",
    reachSummary: "1,250+ Clinic Viewers • 30-Day Global Campaign",
    deliverables: [
      "Exclusive sponsor of a monthly 1-Step & 2-Step Evaluation Math + AI Drawdown Clinic (UTC / EST)",
      "Host a 30-minute interactive Q&A breaking down your firm's spreads, MT5/cTrader setup & payout cadence",
      "Co-host a 21-day Global Demo Drawdown Discipline Challenge scored on risk compliance & Sharpe ratio",
      "Co-branded Position Sizing & Drawdown Survival PDF distributed across our global student portal",
      "Post-campaign attribution report detailing registrations, dwell time, and verified opt-in leads",
    ],
    interactionFormat:
      "Live quantitative rules clinic + interactive AMA + 21-day gamified global demo competition.",
  },
  {
    id: "digital-community-advert",
    name: "Always-On Global Portal & Media Partner",
    badge: "38-Country Digital Reach",
    idealFor: "Prop firms, regulated brokers & fintech tools seeking continuous multi-region visibility.",
    reachSummary: "18,400+ Verified Global Portal & Newsletter Reach",
    deliverables: [
      "Featured Verified Partner placement across Events, Programs & Student Dashboard hubs",
      "Sponsor spotlight & slide integration inside our bi-weekly Global Open-Mic Ledger Audit broadcasts",
      "2x monthly dedicated educational features sent to opted-in international trader accounts",
      "Tracked community partner offer integrated inside graduate study-record & resource toolkits",
    ],
    interactionFormat:
      "Bi-weekly global broadcast spotlights + persistent portal showcase + tracked graduate resource perks.",
  },
];
