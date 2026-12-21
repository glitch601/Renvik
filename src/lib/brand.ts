/**
 * OFFICIAL SYSTEM-WIDE BRAND IDENTITY RULE:
 * The exact brand and trademark spelling across the entire system is:
 *   - Display / Prose Name: "The Trader's Guild"
 *   - Uppercase Trademark Lockup: "THE TRADER'S GUILD™"
 * Always preserve exact spelling: "THE", possessive "Trader's", and "Guild" (G-U-I-L-D).
 */
export const BRAND_NAME =
  process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "The Trader's Guild";

export const BRAND_TRADEMARK_UPPER = "THE TRADER'S GUILD";

export const BRAND_DOMAIN =
  process.env.NEXT_PUBLIC_BRAND_DOMAIN?.trim() || "thetradersgulid.com";

export const BRAND_EMAILS = {
  /** Main company & executive administrative inbox */
  main: process.env.NEXT_PUBLIC_MAIN_EMAIL?.trim() || `info@${BRAND_DOMAIN}`,
  /** Student support & verification reply-to inbox */
  support:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || `support@${BRAND_DOMAIN}`,
  /** Automated website system, OTP & transactional sender */
  web: process.env.NEXT_PUBLIC_WEB_EMAIL?.trim() || `web@${BRAND_DOMAIN}`,
  /** Marketing, prop-firm partnerships & sponsorships desk */
  marketing:
    process.env.NEXT_PUBLIC_MARKETING_EMAIL?.trim() ||
    `marketing@${BRAND_DOMAIN}`,
} as const;

export const PRIMARY_TELEGRAM_URL =
  process.env.NEXT_PUBLIC_PRIMARY_TELEGRAM_URL?.trim() ||
  "https://t.me/thetradersgulid_community";

export const LEGACY_BRAND_NAME = "African School of Forex";
export const FOUNDING_YEAR = 2021;
export const REBRAND_YEAR = 2026;

export const BRAND_ASSETS = {
  markDark: "/images/renvik-mark-dark.png",
  markLight: "/images/renvik-mark-light.png",
} as const;

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || `https://${BRAND_DOMAIN}`;

export const CURRENT_TERMS_VERSION =
  process.env.CURRENT_TERMS_VERSION?.trim() || "2026-01";

/**
 * High-intent global SEO & Generative Engine Optimization (GEO / AI Search) keywords
 * targeting proprietary trading firms, B2B sponsorship directors, funded-account
 * candidates, and institutional-grade retail traders worldwide.
 */
export const SEO_KEYWORDS: string[] = [
  "The Trader's Guild",
  "THE TRADER'S GUILD trading academy",
  "international prop firm trading academy",
  "funded trader sponsorship programs",
  "proprietary trading firm education partner",
  "institutional forex trading education",
  "prop firm talent incubation and scouting",
  "how to pass a prop firm challenge course",
  "B2B prop firm cohort sponsorship",
  "one-phase and two-step prop firm evaluation prep",
  "funded account risk management training",
  "interbank liquidity and order flow trading academy",
  "smart money concepts institutional market structure",
  "MT5 and cTrader prop firm readiness",
  "AI-assisted trade journal and drawdown analytics",
  "maximum daily and trailing drawdown governance",
  "backed trader incubation roadmap",
  "global forex and indices mentorship program",
  "quantitative position sizing and R-multiple lab",
  "African School of Forex rebrand The Trader's Guild",
  "The Trader's Guild global trading institution",
  "verified 60-day audited trader performance ledger",
  "prop firm challenge scholarship programs",
  "institutional price action and macro liquidity course",
  "FundedNext official partner and brand ambassador",
  "Deriv official partner and brand ambassador",
  "100000 traders mentored across Africa",
  "100000 traders mentored globally",
  "The Trader's Guild student testimonials and reviews",
  "funded trader mentorship success stories",
];

/**
 * Builds the homepage title keeping it <= 65 characters for optimal Google SERP & AI citation display.
 */
export function getSiteTitle(): string {
  const full = `${BRAND_NAME} | Global Prop-Firm & Institutional Trading Academy`;
  if (full.length <= 65) {
    return full;
  }
  const compact = `Global Prop-Firm & Forex Trading Academy | ${BRAND_NAME}`;
  if (compact.length <= 65) {
    return compact;
  }
  return "Global Institutional Forex & Prop-Firm Trading Academy";
}

/**
 * Builds the homepage meta description keeping it <= 160 characters with top commercial & AI-search entities.
 */
export function getSiteDescription(): string {
  const full = `${BRAND_NAME} (formerly ${LEGACY_BRAND_NAME}, est. ${FOUNDING_YEAR}) is a global trading academy for AI-audited risk labs, funded trader prep & prop-firm sponsorships.`;
  if (full.length <= 160) {
    return full;
  }
  return "Global institutional trading academy (est. 2021) delivering AI-assisted risk governance, funded trader incubation, and B2B prop-firm sponsorship pipelines.";
}
