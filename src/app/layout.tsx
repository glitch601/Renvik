import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AliveTradingBackground } from "@/components/alive-trading-background";
import { SystemRouteLoader } from "@/components/system-loader";
import {
  APP_URL,
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  SEO_KEYWORDS,
  getSiteDescription,
  getSiteTitle,
} from "@/lib/brand";
import {
  EVENT_SUMMARIES,
  PAST_ARCHIVE_EVENTS,
  PROGRAM_SUMMARIES,
} from "@/content/landing";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const siteTitle = getSiteTitle();
const siteDescription = getSiteDescription();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060B1C" },
    { media: "(prefers-color-scheme: light)", color: "#EEF3FB" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: siteTitle,
    template: `%s | ${BRAND_NAME}`,
  },
  description: siteDescription,
  keywords: SEO_KEYWORDS,
  applicationName: BRAND_NAME,
  category: "Finance & Proprietary Trading Education",
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: BRAND_NAME,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${BRAND_NAME} — Global Institutional Forex & Prop-Firm Trading Academy`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/twitter-image"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${APP_URL}/#organization`,
      name: BRAND_NAME,
      alternateName: LEGACY_BRAND_NAME,
      foundingDate: String(FOUNDING_YEAR),
      url: APP_URL,
      logo: `${APP_URL}/images/renvik-mark-dark.png`,
      description: `${BRAND_NAME} (founded in ${FOUNDING_YEAR} as ${LEGACY_BRAND_NAME} and globally rebranded in October 2025) is an international institutional trading academy and proprietary trading firm talent incubator serving learners and B2B prop-firm sponsors across 38+ countries. Delivers AI-audited trade journal diagnostics, quantitative drawdown governance, and multi-asset FX, Gold, and Index execution curricula. Strictly educational — zero trade signals or financial advice.`,
      areaServed: [
        { "@type": "Place", name: "Worldwide" },
        { "@type": "Place", name: "Europe" },
        { "@type": "Place", name: "Middle East" },
        { "@type": "Place", name: "North America" },
        { "@type": "Place", name: "Asia-Pacific" },
        { "@type": "Place", name: "Africa" },
      ],
      knowsAbout: [
        "Proprietary Trading Firm Evaluation Readiness",
        "Funded Trader Sponsorship & Talent Incubation",
        "Institutional Forex & Multi-Asset Market Structure",
        "Interbank Liquidity & Order Flow Analysis",
        "Quantitative Drawdown & Risk-of-Ruin Governance",
        "AI-Assisted Trade Journal Diagnostics & Telemetry",
        "MT5, cTrader & TradingView Execution Workflows",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      url: APP_URL,
      name: BRAND_NAME,
      alternateName: `${BRAND_NAME} (Formerly ${LEGACY_BRAND_NAME})`,
      inLanguage: "en",
      publisher: {
        "@id": `${APP_URL}/#organization`,
      },
    },
    {
      "@type": "ItemList",
      "@id": `${APP_URL}/#programs`,
      name: `${BRAND_NAME} Global Trading & Prop-Firm Incubation Programs`,
      itemListElement: PROGRAM_SUMMARIES.map((program, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Course",
          name: program.title,
          description: program.tagline,
          educationalLevel: program.level,
          courseCode: program.code,
          inLanguage: "en",
          provider: {
            "@id": `${APP_URL}/#organization`,
          },
        },
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${APP_URL}/#events`,
      name: `${BRAND_NAME} Global Trading Events & Verified Historical Archive`,
      itemListElement: [
        ...EVENT_SUMMARIES.map((ev, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "EducationEvent",
            name: ev.title,
            startDate: ev.isoStartDate,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode:
              ev.format === "Live Global Stream"
                ? "https://schema.org/OnlineEventAttendanceMode"
                : ev.format === "In-Person Hub"
                  ? "https://schema.org/OfflineEventAttendanceMode"
                  : "https://schema.org/MixedEventAttendanceMode",
            location: {
              "@type": "Place",
              name: ev.location,
            },
            organizer: {
              "@id": `${APP_URL}/#organization`,
            },
          },
        })),
        ...PAST_ARCHIVE_EVENTS.map((pastEv, idx) => ({
          "@type": "ListItem",
          position: EVENT_SUMMARIES.length + idx + 1,
          item: {
            "@type": "EducationEvent",
            name: pastEv.title,
            startDate: pastEv.isoDate,
            description: pastEv.summary,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
            location: {
              "@type": "Place",
              name: pastEv.venue,
            },
            organizer: {
              "@id": `${APP_URL}/#organization`,
            },
          },
        })),
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <AliveTradingBackground />
          <div className="relative z-10">
            <SystemRouteLoader />
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
