export const BRAND_NAME =
  process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Renvik Labs";

export const BRAND_ASSETS = {
  logoDark: "/images/renvik-logo-dark.png",
  logoLight: "/images/renvik-logo-light.png",
  markDark: "/images/renvik-mark-dark.png",
  markLight: "/images/renvik-mark-light.png",
} as const;

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

export const CURRENT_TERMS_VERSION =
  process.env.CURRENT_TERMS_VERSION?.trim() || "2026-01";

/**
 * High-ranking SEO keywords targeting students, proprietary trading firms,
 * institutional partners, and fintech/education investors in Kenya & East Africa.
 */
export const SEO_KEYWORDS: string[] = [
  "forex trading academy Kenya",
  "best forex trading academy in Kenya",
  "trading school Nairobi",
  "forex trading school Nairobi",
  "prop firm trading education",
  "proprietary trading firm training",
  "how to pass prop firm challenges",
  "funded trader preparation program",
  "funded trading account Kenya",
  "institutional trading academy East Africa",
  "forex trading course Kenya",
  "risk management in trading",
  "prop firm risk management training",
  "trading workshops Nairobi",
  "Nairobi forex workshops",
  "financial markets education Kenya",
  "learn forex trading for beginners Kenya",
  "trading curriculum and certification",
  "trading events Kenya",
  "structured trading programs",
  "forex mentorship Nairobi",
  "trade journal and position sizing",
];

/**
 * Builds the homepage title keeping it <= 65 characters for optimal Google SERP display.
 */
export function getSiteTitle(): string {
  const full = `${BRAND_NAME} | Forex & Prop-Firm Trading Academy Kenya`;
  if (full.length <= 65) {
    return full;
  }
  const compact = `Forex & Prop-Firm Trading Academy Kenya | ${BRAND_NAME}`;
  if (compact.length <= 65) {
    return compact;
  }
  return "Institutional Forex & Prop-Firm Trading Academy Kenya";
}

/**
 * Builds the homepage meta description keeping it <= 160 characters with top keywords.
 */
export function getSiteDescription(): string {
  const full = `${BRAND_NAME} is Kenya's structured trading academy for forex programs, Nairobi events & prop-firm risk readiness. Built for students, prop firms & partners.`;
  if (full.length <= 160) {
    return full;
  }
  return "Structured trading academy in Kenya offering forex programs, Nairobi workshops, and prop-firm risk management education for students, prop firms, and partners.";
}
