import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import { PortfolioMediaCarousel } from "@/components/portfolio/portfolio-media-carousel";
import { EventsPortfolioGrid } from "@/components/portfolio/events-portfolio-grid";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  EVENTS_MEDIA_SLIDES,
  EVENTS_PORTFOLIO_ITEMS,
} from "@/content/events-portfolio";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Event Formats",
  description: `Inside our signature international trading summits, drawdown clinics, and open-mic ledger audits at ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default async function EventFormatsPage() {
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
            { label: "Event Formats" },
          ]}
          backHref="/events"
          backLabel="All events"
          title="Signature Event Formats"
          description="Explore our recurring hybrid summits, prop-evaluation math clinics, and live trade ledger audits."
          actions={
            <Link
              href="/events/sponsorships"
              className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
            >
              Sponsor a Format
            </Link>
          }
        />

        <div className="space-y-16">
          <PortfolioMediaCarousel
            slides={EVENTS_MEDIA_SLIDES}
            ariaLabel="Global trading event and rebrand highlights carousel"
            compact
          />

          <EventsPortfolioGrid items={EVENTS_PORTFOLIO_ITEMS.slice(0, 3)} />
        </div>
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
