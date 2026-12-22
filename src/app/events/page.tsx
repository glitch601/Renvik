import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  Handshake,
  History,
  Layers,
} from "lucide-react";
import { auth } from "@/lib/auth";
import {
  getActiveContactChannels,
  getPublishedManagedEvents,
} from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import {
  HostedEventsCarousel,
  type HostedEventSlide,
} from "@/components/portfolio/hosted-events-carousel";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import {
  EVENTS_PARTNER_TIERS,
  EVENTS_PORTFOLIO_ITEMS,
} from "@/content/events-portfolio";
import { PAST_ARCHIVE_EVENTS } from "@/content/landing";
import { BRAND_NAME, FOUNDING_YEAR } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Events",
  description: `Explore upcoming trading events, signature summit formats, the ${FOUNDING_YEAR}–2026 archive, and prop-firm sponsorships at ${BRAND_NAME}.`,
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

  const categories = [
    {
      href: "/events/upcoming",
      label: "Upcoming Schedule",
      meta:
        managedEvents.length > 0
          ? `${managedEvents.length} scheduled`
          : "Live calendar",
      description:
        "View published international summits, live sessions, venues, and seat reservation links.",
      icon: CalendarClock,
      cta: "View schedule",
    },
    {
      href: "/events/formats",
      label: "Event Formats",
      meta: `${EVENTS_PORTFOLIO_ITEMS.length} signature formats`,
      description:
        "Explore our hybrid execution summits, drawdown clinics, and open-mic ledger audits with photos.",
      icon: Layers,
      cta: "Explore formats",
    },
    {
      href: "/events/archive",
      label: "Past Archive & Rebrand",
      meta: `${PAST_ARCHIVE_EVENTS.length} landmark records`,
      description: `Documented events since ${FOUNDING_YEAR}, including our October 2025 global rebrand into ${BRAND_NAME}.`,
      icon: History,
      cta: "Browse archive",
    },
    {
      href: "/events/sponsorships",
      label: "Prop-Firm Sponsorships",
      meta: `${EVENTS_PARTNER_TIERS.length} partner tiers`,
      description:
        "Audience metrics, sponsorship activation tiers, deliverables, and B2B media kit inquiries.",
      icon: Handshake,
      cta: "View prospectus",
    },
  ];

  const hostedEvents: HostedEventSlide[] = [
    {
      id: "oct-2025-asf-to-traders-guild-rebrand-summit",
      spineTitle: "Rebrand",
      spineSubtitle: "Global Evolution Summit",
      spineBadge: "Landmark",
      locationShort: "Global Hall",
      dateShort: "Oct 2025",
      eraShort: "Keynote",
      formatShort: "Hybrid",
      stats: [
        { value: "340", label: "Seated Delegates" },
        { value: "2.9K+", label: "Live Stream" },
        { value: "31", label: "Countries" },
      ],
      title:
        "Global Evolution Summit: Official Transition into The Trader's Guild",
      imageUrl: "/images/events/nairobi-hall-session.jpg",
      imageAlt:
        "Packed auditorium of traders attending the October 2025 global rebrand summit",
      imagePosition: "object-center",
      href: "/events/archive#oct-2025-asf-to-traders-guild-rebrand-summit",
    },
    {
      id: "nov-2026-global-prop-ai-telemetry-symposium",
      spineTitle: "FinTech",
      spineSubtitle: "AI Telemetry Symposium",
      spineBadge: "Q4 2026",
      locationShort: "LDN / DXB",
      dateShort: "Nov 2026",
      eraShort: "AI Lab",
      formatShort: "Prop Risk",
      stats: [
        { value: "1.85K+", label: "Verified Traders" },
        { value: "22", label: "Scholarships" },
        { value: "91%", label: "Compliance" },
      ],
      title:
        "Global Prop-Firm Drawdown Governance & AI Execution Telemetry Symposium",
      imageUrl: "/images/events/speaker-qa-mic.jpg",
      imageAlt:
        "Keynote risk officer speaking during the November 2026 AI Telemetry Symposium",
      imagePosition: "object-top",
      href: "/events/archive#nov-2026-global-prop-ai-telemetry-symposium",
    },
    {
      id: "may-2026-institutional-orderflow-summit",
      spineTitle: "OrderFlow",
      spineSubtitle: "Cross-Continent Clinic",
      spineBadge: "Q2 2026",
      locationShort: "Hybrid Hub",
      dateShort: "May 2026",
      eraShort: "Liquidity",
      formatShort: "Summit",
      stats: [
        { value: "280", label: "In-Hall" },
        { value: "1.42K", label: "Online Viewers" },
        { value: "14 hrs", label: "Live Labs" },
      ],
      title:
        "Cross-Continent Institutional Order Flow, XAU/USD Liquidity & Desk Audit",
      imageUrl: "/images/events/session-workshop.jpg",
      imageAlt:
        "Traders collaborating on laptops during the May 2026 Order Flow Workshop",
      imagePosition: "object-center",
      href: "/events/archive#may-2026-institutional-orderflow-summit",
    },
    {
      id: "aug-2024-legacy-asf-capital-preservation-forum",
      spineTitle: "Heritage",
      spineSubtitle: "Capital Preservation Forum",
      spineBadge: "ASF Era",
      locationShort: "Regional",
      dateShort: "Aug 2024",
      eraShort: "4th Annual",
      formatShort: "Forum",
      stats: [
        { value: "260", label: "Seated" },
        { value: "1.1K", label: "Online" },
        { value: "60d", label: "Audit Standard" },
      ],
      title:
        "4th Annual Capital Preservation & Funded-Account Readiness Forum",
      imageUrl: "/images/events/growing-community.jpg",
      imageAlt:
        "Conference delegates wearing event badges at the 2024 Capital Preservation Forum",
      imagePosition: "object-top",
      href: "/events/archive#aug-2024-legacy-asf-capital-preservation-forum",
    },
    {
      id: "ev-slide-qa",
      spineTitle: "Risk AMA",
      spineSubtitle: "Open-Mic Rulebook Audit",
      spineBadge: "Featured",
      locationShort: "Hybrid",
      dateShort: "Live Q&A",
      eraShort: "Risk Desk",
      formatShort: "Clinic",
      stats: [
        { value: "60+ min", label: "Open-Mic AMA" },
        { value: "MT5", label: "& cTrader" },
        { value: "100%", label: "Unscripted" },
      ],
      title: "Unfiltered Drawdown & Prop-Rulebook Dissections",
      imageUrl: "/images/events/after-session-qa.jpg",
      imageAlt:
        "Workshop delegates raising their hands during a live risk-desk Q&A session",
      imagePosition: "object-center",
      href: "/events/formats",
    },
    {
      id: "ev-slide-networking",
      spineTitle: "Mixers",
      spineSubtitle: "B2B Sponsor Lounge",
      spineBadge: "Partners",
      locationShort: "VIP Lounge",
      dateShort: "Quarterly",
      eraShort: "Scouting",
      formatShort: "Networking",
      stats: [
        { value: "38+", label: "Countries" },
        { value: "60-Day", label: "Ledger Review" },
        { value: "B2B", label: "Prop Desks" },
      ],
      title: "Where Global Prop-Firm Scouts Meet 60-Day Audited Traders",
      imageUrl: "/images/events/networking-mixer.jpg",
      imageAlt:
        "Trading professionals and prop-firm representatives conversing in the partner lounge",
      imagePosition: "object-top",
      href: "/events/formats",
    },
    {
      id: "youth-mentorship-clinic",
      spineTitle: "Mentorship",
      spineSubtitle: "Hands-On Floor Clinic",
      spineBadge: "Academy",
      locationShort: "In-Person",
      dateShort: "Cohort",
      eraShort: "Execution",
      formatShort: "Coaching",
      stats: [
        { value: "1:1", label: "Chart Reviews" },
        { value: "≤ 1.5%", label: "Daily Risk Cap" },
        { value: "Live", label: "Desk Audit" },
      ],
      title: "Hands-On Youth Mentorship & Execution Coaching",
      imageUrl: "/images/events/kenyan-youth-laptops.jpg",
      imageAlt:
        "Young traders working on laptops together during an in-person mentorship clinic",
      imagePosition: "object-top",
      href: "/events/formats",
    },
  ];

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main className="w-full px-4 py-10 sm:px-6 sm:py-14 lg:px-8 xl:px-10">
        {/* Minimal Page Header */}
        <header
          className="pb-8 sm:pb-10"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Events &amp; Industry Engagement
          </p>
          <div className="mt-2.5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[58ch]">
              <h1
                className="font-editorial m-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(34px, 4.4vw, 56px)",
                }}
              >
                Events, Seminars &amp;{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  Workshops.
                </em>
              </h1>
              <p
                className="mt-4 mb-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                style={{ color: "var(--muted)" }}
              >
                Engage with{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  experienced market participants, industry representatives
                </span>{" "}
                and fellow traders through{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  live seminars and workshops
                </span>
                —or explore{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  schedules, galleries and insights
                </span>{" "}
                from our previous events.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/events/upcoming"
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upcoming Events</span>
              </Link>
              <Link
                href="/events/sponsorships"
                className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
              >
                Partner With Us
              </Link>
            </div>
          </div>

          {/* Quiet Inline Facts */}
          <dl className="mt-8 mb-0 flex flex-wrap gap-x-10 gap-y-3">
            {[
              { value: "18,400+", label: "Traders reached", color: "var(--p1)" },
              { value: "68+", label: `Events since ${FOUNDING_YEAR}`, color: "var(--status)" },
              { value: "38+", label: "Countries", color: "var(--label)" },
            ].map((item) => (
              <div key={item.label} className="flex items-baseline gap-2">
                <dt
                  className="font-editorial text-[22px] font-semibold tracking-[-0.02em]"
                  style={{ color: item.color }}
                >
                  {item.value}
                </dt>
                <dd
                  className="m-0 text-[13px]"
                  style={{ color: "var(--muted)" }}
                >
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Hosted Events Carousel */}
        <HostedEventsCarousel items={hostedEvents} />

        {/* Minimal 2x2 Category Directory */}
        <section
          aria-labelledby="events-categories-heading"
          className="mt-10 pt-10"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <h2 id="events-categories-heading" className="sr-only">
            Event Categories
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="glass-card group flex flex-col justify-between p-6 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--label)] sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: "rgba(60, 215, 157, 0.12)",
                          color: "var(--label)",
                        }}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className="text-[12px] font-medium"
                        style={{ color: "var(--muted)" }}
                      >
                        {cat.meta}
                      </span>
                    </div>

                    <h3
                      className="font-editorial mt-5 mb-2 text-[20px] font-semibold tracking-[-0.02em]"
                      style={{ color: "var(--text)" }}
                    >
                      {cat.label}
                    </h3>
                    <p
                      className="m-0 text-[14px] leading-[1.6]"
                      style={{ color: "var(--muted)" }}
                    >
                      {cat.description}
                    </p>
                  </div>

                  <span
                    className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ color: "var(--label)" }}
                  >
                    <span>{cat.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
