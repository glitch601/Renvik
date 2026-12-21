import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  HelpCircle,
  LifeBuoy,
  MapPin,
  Users,
} from "lucide-react";
import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";
import { PublicContactSocialsStrip } from "@/components/contact-socials-section";
import type { PublicContactChannel } from "@/lib/contact-channels";

/* ---------------------------------------------------------------------------
   Editorial Landing Page — The Trader's Guild
   Concise executive summary; full courses, event archives, mentorship tracks,
   and partner decks live on their dedicated navbar pages.
--------------------------------------------------------------------------- */

interface ExplorePillar {
  id: string;
  need: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: LucideIcon;
}

const EXPLORE_PILLARS: readonly ExplorePillar[] = [
  {
    id: "classes",
    need: "01 · Learn the craft",
    title: "Classes & Trading Lab",
    description:
      "Free foundational lessons on market structure, liquidity, and risk math—paired with live webinars and hands-on lab drills.",
    href: "/classes",
    cta: "Explore classes",
    icon: BookOpen,
  },
  {
    id: "programs",
    need: "02 · Prop-firm & broker readiness",
    title: "Mentorship & Prop Firms",
    description:
      "Structured 12-week mentorship tracks that prepare youth and serious traders to qualify for their next prop firm or regulated brokerage.",
    href: "/classes#programs-portfolio",
    cta: "View tracks",
    icon: GraduationCap,
  },
  {
    id: "events",
    need: "03 · Live seminars & clinics",
    title: "Events & Seminars",
    description:
      "In-person workshops, risk-officer Q&As, and prop-firm scouting summits—plus full archives from over 68 past events.",
    href: "/events",
    cta: "See events & records",
    icon: CalendarDays,
  },
  {
    id: "about",
    need: "04 · Track record & partners",
    title: "About & Partners",
    description:
      "Five years of market experience since 2021, official broker and prop-firm partnerships, and stories from mentored traders.",
    href: "/about",
    cta: "Meet the Guild",
    icon: Users,
  },
] as const;

const HERO_METRICS = [
  { value: "5+ yrs", label: "IN THE MARKETS" },
  { value: "1 : 1", label: "YOUTH & DESK MENTORSHIP" },
  { value: "68+ Live", label: "SEMINARS & EVENTS" },
  { value: "Prop & Broker", label: "FIRM & SPONSOR GUIDANCE" },
] as const;

const STANDARDS = [
  {
    title: "Craft over hype",
    body: "Trading is a skill learned through practice and correction, not a shortcut or a signal group. We teach it that way.",
  },
  {
    title: "Plain words",
    body: "Rules, drawdowns, and brokerage costs are explained clearly—especially when the honest answer is not the easy one.",
  },
  {
    title: "Community first",
    body: "A trading guild exists for its members. Our events, partners, and sponsors are chosen to serve serious learners.",
  },
] as const;

const PHYSICAL_HUBS = [
  {
    tag: "Flagship Physical Hub",
    location: "Nairobi, Kenya",
    detail:
      "Convention halls, youth laptop clinics, and live London–NY session execution workshops.",
  },
  {
    tag: "Regional African Hubs",
    location: "Lagos · Johannesburg · Accra",
    detail:
      "Periodic mentorship seminars, capital-preservation forums, and trader roundtables.",
  },
  {
    tag: "Global Hybrid Desks",
    location: "London · Dubai · New York",
    detail:
      "Multi-timezone institutional broadcasts, risk-desk AMAs, and B2B prop-firm scouting.",
  },
] as const;

const FEATURED_EVENT_PHOTOS = [
  {
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imageAlt:
      "Packed auditorium of traders with laptops attending a live The Trader's Guild convention hall summit",
    tag: "Flagship Convention Hall · Oct 2025 Summit",
    title: "340+ Seated Delegates in Live Institutional Summits",
    caption:
      "Full-scale conferences uniting faculty, youth traders, and visiting prop-firm scouts in one room.",
  },
  {
    imageUrl: "/images/events/kenyan-youth-laptops.jpg",
    imageAlt:
      "Young traders working on laptops together during an in-person The Trader's Guild mentorship clinic",
    tag: "Youth Mentorship Clinic · In-Person Floor",
    title: "Hands-On Youth Mentorship & Execution Coaching",
    caption:
      "Side-by-side chart reviews, stop-loss verification, and real-time risk discipline for emerging traders.",
  },
] as const;

export function AcademyLanding({
  isSignedIn = false,
  contactChannels = [],
}: {
  isSignedIn?: boolean;
  contactChannels?: readonly PublicContactChannel[];
}) {
  const primaryHref = isSignedIn ? "/dashboard" : "/auth#signup";
  const primaryLabel = isSignedIn
    ? "Go to your dashboard"
    : "Book a mentorship session";

  return (
    <main id="main-content" className="relative w-full">
      {/* ============================================================
          1. FULL-BLEED EDITORIAL HERO
      ============================================================ */}
      <section
        id="overview"
        aria-labelledby="hero-heading"
        className="relative overflow-hidden"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        {/* Background photograph + dark emerald-obsidian gradient scrim */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src="/images/events/nairobi-hall-session.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-40"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(4, 17, 14, 0.96) 0%, rgba(4, 17, 14, 0.84) 52%, rgba(4, 17, 14, 0.56) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(4, 17, 14, 0.35) 0%, transparent 35%, rgba(4, 17, 14, 0.96) 100%)",
            }}
          />
        </div>

        <div className="relative w-full px-4 pt-20 pb-16 sm:px-6 lg:px-8 lg:pt-28 lg:pb-20 xl:px-10">
          <p className="landing-eyebrow m-0">
            Five years in the markets · One new name
          </p>

          <h1
            id="hero-heading"
            className="font-editorial mt-5 mb-0 max-w-[14ch] font-semibold tracking-[-0.02em] text-[#F2F7F4]"
            style={{
              fontSize: "clamp(46px, 6.2vw, 88px)",
              lineHeight: 0.98,
            }}
          >
            The craft of trading,{" "}
            <em className="italic" style={{ color: "#3ECF8E" }}>
              passed on.
            </em>
          </h1>

          <p className="mt-6 mb-0 max-w-[54ch] text-[16px] leading-[1.7] text-[#C5D5CE]">
            The Trader&apos;s Guild develops the next generation of traders through
            personalised mentorship, professional trading education and access to
            the wider trading ecosystem.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              href={primaryHref}
              className="btn-primary h-11 px-5 text-[14px] no-underline"
            >
              <span>{primaryLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/events"
              className="btn-secondary h-11 px-5 text-[14px] text-[#F2F7F4] no-underline"
              style={{ borderColor: "rgba(242, 247, 244, 0.22)" }}
            >
              Register for events
            </Link>
            <a
              href="#explore"
              className="btn-secondary h-11 px-5 text-[14px] text-[#F2F7F4] no-underline"
              style={{ borderColor: "rgba(242, 247, 244, 0.22)" }}
            >
              Explore the Guild
            </a>
          </div>

          {/* 4-cell Architectural Metric Strip */}
          <dl
            className="mt-14 mb-0 grid grid-cols-2 overflow-hidden sm:mt-16 lg:grid-cols-4"
            style={{
              border: "1px solid rgba(167, 210, 194, 0.20)",
              backgroundColor: "rgba(4, 17, 14, 0.72)",
              backdropFilter: "blur(8px)",
            }}
          >
            {HERO_METRICS.map((item) => (
              <div
                key={item.label}
                className="landing-stat px-6 py-5 sm:px-7 sm:py-6"
              >
                <dd
                  className="font-editorial m-0 text-[28px] font-semibold leading-none sm:text-[32px]"
                  style={{ color: "#3ECF8E" }}
                >
                  {item.value}
                </dd>
                <dt className="mt-2.5 text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#C5D5CE]">
                  {item.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================================================
          SECTIONS BELOW HERO — Linear-gradient backdrop for crisp text
      ============================================================ */}
      <div className="landing-body-gradient">
      {/* ============================================================
          2. EXPLORE BY NEED — Architectural 4-Column Hairline Grid
      ============================================================ */}
      <section
        id="explore"
        aria-labelledby="explore-heading"
        className="scroll-mt-16"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[56ch]">
              <p className="landing-eyebrow m-0">What we do</p>
              <h2
                id="explore-heading"
                className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                style={{ color: "var(--text)" }}
              >
                Built like a prop desk.{" "}
                <em className="italic" style={{ color: "var(--label)" }}>
                  Open to every serious trader.
                </em>
              </h2>
            </div>
            <p
              className="m-0 max-w-[48ch] text-[14.5px] leading-[1.65]"
              style={{ color: "var(--muted)" }}
            >
              Each section of the platform has its own dedicated page in the
              menu above—start with what matches where you are today.
            </p>
          </div>

          <div className="arch-grid mt-12 grid md:grid-cols-2 xl:grid-cols-4">
            {EXPLORE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`arch-cell arch-cell-hover group flex flex-col justify-between p-7 no-underline sm:p-8 ${
                    idx > 0 ? "border-t md:border-t-0 xl:border-l" : ""
                  } ${idx % 2 === 1 ? "md:border-l" : ""} ${
                    idx >= 2 ? "md:border-t xl:border-t-0" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="landing-eyebrow">{item.need}</span>
                      <Icon
                        className="h-4 w-4"
                        style={{ color: "var(--label)" }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3
                      className="font-editorial mt-5 mb-0 text-[26px] font-semibold leading-tight"
                      style={{ color: "var(--label)" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-3 mb-0 text-[14px] leading-[1.65]"
                      style={{ color: "var(--muted)" }}
                    >
                      {item.description}
                    </p>
                  </div>
                  <span
                    className="mt-7 inline-flex items-center gap-1.5 text-[13.5px] font-medium"
                    style={{ color: "var(--text)" }}
                  >
                    {item.cta}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>

          <div
            className="mt-6 flex flex-col items-start justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"
            style={{
              border: "1px solid var(--line)",
              backgroundColor: "var(--card)",
            }}
          >
            <p
              className="m-0 text-[13.5px]"
              style={{ color: "var(--muted)" }}
            >
              Need quick answers on verification, prop-firm rules, or portal
              access?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/faq"
                className="btn-secondary h-9 px-4 text-[13px] no-underline"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                FAQ
              </Link>
              <Link
                href="/help"
                className="btn-secondary h-9 px-4 text-[13px] no-underline"
              >
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                Help Centre
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          3. OUR STORY & STANDARDS — Editorial Split + 3-Column Grid
      ============================================================ */}
      <section
        id="heritage"
        aria-labelledby="heritage-heading"
        className="scroll-mt-16"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="landing-eyebrow m-0">Our story</p>
              <h2
                id="heritage-heading"
                className="font-editorial mt-3 mb-0 text-[38px] font-semibold leading-[1.04] tracking-[-0.02em] sm:text-[50px]"
                style={{ color: "var(--text)" }}
              >
                Five years of work.{" "}
                <em className="block italic" style={{ color: "var(--label)" }}>
                  One new name.
                </em>
              </h2>
              <p
                className="mt-4 mb-0 max-w-[42ch] text-[14.5px] leading-[1.65]"
                style={{ color: "var(--muted)" }}
              >
                {BRAND_NAME} is a rebrand, not a beginning. The experience behind
                it goes back to {FOUNDING_YEAR} as {LEGACY_BRAND_NAME}.
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="landing-eyebrow m-0">Why we rebranded</p>
              <p
                className="font-editorial mt-3 mb-0 text-[25px] font-medium leading-[1.35] sm:text-[30px]"
                style={{ color: "var(--text)" }}
              >
                The trading world changed. Prop firms became the way many
                traders get access to capital, and the questions young people
                brought to us changed with it.
              </p>
              <p
                className="mt-4 mb-0 max-w-[62ch] text-[14.5px] leading-[1.7]"
                style={{ color: "var(--muted)" }}
              >
                Since {FOUNDING_YEAR} we have mentored traders, helped them find
                the right prop firms and regulated brokers, and hosted over 68
                events that teach how financial markets actually work. In{" "}
                {REBRAND_YEAR}, we unified that track record under {BRAND_NAME}.
              </p>
              <Link
                href="/about#mission-heritage"
                className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium no-underline hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Read our full story &amp; partner credentials</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 3-Column Standards Grid */}
          <div className="mt-16">
            <p className="landing-eyebrow m-0">What we hold to</p>
            <h3
              className="font-editorial mt-2 mb-0 text-[30px] font-semibold leading-[1.12] sm:text-[38px]"
              style={{ color: "var(--text)" }}
            >
              The standards did not change with the name.
            </h3>

            <div className="arch-grid mt-8 grid md:grid-cols-3">
              {STANDARDS.map((item, idx) => (
                <div
                  key={item.title}
                  className={`arch-cell p-7 sm:p-8 ${
                    idx > 0 ? "border-t md:border-t-0 md:border-l" : ""
                  }`}
                >
                  <h4
                    className="font-editorial m-0 text-[24px] font-semibold"
                    style={{ color: "var(--label)" }}
                  >
                    {item.title}
                  </h4>
                  <p
                    className="mt-3 mb-0 text-[14px] leading-[1.65]"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          4. PHYSICAL HUBS & LIVE EVENTS (2 REAL EVENT PHOTOS)
      ============================================================ */}
      <section
        id="locations-events"
        aria-labelledby="locations-events-heading"
        className="scroll-mt-16"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[58ch]">
              <p className="landing-eyebrow m-0">
                Physical hubs &amp; event organization
              </p>
              <h2
                id="locations-events-heading"
                className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                style={{ color: "var(--text)" }}
              >
                Real rooms. Real{" "}
                <em className="italic" style={{ color: "var(--label)" }}>
                  mentorship in person.
                </em>
              </h2>
            </div>
            <Link
              href="/events"
              className="btn-primary h-10 shrink-0 px-5 text-[13.5px] no-underline"
            >
              <span>Event records &amp; upcoming seminars</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Physical & Hybrid Locations Grid */}
          <div className="arch-grid mt-10 grid md:grid-cols-3">
            {PHYSICAL_HUBS.map((hub, idx) => (
              <div
                key={hub.location}
                className={`arch-cell p-6 sm:p-7 ${
                  idx > 0 ? "border-t md:border-t-0 md:border-l" : ""
                }`}
              >
                <p
                  className="m-0 inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.16em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {hub.tag}
                </p>
                <h3
                  className="font-editorial mt-2.5 mb-0 text-[24px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {hub.location}
                </h3>
                <p
                  className="mt-2 mb-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  {hub.detail}
                </p>
              </div>
            ))}
          </div>

          {/* 2 Event Photographs */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {FEATURED_EVENT_PHOTOS.map((photo) => (
              <figure
                key={photo.imageUrl}
                className="group relative m-0 h-[300px] overflow-hidden sm:h-[360px]"
                style={{ border: "1px solid var(--line)" }}
              >
                <Image
                  src={photo.imageUrl}
                  alt={photo.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(4, 17, 14, 0.94) 0%, rgba(4, 17, 14, 0.45) 55%, rgba(4, 17, 14, 0.14) 100%)",
                  }}
                />
                <figcaption className="absolute right-6 bottom-6 left-6">
                  <span
                    className="text-[10.5px] font-bold tracking-[0.16em] uppercase"
                    style={{ color: "#3ECF8E" }}
                  >
                    {photo.tag}
                  </span>
                  <h3 className="font-editorial mt-1.5 mb-0 text-[24px] font-semibold leading-tight text-[#F2F7F4] sm:text-[26px]">
                    {photo.title}
                  </h3>
                  <p className="mt-1.5 mb-0 max-w-[52ch] text-[13.5px] leading-[1.55] text-[#C5D5CE]">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[13.5px]" style={{ color: "var(--muted)" }}>
              Full attendance logs, upcoming mentorship seminars, and speaker
              schedules are published on the Events page.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/events/upcoming"
                className="btn-secondary h-9 px-4 text-[13px] no-underline"
              >
                Upcoming seminars
              </Link>
              <Link
                href="/events/archive"
                className="btn-secondary h-9 px-4 text-[13px] no-underline"
              >
                Past event records
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          5. OFFICIAL CHANNELS
      ============================================================ */}
      {contactChannels.length > 0 ? (
        <div className="w-full px-4 pt-16 sm:px-6 lg:px-8 xl:px-10">
          <PublicContactSocialsStrip channels={contactChannels} />
        </div>
      ) : null}

      {/* ============================================================
          6. NEXT STEP — Editorial CTA Band
      ============================================================ */}
      <section
        id="get-started"
        aria-labelledby="cta-heading"
        className="scroll-mt-16"
      >
        <div className="flex w-full flex-col items-start justify-between gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-24 xl:px-10">
          <div className="max-w-[56ch]">
            <p className="landing-eyebrow m-0">Next step</p>
            <h2
              id="cta-heading"
              className="font-editorial mt-3 mb-0 text-[38px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-[50px]"
              style={{ color: "var(--text)" }}
            >
              Start with one honest conversation.
            </h2>
            <p
              className="mt-4 mb-0 text-[15px] leading-[1.65]"
              style={{ color: "var(--muted)" }}
            >
              Tell us where you are in your trading. We will show you how{" "}
              {BRAND_NAME} can help—whether you need a mentor, a prop-firm
              pathway, or an event partnership.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              href={primaryHref}
              className="btn-primary h-11 px-6 text-[14px] no-underline"
            >
              <span>{primaryLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/events/sponsorships"
              className="btn-secondary h-11 px-5 text-[14px] no-underline"
            >
              Sponsor with us
            </Link>
          </div>
        </div>
      </section>
      </div>
    </main>
  );
}
