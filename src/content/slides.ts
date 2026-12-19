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
    title: "Read the market. Grow with discipline.",
    subtitle: "Short classes that turn charts into clear, repeatable habits.",
    disclaimer: "Illustrative desk showcase. Trading carries a high risk of loss.",
    imageUrl: "/images/hero-carousel/charts-gold-btc-profits.jpg",
    imagePosition: "object-center",
    alt: "Dual-monitor trading office workstation displaying XAU/USD gold candlestick chart, BTC/USD bitcoin chart, and green closed trade profits",
  },
  {
    id: "slide-2",
    category: "trading",
    title: "Profits start with risk management.",
    subtitle:
      "Learn position sizing and stop-loss rules before you place a single trade.",
    disclaimer: "Simulated progression desk. Education only, not financial advice.",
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
    id: "slide-3",
    category: "trading",
    title: "Build skills first with live cohorts.",
    subtitle:
      "Join structured Nairobi workshops and online execution labs focused on consistency.",
    disclaimer: "Westlands Nairobi workshop & hybrid academy sessions.",
    imageUrl: "/images/hero-carousel/kenya-nairobi-event.jpg",
    imagePosition: "object-center",
    alt: "Young Kenyan traders seated with laptops and notebooks inside a bright Westlands Nairobi conference hall watching a live candlestick chart presentation",
  },
  {
    id: "slide-4",
    category: "lifestyle",
    title: "Luxury starts with discipline.",
    subtitle:
      "Meet members who turned steady habits into the lifestyles they wanted.",
    disclaimer: "Individual stories shared with consent. Results are not typical.",
    imageUrl: "/images/hero-carousel/luxury-cars-mansion.jpg",
    imagePosition: "object-[center_22%]",
    alt: "Three sharp-dressed young Kenyan men standing outside a modern luxury stone-and-glass mansion beside a black Mercedes-AMG G-Class and white Porsche 911",
  },
] as const;
