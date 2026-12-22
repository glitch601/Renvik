import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Send } from "lucide-react";
import { auth } from "@/lib/auth";
import {
  getActiveContactChannels,
  getPublishedManagedEvents,
} from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import { EventImageGallery } from "@/components/event-image-gallery";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Upcoming Events",
  description: `Upcoming international trading events, workshops, and live broadcasts at ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default async function UpcomingEventsPage() {
  const [session, managedEvents, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getPublishedManagedEvents(),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PageBreadcrumbHeader
          breadcrumbs={[
            { label: "Events", href: "/events" },
            { label: "Upcoming Schedule" },
          ]}
          backHref="/events"
          backLabel="All events"
          title="Upcoming Events & Broadcasts"
          description="Reserve your seat for scheduled summits, clinics, and multi-timezone live sessions."
          actions={
            <Link
              href={isSignedIn ? "/dashboard" : "/auth#signup"}
              className="btn-primary h-10 px-5 text-[13.5px] no-underline"
            >
              <span>{isSignedIn ? "Open Dashboard" : "Reserve Free Seat"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {managedEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {managedEvents.map((ev) => (
              <article
                key={ev.id}
                className="glass-card flex flex-col overflow-hidden sm:flex-row"
              >
                <EventImageGallery
                  title={ev.title}
                  badge={ev.badge}
                  coverUrl={ev.imageUrl}
                  galleryImages={ev.galleryImages}
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p
                      className="m-0 text-[11px] font-bold uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      {ev.category} &bull; {ev.attendance}
                    </p>
                    <h2
                      className="font-editorial mt-1 mb-2 text-[17.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {ev.title}
                    </h2>
                    <p
                      className="m-0 flex items-center gap-1.5 text-[12.5px] font-medium"
                      style={{ color: "var(--text)" }}
                    >
                      <Clock
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: "var(--status)" }}
                        aria-hidden="true"
                      />
                      <span>{ev.schedule}</span>
                    </p>
                    <p
                      className="mt-1 mb-0 flex items-center gap-1.5 text-[12.5px]"
                      style={{ color: "var(--muted)" }}
                    >
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: "var(--label)" }}
                        aria-hidden="true"
                      />
                      <span>{ev.venue}</span>
                    </p>
                    <p
                      className="mt-2.5 mb-0 text-[13px] leading-[1.55]"
                      style={{ color: "var(--muted)" }}
                    >
                      {ev.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={isSignedIn ? "/dashboard" : "/auth#signup"}
                      className="btn-primary h-9 px-3.5 text-[12.5px] no-underline"
                    >
                      {isSignedIn ? "Open Dashboard" : "Reserve Free Seat"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {ev.telegramUrl ? (
                      <a
                        href={ev.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary h-9 px-3.5 text-[12.5px] no-underline"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Telegram Updates</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="glass-card p-10 text-center">
            <h2
              className="font-editorial m-0 text-[19px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              No upcoming events posted yet
            </h2>
            <p
              className="mx-auto mt-2 mb-6 max-w-[46ch] text-[14px]"
              style={{ color: "var(--muted)" }}
            >
              New dates are added regularly. Browse our recurring event formats
              or explore past summits in the meantime.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/events/formats"
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                Explore Event Formats
              </Link>
              <Link
                href="/events/archive"
                className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
              >
                View Past Archive
              </Link>
            </div>
          </div>
        )}
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
