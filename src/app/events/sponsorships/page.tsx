import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import { PropFirmPartnerDeck } from "@/components/portfolio/prop-firm-partner-deck";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  EVENTS_PARTNER_METRICS,
  EVENTS_PARTNER_TIERS,
  EVENTS_PARTNER_WHY,
} from "@/content/events-portfolio";
import { BRAND_NAME, FOUNDING_YEAR } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Prop-Firm Sponsorships & Media Kit",
  description: `Sponsor international trading summits, risk clinics, and global trader activations with ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default async function SponsorshipsPage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PageBreadcrumbHeader
          breadcrumbs={[
            { label: "Events", href: "/events" },
            { label: "Sponsorships" },
          ]}
          backHref="/events"
          backLabel="All events"
          title="Prop-Firm Sponsorships & Partnerships"
          description={`Partner with ${BRAND_NAME} (est. ${FOUNDING_YEAR}) to reach 18,400+ traders across 38+ countries through hybrid summits, clinics, and tracked campaigns.`}
        />

        <PropFirmPartnerDeck
          sectionId="prop-firm-partnerships"
          context="events"
          eyebrow="Global B2B Sponsorship Prospectus"
          title="Sponsor International Trading Summits & AI Risk Clinics"
          subtitle={`Leading proprietary trading firms, liquidity providers, and trading fintechs partner with ${BRAND_NAME} to engage verified traders through hybrid keynotes, risk-officer AMAs, drawdown competitions, and UTM-tracked portal placements.`}
          metrics={EVENTS_PARTNER_METRICS}
          tiers={EVENTS_PARTNER_TIERS}
          whyPartnerPoints={EVENTS_PARTNER_WHY}
        />
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
