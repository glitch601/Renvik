export interface HeroShowcaseSplitMedia {
  leftImageUrl: string;
  leftAlt: string;
  leftTag: string;
  rightImageUrl: string;
  rightAlt: string;
  rightTag: string;
}

export interface HeroShowcaseSlide {
  id: string;
  kicker: string;
  title: string;
  caption: string;
  /** Subtle bottom gradient scrim tailored to blend with each photo's color palette */
  scrimGradient: string;
  /** Soft accent color for the tiny caption kicker */
  accentColor: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  splitMedia?: HeroShowcaseSplitMedia;
}

export const HERO_SHOWCASE_SLIDES: readonly HeroShowcaseSlide[] = [
  {
    id: "charts-gold-btc-profits",
    kicker: "Multi-Asset Execution · MT5 · cTrader · AI Telemetry",
    title: "Quantitative Order Flow Across FX, Gold & Digital Assets",
    caption:
      "XAU/USD · EUR/USD · BTC/USD · NAS100 — Audited 1:3 R-multiple setups governed by automated ≤ 1.5% daily drawdown limits.",
    scrimGradient:
      "linear-gradient(to top, rgba(6, 16, 26, 0.90) 0%, rgba(8, 22, 34, 0.62) 26%, rgba(8, 22, 34, 0.14) 50%, transparent 70%)",
    accentColor: "#34D399",
    imageUrl: "/images/hero-carousel/charts-gold-btc-profits.jpg",
    imagePosition: "object-center",
    alt: "Dual-monitor institutional trading workstation displaying XAU/USD gold candlestick chart, BTC/USD bitcoin chart, and audited execution metrics",
  },
  {
    id: "oct-2025-global-rebrand-summit",
    kicker: "Oct 18, 2025 Archive · Global Rebrand & FinTech Summit",
    title: "African School of Forex → The Trader's Guild Global Transition",
    caption:
      "340 Seated Delegates + 2,900 International Stream (31 Countries) · Unveiled AI journal diagnostics & global prop-firm sponsorships.",
    scrimGradient:
      "linear-gradient(to top, rgba(10, 18, 34, 0.90) 0%, rgba(14, 24, 44, 0.60) 26%, rgba(14, 24, 44, 0.12) 50%, transparent 70%)",
    accentColor: "#38BDF8",
    imageUrl: "/images/hero-carousel/kenya-nairobi-event.jpg",
    imagePosition: "object-center",
    alt: "Delegates seated with laptops and notebooks inside an auditorium during the landmark October 2025 rebrand summit from African School of Forex to The Trader's Guild",
  },
  {
    id: "first-trade-level-up",
    kicker: "Incubation Pipeline · Retail Entrant → Sponsored Prop Desk",
    title: "From First 0.01 Micro-Lot Drill to Funded Capital Allocation",
    caption:
      "Structured 4-term progression transforming single-screen beginners into AI-audited, rule-certified prop-firm evaluation candidates.",
    scrimGradient:
      "linear-gradient(to top, rgba(6, 14, 28, 0.92) 0%, rgba(10, 20, 38, 0.64) 28%, rgba(10, 20, 38, 0.14) 52%, transparent 72%)",
    accentColor: "#60A5FA",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Before and after real trading desk progression from a single beginner laptop chart to a multi-screen institutional prop-firm evaluation setup",
    splitMedia: {
      leftImageUrl: "/images/programs/foundations-chart-study.jpg",
      leftAlt:
        "Term 1 trader single laptop displaying a foundational market structure chart on a study desk",
      leftTag: "Term 1 · 0.01 Demo",
      rightImageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
      rightAlt:
        "Term 4 multi-screen prop-firm workstation with candlestick telemetry, tablet confirmation, and 60-day audited ledger",
      rightTag: "PRO-401 · Prop-Ready",
    },
  },
  {
    id: "real-lifestyle-cars-mansions",
    kicker: "5+ Years of Alumni Outcomes · Est. 2021",
    title: "Long-Term Capital Growth Built on Institutional Discipline",
    caption:
      "Five years of verified community milestones achieved through patience, Monte Carlo risk math, and funded-account consistency.",
    scrimGradient:
      "linear-gradient(to top, rgba(22, 16, 11, 0.90) 0%, rgba(28, 21, 14, 0.58) 26%, rgba(28, 21, 14, 0.10) 50%, transparent 70%)",
    accentColor: "#FBBF24",
    imageUrl: "/images/hero-carousel/luxury-cars-mansion.jpg",
    imagePosition: "object-[center_22%]",
    alt: "Senior academy alumni standing outside a modern stone-and-glass residence representing multi-year trading discipline",
  },
] as const;
