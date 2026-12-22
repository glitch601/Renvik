import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  HelpCircle,
  LifeBuoy,
  MapPin,
} from "lucide-react";
import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";
import { PublicContactSocialsStrip } from "@/components/contact-socials-section";
import { HeroCandlestickBackdrop } from "@/components/hero-candlestick-backdrop";
import { PartnerImpactCarousel } from "@/components/classes/partner-impact-carousel";
import {
  HostedEventsCarousel,
  type HostedEventSlide,
} from "@/components/portfolio/hosted-events-carousel";
import { ABOUT_IMPACT_CAROUSEL_SLIDES } from "@/content/about";
import type { PublicContactChannel } from "@/lib/contact-channels";

/* ---------------------------------------------------------------------------
   Editorial Landing Page — The Trader's Guild
   Structured around Education, Access & Opportunity. Full syllabi, event
   archives, and partner decks live on their dedicated navbar pages.
--------------------------------------------------------------------------- */

const WHAT_WE_DO_SLIDES: readonly HostedEventSlide[] = [
  {
    id: "pillar-education-mentorship",
    spineTitle: "Education",
    spineSubtitle: "Trading & Mentorship",
    spineBadge: "01 · Skill",
    locationShort: "Online & Hubs",
    dateShort: "Structured",
    eraShort: "Mentorship",
    formatShort: "Disciplined",
    stats: [
      { value: "Est. 2021", label: "Foundation" },
      { value: "1 : 1", label: "Mentorship" },
      { value: "2 Hubs", label: "KE & ZA" },
    ],
    title: "Trading Education & Mentorship",
    caption:
      "We provide structured trading education, practical market insights and mentorship designed to help individuals develop their understanding of financial markets and build disciplined trading approaches.",
    imageUrl: "/images/programs/price-action-lab.jpg",
    imageAlt:
      "Traders studying market structure, liquidity, and risk management in a structured learning lab",
    imagePosition: "object-center",
    href: "/classes",
    ctaLabel: "Explore Trading Education",
  },
  {
    id: "pillar-funding-opportunities",
    spineTitle: "Funding",
    spineSubtitle: "Third-Party Pathways",
    spineBadge: "02 · Capital",
    locationShort: "Global Firms",
    dateShort: "Evaluations",
    eraShort: "Verified",
    formatShort: "Third-Party",
    stats: [
      { value: "Verified", label: "Prop Firms" },
      { value: "Clear", label: "Rulebooks" },
      { value: "Guided", label: "Pathways" },
    ],
    title: "Funding Opportunities",
    caption:
      "We connect traders with opportunities within the proprietary trading industry, helping them understand funding programmes, evaluation processes and pathways to access capital through trusted third-party providers.",
    imageUrl: "/images/programs/prop-firm-evaluation-lab.jpg",
    imageAlt:
      "Trader reviewing third-party proprietary trading evaluation benchmarks and risk limits",
    imagePosition: "object-center",
    href: "/classes#prop-firm-programs",
    ctaLabel: "Explore Funding Pathways",
  },
  {
    id: "pillar-industry-partnerships",
    spineTitle: "Partners",
    spineSubtitle: "Brokers & Prop Firms",
    spineBadge: "03 · Bridge",
    locationShort: "FundedNext",
    dateShort: "Deriv",
    eraShort: "Verified",
    formatShort: "Trusted",
    stats: [
      { value: "Official", label: "Ambassadors" },
      { value: "Trusted", label: "Brokers" },
      { value: "Global", label: "Network" },
    ],
    title: "Industry Partnerships",
    caption:
      "We establish strategic relationships with verified brokers, proprietary trading firms and financial industry organisations to bridge traders with trusted institutions and expand community opportunities.",
    imageUrl: "/images/events/networking-mixer.jpg",
    imageAlt:
      "Traders and industry representatives connecting at a Trader's Guild partner mixer",
    imagePosition: "object-top",
    href: "/about#official-partners",
    ctaLabel: "View Industry Partners",
  },
  {
    id: "pillar-events-seminars",
    spineTitle: "Events",
    spineSubtitle: "Seminars & Workshops",
    spineBadge: "04 · Live",
    locationShort: "KE · ZA · Global",
    dateShort: "68+ Hosted",
    eraShort: "Workshops",
    formatShort: "Networking",
    stats: [
      { value: "68+", label: "Events" },
      { value: "In-Person", label: "Seminars" },
      { value: "Live", label: "Discussions" },
    ],
    title: "Events & Seminars",
    caption:
      "We organise educational workshops, trading seminars, industry discussions and networking events that bring traders, financial professionals and industry leaders together.",
    imageUrl: "/images/events/session-workshop.jpg",
    imageAlt:
      "Traders collaborating around laptops during an interactive seminar and workshop",
    imagePosition: "object-center",
    href: "/events",
    ctaLabel: "Explore Events & Seminars",
  },
  {
    id: "pillar-community-development",
    spineTitle: "Community",
    spineSubtitle: "Hubs & Digital",
    spineBadge: "05 · Growth",
    locationShort: "Nairobi",
    dateShort: "Cape Town",
    eraShort: "Digital",
    formatShort: "Collaborative",
    stats: [
      { value: "200K+", label: "Reach" },
      { value: "2", label: "Physical Hubs" },
      { value: "38+", label: "Countries" },
    ],
    title: "Community Development",
    caption:
      "We build and support trading communities through physical learning environments in Nairobi and Cape Town, digital platforms, mentorship initiatives and collaborative programmes.",
    imageUrl: "/images/events/kenyan-youth-laptops.jpg",
    imageAlt:
      "Young traders collaborating on laptops inside a physical Trader's Guild community hub",
    imagePosition: "object-top",
    href: "/about",
    ctaLabel: "Discover the Guild",
  },
] as const;

const CORE_VALUES = [
  {
    title: "Education Over Hype",
    body: "We prioritise practical knowledge, structured learning and disciplined trading over unrealistic promises and shortcuts.",
  },
  {
    title: "Transparency & Integrity",
    body: "We believe in honest communication, responsible education and providing clear information about the financial industry and its opportunities.",
  },
  {
    title: "Community & Collaboration",
    body: "We bring traders, educators, capital providers and industry professionals together to create meaningful relationships and shared opportunities.",
  },
] as const;

const TRACK_RECORD_STATS = [
  { value: String(FOUNDING_YEAR), label: "Established" },
  { value: "68+", label: "Events Organised" },
  { value: "FundedNext & Deriv", label: "Official Industry Partners" },
  { value: "200,000+", label: "Community Reach" },
  { value: "2 Locations", label: "Physical Hubs (KE & ZA)" },
] as const;

const APPROACH_PILLARS = [
  {
    step: "01",
    title: "Education",
    body: "Developing market knowledge, trading skills and informed decision-making through structured learning and mentorship.",
  },
  {
    step: "02",
    title: "Access",
    body: "Connecting traders with industry participants, physical communities and relevant opportunities across the financial markets.",
  },
  {
    step: "03",
    title: "Opportunity",
    body: "Creating pathways to funding programmes, industry relationships, professional development and wider market participation.",
  },
] as const;

const PHYSICAL_HUBS = [
  {
    country: "Nairobi, Kenya",
    name: `${BRAND_NAME} – Nairobi Hub`,
    address: "Corner Delta Towers, 12th Floor, Westlands, Nairobi, Kenya.",
  },
  {
    country: "Cape Town, South Africa",
    name: `${BRAND_NAME} – Cape Town Hub`,
    address: "Cape Town, South Africa.",
  },
] as const;

const FEATURED_EVENT_PHOTOS = [
  {
    imageUrl: "/images/events/nairobi-hall-session.jpg",
    imageAlt:
      "Packed auditorium of traders attending a live The Trader's Guild seminar and industry summit",
    tag: "Live Trading Summit · Nairobi Hall",
    title: "Where Traders, Mentors & Industry Leaders Meet",
    caption:
      "Large-scale educational seminars and live market discussions uniting aspiring traders with experienced professionals.",
  },
  {
    imageUrl: "/images/events/kenyan-youth-laptops.jpg",
    imageAlt:
      "Traders working side by side on laptops during an in-person Trader's Guild workshop",
    tag: "In-Person Workshop · Community Floor",
    title: "Hands-On Workshops & Community Collaboration",
    caption:
      "Practical in-person sessions focused on disciplined execution, peer collaboration, and real-world market readiness.",
  },
] as const;

export function AcademyLanding({
  isSignedIn = false,
  contactChannels = [],
}: {
  isSignedIn?: boolean;
  contactChannels?: readonly PublicContactChannel[];
}) {
  const joinHref = isSignedIn ? "/dashboard" : "/auth#signup";
  const joinLabel = isSignedIn ? "Go to Dashboard" : "Join the Guild";

  return (
    <main id="main-content" className="relative w-full">
      {/* ============================================================
          1. HERO SECTION
      ============================================================ */}
      <section
        id="overview"
        aria-labelledby="hero-heading"
        className="relative overflow-hidden"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src="/images/events/nairobi-hall-session.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-25"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(125deg, rgba(19, 34, 53, 0.96) 0%, rgba(24, 43, 66, 0.88) 64%, rgba(43, 70, 102, 0.68) 100%)",
            }}
          />
          <HeroCandlestickBackdrop />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(19, 34, 53, 0.30) 0%, transparent 35%, rgba(19, 34, 53, 0.92) 100%)",
            }}
          />
        </div>

        <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-20 pb-20 sm:px-8 lg:px-12 lg:pt-28 lg:pb-24">
          <p className="landing-eyebrow m-0" style={{ color: "var(--label)" }}>
            Education. Access. Opportunity.
          </p>

          <h1
            id="hero-heading"
            className="font-editorial mt-5 mb-0 max-w-[18ch] font-semibold tracking-[-0.02em] text-[#F4F9F7]"
            style={{
              fontSize: "clamp(42px, 5.4vw, 80px)",
              lineHeight: 1.0,
            }}
          >
            Where traders meet capital.{" "}
            <em className="italic" style={{ color: "#34D399" }}>
              And opportunities without borders.
            </em>
          </h1>

          <p className="mt-6 mb-0 max-w-[58ch] text-[16px] leading-[1.7] text-[#CBD5E1]">
            We connect traders to education, mentorship, funding opportunities
            and industry partnerships, creating pathways to participate and
            grow in the global financial markets.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#who-we-are"
              className="btn-primary h-11 px-5 text-[14px] no-underline"
            >
              <span>Explore the Guild</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#what-we-do"
              className="btn-secondary h-11 px-5 text-[14px] text-[#F8FAFC] no-underline hover:border-[#7DD3FC] hover:text-[#7DD3FC]"
              style={{
                borderColor: "rgba(125, 211, 252, 0.38)",
                backgroundColor: "rgba(19, 34, 53, 0.65)",
              }}
            >
              Discover Opportunities
            </a>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTIONS BELOW HERO — Linear-gradient backdrop for crisp text
      ============================================================ */}
      <div className="landing-body-gradient">
        {/* ============================================================
            2. WHO WE ARE, 3. OUR MISSION & 4. OUR CORE VALUES
        ============================================================ */}
        <section
          id="who-we-are"
          aria-labelledby="who-we-are-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* 2. Who We Are */}
              <div className="lg:col-span-6">
                <p className="landing-eyebrow m-0">Who we are</p>
                <h2
                  id="who-we-are-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-[46px]"
                  style={{ color: "var(--text)" }}
                >
                  Built on Experience.{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Driven by Opportunity.
                  </em>
                </h2>
                <div
                  className="mt-5 space-y-4 text-[15px] leading-[1.72]"
                  style={{ color: "var(--muted)" }}
                >
                  <p className="m-0">
                    {BRAND_NAME} builds on a foundation established in{" "}
                    {FOUNDING_YEAR} as {LEGACY_BRAND_NAME}. What began as a
                    trading education initiative has evolved into a broader
                    organisation focused on trader development, funding
                    opportunities, community building and financial industry
                    engagement.
                  </p>
                  <p className="m-0">
                    In {REBRAND_YEAR}, we brought this experience together under
                    one identity: {BRAND_NAME}.
                  </p>
                  <p className="m-0">
                    Today, we work to bridge the gap between traders, financial
                    markets and capital through education, strategic
                    partnerships, mentorship and community development.
                  </p>
                </div>
              </div>

              {/* 3. Our Mission */}
              <div
                id="mission"
                className="scroll-mt-16 lg:col-span-6 lg:border-l lg:pl-12"
                style={{ borderColor: "var(--line)" }}
              >
                <p className="landing-eyebrow m-0">Our mission</p>
                <h2
                  className="font-editorial mt-3 mb-0 text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] sm:text-[38px]"
                  style={{ color: "var(--text)" }}
                >
                  Making Financial Markets and Funding Opportunities More
                  Accessible.
                </h2>
                <div
                  className="mt-5 space-y-4 text-[15px] leading-[1.72]"
                  style={{ color: "var(--muted)" }}
                >
                  <p className="m-0">
                    We believe access to financial markets should be supported by
                    knowledge, opportunity and meaningful industry connections.
                  </p>
                  <p className="m-0">
                    Our mission is to connect aspiring and experienced traders
                    with quality education, practical mentorship, funding
                    opportunities and established industry participants. Through
                    collaboration and community development, we aim to create
                    pathways that help traders develop their skills, explore
                    access to capital and participate more confidently in the
                    global financial markets.
                  </p>
                </div>
              </div>
            </div>

            {/* 4. Our Core Values */}
            <div id="core-values" className="mt-16 scroll-mt-16">
              <p className="landing-eyebrow m-0">Our core values</p>
              <div className="arch-grid mt-6 grid md:grid-cols-3">
                {CORE_VALUES.map((item, idx) => (
                  <div
                    key={item.title}
                    className={`arch-cell arch-cell-hover p-7 sm:p-8 ${
                      idx > 0 ? "border-t md:border-t-0 md:border-l" : ""
                    }`}
                  >
                    <h3
                      className="font-editorial m-0 text-[24px] font-semibold"
                      style={{ color: idx === 1 ? "var(--status)" : "var(--p1)" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-3 mb-0 text-[14.5px] leading-[1.68]"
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
            5. WHAT WE DO — 3D Showcase Carousel + Support Strip
        ============================================================ */}
        <section
          id="what-we-do"
          aria-labelledby="what-we-do-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[56ch]">
                <p className="landing-eyebrow m-0">What we do</p>
                <h2
                  id="what-we-do-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Bridging traders with{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    verified markets &amp; capital.
                  </em>
                </h2>
              </div>
              <p
                className="m-0 max-w-[54ch] text-[14.5px] leading-[1.65]"
                style={{ color: "var(--muted)" }}
              >
                From structured education and mentorship to bridging traders
                with trusted third-party proprietary trading firms and regulated
                brokerages—explore how we support your growth.
              </p>
            </div>

            <div className="mt-10">
              <HostedEventsCarousel
                items={WHAT_WE_DO_SLIDES}
                ariaLabel="What The Trader's Guild does"
                showHeader={false}
              />
            </div>

            <div
              className="mt-6 flex flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
              style={{
                border: "1px solid var(--line)",
                backgroundColor: "var(--card)",
              }}
            >
              <div>
                <p className="landing-eyebrow m-0">Need assistance?</p>
                <p
                  className="mt-1.5 mb-0 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  Have questions about our programmes, registration,
                  verification or accessing our services? Visit our support
                  resources for guidance and assistance.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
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
            7. OUR TRACK RECORD — Clean Verified Counters
        ============================================================ */}
        <section
          id="track-record"
          aria-labelledby="track-record-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="landing-eyebrow m-0">Our track record</p>
                <h2
                  id="track-record-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Experience That Connects.{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    A Community That Grows.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-3 text-[14.5px] leading-[1.7] lg:col-span-6"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  Since {FOUNDING_YEAR}, our journey has been shaped by
                  consistent engagement in trading education, mentorship,
                  industry partnerships and community development.
                </p>
                <p className="m-0">
                  From educational initiatives and large-scale trading events to
                  physical community hubs and industry collaborations, our
                  experience continues to shape how we connect traders with the
                  wider financial ecosystem.
                </p>
              </div>
            </div>

            <dl className="arch-grid mt-12 mb-0 grid grid-cols-2 lg:grid-cols-5">
              {TRACK_RECORD_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`arch-cell arch-cell-hover px-6 py-7 ${
                    idx > 0 ? "border-t lg:border-t-0 lg:border-l" : ""
                  } ${idx % 2 === 1 ? "border-l" : ""}`}
                >
                  <dd
                    className="font-editorial m-0 text-[28px] font-semibold leading-tight sm:text-[32px]"
                    style={{
                      color:
                        idx === 2 ? "var(--status)" : idx % 2 === 0 ? "var(--p1)" : "var(--label)",
                    }}
                  >
                    {stat.value}
                  </dd>
                  <dt
                    className="mt-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
                    style={{ color: "var(--muted)" }}
                  >
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ============================================================
            8. INDUSTRY PARTNERSHIPS & 9. OUR APPROACH
        ============================================================ */}
        <section
          id="partnerships"
          aria-labelledby="partnerships-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="landing-eyebrow m-0">Industry partnerships</p>
                <h2
                  id="partnerships-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Connecting Capital,{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Industry and Opportunity.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-4 text-[15px] leading-[1.7] lg:col-span-7"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  We collaborate with verified brokers, proprietary trading
                  firms and financial industry organisations to build meaningful
                  relationships between traders and the institutions shaping the
                  financial markets.
                </p>
                <p className="m-0">
                  Through strategic partnerships, community engagement,
                  educational initiatives and industry events, we create
                  opportunities for collaboration and long-term growth.
                </p>
                <Link
                  href="/about#official-partners"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  <span>Explore verified industry partnerships</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mx-auto mt-10 w-full max-w-[1400px] px-1 sm:px-2 lg:px-12">
              <PartnerImpactCarousel
                slides={[
                  ABOUT_IMPACT_CAROUSEL_SLIDES[2]!,
                  ABOUT_IMPACT_CAROUSEL_SLIDES[0]!,
                  ABOUT_IMPACT_CAROUSEL_SLIDES[1]!,
                  ABOUT_IMPACT_CAROUSEL_SLIDES[3]!,
                ]}
              />
            </div>

            {/* 9. Our Approach */}
            <div id="approach" className="mt-16 scroll-mt-16">
              <p className="landing-eyebrow m-0">Our approach</p>
              <h3
                className="font-editorial mt-2 mb-0 text-[30px] font-semibold leading-[1.12] sm:text-[38px]"
                style={{ color: "var(--text)" }}
              >
                Education. Access.{" "}
                <em className="italic" style={{ color: "var(--label)" }}>
                  Opportunity.
                </em>
              </h3>

              <div className="arch-grid mt-8 grid md:grid-cols-3">
                {APPROACH_PILLARS.map((item, idx) => (
                  <div
                    key={item.title}
                    className={`arch-cell arch-cell-hover p-7 sm:p-8 ${
                      idx > 0 ? "border-t md:border-t-0 md:border-l" : ""
                    }`}
                  >
                    <span
                      className="landing-eyebrow"
                      style={{ color: idx === 2 ? "var(--status)" : "var(--label)" }}
                    >
                      {item.step}
                    </span>
                    <h4
                      className="font-editorial mt-3 mb-0 text-[26px] font-semibold"
                      style={{ color: idx === 2 ? "var(--status)" : "var(--p1)" }}
                    >
                      {item.title}
                    </h4>
                    <p
                      className="mt-3 mb-0 text-[14.5px] leading-[1.68]"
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
            6. OUR PHYSICAL PRESENCE
        ============================================================ */}
        <section
          id="physical-presence"
          aria-labelledby="physical-presence-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="mx-auto w-full max-w-[1400px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="landing-eyebrow m-0">Our physical presence</p>
                <h2
                  id="physical-presence-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Beyond Digital.{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Present Where Traders Connect.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-4 text-[15px] leading-[1.7] lg:col-span-7"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  {BRAND_NAME} maintains physical hubs in Kenya and South
                  Africa, providing spaces for trader engagement, mentorship,
                  networking and educational activities.
                </p>
                <p className="m-0">
                  Our physical locations bring traders and industry
                  professionals together through in-person learning,
                  collaboration and community development.
                </p>
              </div>
            </div>

            <div className="arch-grid mt-10 grid md:grid-cols-2">
              {PHYSICAL_HUBS.map((hub, idx) => (
                <div
                  key={hub.country}
                  className={`arch-cell arch-cell-hover p-7 sm:p-8 ${
                    idx > 0 ? "border-t md:border-t-0 md:border-l" : ""
                  }`}
                >
                  <p
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] uppercase"
                    style={{ color: idx === 0 ? "var(--p1)" : "var(--status)" }}
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {hub.country}
                  </p>
                  <h3
                    className="font-editorial mt-3 mb-0 text-[26px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {hub.name}
                  </h3>
                  <p
                    className="mt-2.5 mb-0 text-[14.5px] leading-[1.6]"
                    style={{ color: "var(--muted)" }}
                  >
                    {hub.address}
                  </p>
                </div>
              ))}
            </div>

            <p
              className="mt-6 mb-0 text-[14px] leading-[1.65]"
              style={{ color: "var(--muted)" }}
            >
              Our growing physical presence reflects our commitment to building
              accessible trading communities and strengthening connections
              across international markets.
            </p>
          </div>
        </section>

        {/* ============================================================
            10. EVENTS & EXPERIENCES (REAL EVENT PHOTOGRAPHY)
        ============================================================ */}
        <section
          id="events"
          aria-labelledby="events-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-4 py-20 sm:px-6 lg:px-8 lg:py-24 xl:px-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[58ch]">
                <p className="landing-eyebrow m-0">Events &amp; experiences</p>
                <h2
                  id="events-heading"
                  className="font-editorial mt-3 mb-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Where the Trading Community{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Comes Together.
                  </em>
                </h2>
                <p
                  className="mt-4 mb-0 text-[15px] leading-[1.68]"
                  style={{ color: "var(--muted)" }}
                >
                  We bring the financial markets community together through
                  educational events, trading seminars, workshops and industry
                  experiences—creating opportunities to learn, connect with
                  industry professionals, and explore funding pathways.
                </p>
              </div>

              <Link
                href="/events"
                className="btn-primary h-11 shrink-0 px-5 text-[14px] no-underline"
              >
                <span>Explore Our Events</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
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
                        "linear-gradient(to top, rgba(9, 27, 31, 0.94) 0%, rgba(9, 27, 31, 0.45) 55%, rgba(9, 27, 31, 0.14) 100%)",
                    }}
                  />
                  <figcaption className="absolute right-6 bottom-6 left-6">
                    <span
                      className="text-[10.5px] font-bold tracking-[0.16em] uppercase"
                      style={{ color: "#3CD79D" }}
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
          </div>
        </section>

        {/* ============================================================
            OFFICIAL SOCIALS & CHANNELS
        ============================================================ */}
        {contactChannels.length > 0 ? (
          <div className="w-full px-4 pt-16 sm:px-6 lg:px-8 xl:px-10">
            <PublicContactSocialsStrip channels={contactChannels} />
          </div>
        ) : null}

        {/* ============================================================
            11. FINAL CALL TO ACTION
        ============================================================ */}
        <section
          id="get-started"
          aria-labelledby="cta-heading"
          className="scroll-mt-16"
        >
          <div className="flex w-full flex-col items-start justify-between gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-24 xl:px-10">
            <div className="max-w-[58ch]">
              <p className="landing-eyebrow m-0">
                Education. Access. Opportunity.
              </p>
              <h2
                id="cta-heading"
                className="font-editorial mt-3 mb-0 text-[38px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-[50px]"
                style={{ color: "var(--text)" }}
              >
                Your Next Opportunity Starts Here.
              </h2>
              <p
                className="mt-4 mb-0 text-[15px] leading-[1.68]"
                style={{ color: "var(--muted)" }}
              >
                Whether you are developing your trading skills, exploring
                funding opportunities or looking to connect with the financial
                industry, {BRAND_NAME} provides a community built around
                education, access and opportunity.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href={joinHref}
                className="btn-primary h-11 px-6 text-[14px] no-underline"
              >
                <span>{joinLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events/sponsorships"
                className="btn-secondary h-11 px-5 text-[14px] no-underline"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
