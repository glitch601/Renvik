import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Handshake,
  MapPin,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { auth } from "@/lib/auth";
import {
  getActiveContactChannels,
  getPublishedManagedEvents,
} from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { TradingSymbolTicker } from "@/components/portfolio/trading-symbol-ticker";
import {
  HeroKineticHeadline,
  TextCarouselBanner,
} from "@/components/portfolio/text-carousel-banner";
import { PortfolioMediaCarousel } from "@/components/portfolio/portfolio-media-carousel";
import { EventsPortfolioGrid } from "@/components/portfolio/events-portfolio-grid";
import { EventImageGallery } from "@/components/event-image-gallery";
import { PropFirmPartnerDeck } from "@/components/portfolio/prop-firm-partner-deck";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  EVENTS_CAROUSEL_QUOTES,
  EVENTS_HERO_PHRASES,
  EVENTS_MEDIA_SLIDES,
  EVENTS_PARTNER_METRICS,
  EVENTS_PARTNER_TIERS,
  EVENTS_PARTNER_WHY,
  EVENTS_PORTFOLIO_ITEMS,
} from "@/content/events-portfolio";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Events Portfolio & Prop-Firm Sponsorships",
  description: `Explore live Nairobi trading workshops, Q&A sessions, youth networking mixers, and prop-firm sponsorship opportunities hosted by ${BRAND_NAME} in Kenya.`,
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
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

      <main className="w-full py-8 sm:py-10">
        {/* 1. Split Hero + Featured Visual Event Reel Row */}
        <section id="events-reel" className="scroll-mt-20 px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center xl:gap-10">
            {/* Left Column: Editorial Hero (blended directly with page background) */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Kenya Trading Events Portfolio
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--input)",
                    color: "var(--muted)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <MapPin
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--status)" }}
                    aria-hidden="true"
                  />
                  Nairobi &bull; Mombasa &bull; Kisumu &bull; Nationwide Live
                </span>
              </div>

              <h1
                className="font-heading mt-4 mb-0 font-extrabold tracking-[-0.03em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(28px, 3.4vw, 44px)",
                  lineHeight: 1.08,
                }}
              >
                Where Kenyan Youths Master Markets, Ask Bold Questions &amp;
                Build Real Trading Networks
              </h1>

              <HeroKineticHeadline phrases={EVENTS_HERO_PHRASES} />

              <p
                className="mt-4 mb-0 max-w-[60ch] text-[15px] leading-[1.7]"
                style={{ color: "var(--muted)" }}
              >
                Inside our Nairobi conference rooms and nationwide chart labs,
                ambitious young traders step away from noisy signal groups into
                disciplined market structure, honest after-session Q&amp;A,
                genuine peer networking, and direct interaction with global
                trading &amp; prop-firm partners.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/auth#signup"
                  className="btn-primary h-11 px-5 text-[14px] no-underline"
                >
                  Reserve Free Event Seat
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#prop-firm-partnerships"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline"
                >
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                  Prop-Firm Sponsorships &amp; Adverts
                </a>
                <Link
                  href="/programs"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline"
                >
                  View Programs Portfolio
                </Link>
              </div>

              {/* Blended Quick Proof Stats */}
              <div
                className="mt-7 grid grid-cols-2 gap-x-5 gap-y-4 pt-5 sm:grid-cols-4"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                {[
                  {
                    value: "4,800+",
                    label: "Youth Traders Reached",
                    accent: "var(--label)",
                  },
                  {
                    value: "42+",
                    label: "Nairobi & Regional Events",
                    accent: "var(--status)",
                  },
                  {
                    value: "60 min",
                    label: "Open Q&A Every Event",
                    accent: "#34D399",
                  },
                  {
                    value: "100%",
                    label: "Education-First Standards",
                    accent: "var(--label)",
                  },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p
                      className="font-heading m-0 text-[22px] font-extrabold tracking-[-0.03em] sm:text-[24px]"
                      style={{ color: stat.accent }}
                    >
                      {stat.value}
                    </p>
                    <p
                      className="mt-0.5 mb-0 text-[11.5px] leading-[1.35] font-semibold"
                      style={{ color: "var(--muted)" }}
                    >
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <p
                className="mt-4 mb-0 flex items-center gap-2 text-[12.5px]"
                style={{ color: "var(--muted)" }}
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#34D399]"
                  aria-hidden="true"
                />
                <span>
                  Strictly educational &bull; Zero trade signals &bull; Built
                  for disciplined risk management &amp; prop-firm readiness.
                </span>
              </p>
            </div>

            {/* Right Column: Featured Interactive Event Photo Portfolio Carousel */}
            <div className="space-y-3 lg:col-span-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p
                    className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--label)" }}
                  >
                    Visual Event Reel &bull; Real Session Photography
                  </p>
                  <h2
                    className="font-heading mt-1 mb-0 text-[20px] font-extrabold tracking-[-0.02em] sm:text-[22px]"
                    style={{ color: "var(--text)" }}
                  >
                    Inside the Room: Sessions, Q&amp;A &amp; Community
                  </h2>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  <Users
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                  Use arrows or thumbnails
                </span>
              </div>

              <PortfolioMediaCarousel
                slides={EVENTS_MEDIA_SLIDES}
                ariaLabel="Kenya trading event highlights carousel"
                compact
              />
            </div>
          </div>
        </section>

        <div className="my-10 sm:my-12">
          <TradingSymbolTicker showTopBorder />
        </div>

        <div className="w-full space-y-14 px-4 sm:space-y-18 sm:px-6 lg:px-8 xl:px-10">
        {/* 2. Rotating Kinetic Text Carousel Banner */}
        <TextCarouselBanner
          eyebrow="Trading Ethos & Community Voice"
          slides={EVENTS_CAROUSEL_QUOTES}
        />

        {/* 3. Live Admin-Scheduled Events & Clinics */}
        {managedEvents.length > 0 ? (
          <section
            id="upcoming-events"
            aria-labelledby="upcoming-events-heading"
            className="scroll-mt-20 space-y-6"
          >
            <div className="max-w-[70ch]">
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--status)" }}
              >
                Live Schedule &bull; Admin Updated
              </p>
              <h2
                id="upcoming-events-heading"
                className="font-heading mt-2 mb-1.5 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[30px]"
                style={{ color: "var(--text)" }}
              >
                Upcoming Trading Events &amp; Workshops
              </h2>
              <p
                className="m-0 text-[14px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                Reserve your spot or join the dedicated Telegram alerts channel
                for venue check-in and Q&amp;A updates.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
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
                      <h3
                        className="font-heading mt-1 mb-2 text-[17.5px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {ev.title}
                      </h3>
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
          </section>
        ) : null}

        {/* 4. Three Alternating Signature Event Articles */}
        <EventsPortfolioGrid items={EVENTS_PORTFOLIO_ITEMS.slice(0, 3)} />

        {/* 5. Prop-Firm Sponsorships, Adverts & Community Interaction Prospectus */}
        <PropFirmPartnerDeck
          sectionId="prop-firm-partnerships"
          context="events"
          eyebrow="Commercial & Sponsorship Prospectus"
          title="Partner With Kenya's Most Disciplined Youth Trading Events"
          subtitle={`Global and regional trading prop firms, brokers, and fintech platforms partner with ${BRAND_NAME} to connect directly with high-intent East African traders through flagship Nairobi stages, transparent risk-desk Q&A panels, live demo challenges, and high-trust digital placements.`}
          metrics={EVENTS_PARTNER_METRICS}
          tiers={EVENTS_PARTNER_TIERS}
          whyPartnerPoints={EVENTS_PARTNER_WHY}
        />
        </div>
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
