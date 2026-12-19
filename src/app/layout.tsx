import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AliveTradingBackground } from "@/components/alive-trading-background";
import { SystemRouteLoader } from "@/components/system-loader";
import {
  APP_URL,
  BRAND_NAME,
  SEO_KEYWORDS,
  getSiteDescription,
  getSiteTitle,
} from "@/lib/brand";
import { EVENT_SUMMARIES, PROGRAM_SUMMARIES } from "@/content/landing";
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
  category: "Finance Education",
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
    locale: "en_KE",
    url: "/",
    siteName: BRAND_NAME,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${BRAND_NAME} — Institutional Forex & Prop-Firm Trading Academy in Kenya`,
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
      url: APP_URL,
      logo: `${APP_URL}/images/renvik-logo-dark.png`,
      description:
        "Institutional trading academy in Kenya delivering structured forex programs, risk management curricula, Nairobi workshops, and prop-firm evaluation preparation. Educational only — no signals or financial advice.",
      areaServed: [
        { "@type": "Country", name: "Kenya" },
        { "@type": "Place", name: "East Africa" },
      ],
      knowsAbout: [
        "Forex Trading Education",
        "Risk Management in Trading",
        "Proprietary Trading Firm Evaluation Readiness",
        "Market Structure Analysis",
        "Financial Markets Curriculum",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      url: APP_URL,
      name: BRAND_NAME,
      inLanguage: "en-KE",
      publisher: {
        "@id": `${APP_URL}/#organization`,
      },
    },
    {
      "@type": "ItemList",
      "@id": `${APP_URL}/#programs`,
      name: `${BRAND_NAME} Trading Programs`,
      itemListElement: PROGRAM_SUMMARIES.map((program, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Course",
          name: program.title,
          description: program.tagline,
          educationalLevel: program.level,
          courseCode: program.code,
          provider: {
            "@id": `${APP_URL}/#organization`,
          },
        },
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${APP_URL}/#events`,
      name: `${BRAND_NAME} Upcoming Trading Events`,
      itemListElement: EVENT_SUMMARIES.map((ev, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "EducationEvent",
          name: ev.title,
          eventAttendanceMode:
            ev.format === "Live Online"
              ? "https://schema.org/OnlineEventAttendanceMode"
              : ev.format === "Nairobi Campus"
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
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-KE"
      className={`${inter.variable} ${manrope.variable}`}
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
