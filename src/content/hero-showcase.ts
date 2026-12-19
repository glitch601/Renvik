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
    kicker: "XAU/USD · BTC/USD · Closed Profits",
    title: "Gold, Bitcoin & Real Trade Profits",
    caption:
      "XAU/USD +$3,480 · BTC/USD +$4,150 · Disciplined 1:3 R:R setups from live market execution.",
    scrimGradient:
      "linear-gradient(to top, rgba(6, 16, 26, 0.90) 0%, rgba(8, 22, 34, 0.62) 26%, rgba(8, 22, 34, 0.14) 50%, transparent 70%)",
    accentColor: "#34D399",
    imageUrl: "/images/hero-carousel/charts-gold-btc-profits.jpg",
    imagePosition: "object-center",
    alt: "Dual-monitor trading office workstation displaying XAU/USD gold candlestick chart, BTC/USD bitcoin chart, and green closed trade profits",
  },
  {
    id: "kenya-nairobi-events",
    kicker: "Nairobi Live Workshop · Westlands, Kenya",
    title: "Institutional Risk & Market Structure Seminar",
    caption:
      "Sat, May 16 · 09:30–13:30 EAT · Westlands Campus, Nairobi · 46/60 Seats · Live Chart Breakdown & Q&A.",
    scrimGradient:
      "linear-gradient(to top, rgba(10, 18, 34, 0.90) 0%, rgba(14, 24, 44, 0.60) 26%, rgba(14, 24, 44, 0.12) 50%, transparent 70%)",
    accentColor: "#38BDF8",
    imageUrl: "/images/hero-carousel/kenya-nairobi-event.jpg",
    imagePosition: "object-center",
    alt: "Young Kenyan traders seated with laptops and notebooks inside a bright Westlands Nairobi conference hall watching a live candlestick chart presentation",
  },
  {
    id: "first-trade-level-up",
    kicker: "First Trade → Leveled Up Desk",
    title: "From Your First 0.01 Lot Trade to Funded Mastery",
    caption:
      "Day 1 single-laptop demo drills evolving through 1% risk discipline into a multi-screen institutional desk.",
    scrimGradient:
      "linear-gradient(to top, rgba(6, 14, 28, 0.92) 0%, rgba(10, 20, 38, 0.64) 28%, rgba(10, 20, 38, 0.14) 52%, transparent 72%)",
    accentColor: "#60A5FA",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imagePosition: "object-center",
    alt: "Before and after real trading desk progression from a single beginner laptop chart to a multi-screen institutional evaluation setup",
    splitMedia: {
      leftImageUrl: "/images/programs/foundations-chart-study.jpg",
      leftAlt:
        "Beginner trader single laptop displaying a first starter price chart on a study desk",
      leftTag: "First Trade · Day 1",
      rightImageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
      rightAlt:
        "Leveled-up multi-screen trading workstation with candlestick charts, tablet confirmation, and structured journal",
      rightTag: "Leveled Up · Pro Desk",
    },
  },
  {
    id: "real-lifestyle-cars-mansions",
    kicker: "Discipline on the Charts · Freedom Beyond",
    title: "Real Results Built Through Consistency",
    caption:
      "Modern Nairobi estate lifestyle unlocked through patience, structured risk math, and long-term execution.",
    scrimGradient:
      "linear-gradient(to top, rgba(22, 16, 11, 0.90) 0%, rgba(28, 21, 14, 0.58) 26%, rgba(28, 21, 14, 0.10) 50%, transparent 70%)",
    accentColor: "#FBBF24",
    imageUrl: "/images/hero-carousel/luxury-cars-mansion.jpg",
    imagePosition: "object-[center_22%]",
    alt: "Three sharp-dressed young Kenyan men standing outside a modern luxury stone-and-glass mansion beside a black Mercedes-AMG G-Class and white Porsche 911",
  },
] as const;
