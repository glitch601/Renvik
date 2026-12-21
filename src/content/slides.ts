import type { HeroShowcaseSplitMedia } from "@/content/hero-showcase";

export interface HeroSlide {
  id: string;
  category: "trading" | "lifestyle";
  title: string;
  subtitle: string;
  disclaimer: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  splitMedia?: HeroShowcaseSplitMedia;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "slide-1",
    category: "trading",
    title: "Institutional order flow. AI-audited discipline.",
    subtitle:
      "Global FX, Gold & Index execution labs engineered for funded-account consistency.",
    disclaimer: "Illustrative desk telemetry. Trading carries a high risk of loss.",
    imageUrl: "/images/hero-carousel/charts-gold-btc-profits.jpg",
    imagePosition: "object-center",
    alt: "Dual-monitor trading workstation displaying XAU/USD gold candlestick chart, BTC/USD bitcoin chart, and audited execution setups",
  },
  {
    id: "slide-2",
    category: "trading",
    title: "From 0.01 lot mechanics to prop-firm readiness.",
    subtitle:
      "Master Monte Carlo position sizing and ≤ 1.5% daily drawdown locks before risking live capital.",
    disclaimer: "Simulated progression desk. Education only, not financial advice.",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Before and after real trading desk progression from a single beginner laptop chart to a multi-screen institutional prop-firm setup",
    splitMedia: {
      leftImageUrl: "/images/programs/foundations-chart-study.jpg",
      leftAlt:
        "Term 1 trader single laptop displaying a starter price chart on a study desk",
      leftTag: "Term 1 · Demo Lab",
      rightImageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
      rightAlt:
        "PRO-401 multi-screen trading workstation with candlestick charts, tablet confirmation, and 60-day audited ledger",
      rightTag: "PRO-401 · Prop Desk",
    },
  },
  {
    id: "slide-3",
    category: "trading",
    title: "Est. 2021 · Evolved from African School of Forex.",
    subtitle:
      "Rebranded to The Trader's Guild in 2025 to serve 38+ countries and global prop-firm sponsors.",
    disclaimer: "Oct 2025 Global Rebrand Summit & hybrid international cohorts.",
    imageUrl: "/images/hero-carousel/kenya-nairobi-event.jpg",
    imagePosition: "object-center",
    alt: "Delegates seated with laptops and notebooks inside a conference auditorium during the October 2025 global rebrand summit",
  },
  {
    id: "slide-4",
    category: "lifestyle",
    title: "Five years of verified alumni consistency.",
    subtitle:
      "Join 18,400+ global learners building sustainable careers through risk-first execution.",
    disclaimer: "Individual alumni stories shared with consent. Results are not typical.",
    imageUrl: "/images/hero-carousel/luxury-cars-mansion.jpg",
    imagePosition: "object-[center_22%]",
    alt: "Academy alumni standing outside a modern stone-and-glass residence representing long-term disciplined consistency",
  },
] as const;
