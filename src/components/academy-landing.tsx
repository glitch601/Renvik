import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Globe2,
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
        className="relative flex min-h-[82dvh] items-center overflow-hidden"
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
                "linear-gradient(125deg, rgba(5, 22, 36, 0.96) 0%, rgba(6, 32, 48, 0.88) 64%, rgba(9, 78, 98, 0.68) 100%)",
            }}
          />
          <HeroCandlestickBackdrop />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(5, 22, 36, 0.30) 0%, transparent 35%, rgba(5, 22, 36, 0.92) 100%)",
            }}
          />
        </div>

        <div className="relative w-full px-5 pt-20 pb-20 sm:px-8 lg:px-14 lg:pt-24 lg:pb-24 xl:px-20">
          <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left: Editorial Headline, Ambassador Pills, Description & CTAs */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3.5">
                <p
                  className="landing-eyebrow m-0 text-[12px]"
                  style={{ color: "var(--label)" }}
                >
                  Education. Access. Opportunity.
                </p>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.06em] uppercase"
                  style={{
                    backgroundColor: "rgba(251, 191, 36, 0.14)",
                    border: "1px solid rgba(251, 191, 36, 0.36)",
                    color: "#FBBF24",
                  }}
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Official Brand Ambassador · FundedNext &amp; Deriv
                </span>
              </div>

              <h1
                id="hero-heading"
                className="font-editorial mt-6 mb-0 max-w-[16ch] font-semibold tracking-[-0.02em] text-[#F8FAFC]"
                style={{
                  fontSize: "clamp(52px, 6.2vw, 94px)",
                  lineHeight: 0.98,
                }}
              >
                The craft of trading.{" "}
                <em className="italic" style={{ color: "#34D399" }}>
                  Passed on.
                </em>
              </h1>

              <p className="mt-7 mb-0 max-w-[58ch] text-[18.5px] leading-[1.72] text-[#CBD5E1] sm:text-[21px]">
                <span className="font-semibold text-[#F8FAFC]">
                  Trader&apos;s Guild
                </span>{" "}
                develops the next generation of traders through{" "}
                <span className="font-medium text-[#34D399]">
                  personalised mentorship
                </span>
                ,{" "}
                <span className="font-medium text-[#7DD3FC]">
                  professional trading education
                </span>{" "}
                and access to the wider trading ecosystem.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#who-we-are"
                  className="btn-primary h-12 px-7 text-[15px] no-underline"
                >
                  <span>Explore the Guild</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#what-we-do"
                  className="btn-secondary h-12 px-7 text-[15px] text-[#F8FAFC] no-underline hover:border-[#7DD3FC] hover:text-[#7DD3FC]"
                  style={{
                    borderColor: "rgba(125, 211, 252, 0.42)",
                    backgroundColor: "rgba(5, 22, 36, 0.72)",
                  }}
                >
                  Discover Opportunities
                </a>
              </div>

              {/* Clean Agenda & Credibility Strip */}
              <div
                className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 pt-6 text-[13.5px] font-medium text-[#CBD5E1]"
                style={{ borderTop: "1px solid rgba(148, 179, 214, 0.22)" }}
              >
                <span>
                  <strong className="font-semibold text-[#FBBF24]">
                    Est. {FOUNDING_YEAR}
                  </strong>{" "}
                  · 68+ Events Hosted
                </span>
                <span>
                  <strong className="font-semibold text-[#34D399]">
                    1-on-1
                  </strong>{" "}
                  Structured Mentorship
                </span>
                <span>
                  <strong className="font-semibold text-[#7DD3FC]">
                    Verified Bridge
                  </strong>{" "}
                  to Prop Firms &amp; Brokers
                </span>
              </div>
            </div>

            {/* Right: Official Brand Ambassadors & Institutional Bridge Card */}
            <aside
              aria-label="Official brand ambassador partnerships"
              className="lg:col-span-5 lg:w-full lg:max-w-[490px] lg:justify-self-end"
            >
              <div
                className="p-6 sm:p-8"
                style={{
                  backgroundColor: "rgba(15, 29, 46, 0.72)",
                  border: "1px solid rgba(148, 179, 214, 0.24)",
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "#FBBF24" }}
                  >
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    Official Brand Ambassadors
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
                    style={{ color: "#34D399" }}
                  >
                    <span
                      className="h-2 w-2 rounded-full bg-[#34D399]"
                      aria-hidden="true"
                    />
                    Verified Partners
                  </span>
                </div>

                <p className="mt-3 mb-0 text-[13.5px] leading-[1.6] text-[#CBD5E1]">
                  Bridging disciplined traders with trusted global institutions
                  for capital access and regulated market execution.
                </p>

                <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                  {/* FundedNext Ambassador Badge */}
                  <div
                    className="flex items-center justify-between gap-4 p-4"
                    style={{
                      backgroundColor: "rgba(5, 22, 36, 0.78)",
                      border: "1px solid rgba(251, 191, 36, 0.30)",
                    }}
                  >
                    <div className="min-w-0">
                      <p className="m-0 text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#FBBF24]">
                        Prop-Firm Partner
                      </p>
                      <p className="font-editorial mt-1 mb-0 text-[18px] font-semibold text-[#F8FAFC]">
                        FundedNext
                      </p>
                      <p className="mt-0.5 mb-0 text-[12px] text-[#CBD5E1]">
                        Third-Party Funding &amp; Evaluation Pathways
                      </p>
                    </div>
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center"
                      style={{
                        backgroundColor: "rgba(251, 191, 36, 0.14)",
                        color: "#FBBF24",
                      }}
                    >
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Deriv Ambassador Badge */}
                  <div
                    className="flex items-center justify-between gap-4 p-4"
                    style={{
                      backgroundColor: "rgba(5, 22, 36, 0.78)",
                      border: "1px solid rgba(52, 211, 153, 0.30)",
                    }}
                  >
                    <div className="min-w-0">
                      <p className="m-0 text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#34D399]">
                        Global Broker Partner
                      </p>
                      <p className="font-editorial mt-1 mb-0 text-[18px] font-semibold text-[#F8FAFC]">
                        Deriv
                      </p>
                      <p className="mt-0.5 mb-0 text-[12px] text-[#CBD5E1]">
                        Regulated Multi-Asset Market Access
                      </p>
                    </div>
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center"
                      style={{
                        backgroundColor: "rgba(52, 211, 153, 0.14)",
                        color: "#34D399",
                      }}
                    >
                      <Globe2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div
                  className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 text-[12.5px]"
                  style={{ borderTop: "1px solid rgba(148, 179, 214, 0.18)" }}
                >
                  <span className="text-[#CBD5E1]">
                    Est. {FOUNDING_YEAR} · Nairobi &amp; Cape Town Hubs
                  </span>
                  <Link
                    href="/about#official-partners"
                    className="inline-flex items-center gap-1 font-semibold no-underline hover:underline"
                    style={{ color: "#7DD3FC" }}
                  >
                    <span>Partner credentials</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>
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
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="w-full space-y-16">
              {/* 2. Who We Are (Row 1 — Text left, blended community photo right) */}
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="max-w-[900px] lg:col-span-7">
                  <p className="landing-eyebrow m-0">Who we are</p>
                  <h2
                    id="who-we-are-heading"
                    className="font-editorial mt-3 mb-0 font-semibold leading-[1.04] tracking-[-0.02em]"
                    style={{
                      color: "var(--text)",
                      fontSize: "clamp(36px, 4.2vw, 58px)",
                    }}
                  >
                    Built on Experience.{" "}
                    <em className="italic" style={{ color: "var(--p1)" }}>
                      Driven by Opportunity.
                    </em>
                  </h2>
                  <div
                    className="mt-6 space-y-4 text-[17.5px] leading-[1.78] sm:text-[19px]"
                    style={{ color: "var(--muted)" }}
                  >
                    <p className="m-0">
                      <span className="font-semibold" style={{ color: "var(--text)" }}>
                        {BRAND_NAME}
                      </span>{" "}
                      builds on a foundation established in{" "}
                      <span className="font-semibold" style={{ color: "var(--status)" }}>
                        {FOUNDING_YEAR}
                      </span>{" "}
                      as{" "}
                      <span className="font-semibold" style={{ color: "var(--text)" }}>
                        {LEGACY_BRAND_NAME}
                      </span>
                      . What began as a trading education initiative has evolved
                      into a broader organisation focused on{" "}
                      <span className="font-medium" style={{ color: "var(--p1)" }}>
                        trader development, funding opportunities, community
                        building and financial industry engagement
                      </span>
                      .
                    </p>
                    <p className="m-0">
                      In{" "}
                      <span className="font-semibold" style={{ color: "var(--status)" }}>
                        {REBRAND_YEAR}
                      </span>
                      , we brought this experience together under one identity:{" "}
                      <span className="font-semibold" style={{ color: "var(--text)" }}>
                        {BRAND_NAME}
                      </span>
                      .
                    </p>
                    <p className="m-0">
                      Today, we work to{" "}
                      <span className="font-medium" style={{ color: "var(--label)" }}>
                        bridge the gap between traders, financial markets and
                        capital
                      </span>{" "}
                      through education, strategic partnerships, mentorship and
                      community development.
                    </p>
                  </div>
                </div>

                {/* Rounded Real Photo — 90% visibility with subtle linear-gradient blend */}
                <div className="relative h-[300px] w-full overflow-hidden rounded-3xl sm:h-[360px] lg:col-span-5 lg:h-[420px]">
                  <Image
                    src="/images/events/growing-community.jpg"
                    alt="Trader's Guild community delegates and experienced market participants gathered at a live educational summit"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-center opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(5, 22, 36, 0.08) 0%, rgba(5, 22, 36, 0.14) 60%, rgba(5, 22, 36, 0.68) 100%)",
                    }}
                  />
                </div>
              </div>

              {/* 3. Our Mission (Row 2 — Blended mentorship photo left, text right with inset margin) */}
              <div
                id="mission"
                className="grid scroll-mt-16 items-center gap-10 pt-14 lg:grid-cols-12 lg:gap-14"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                {/* Rounded Real Photo — 90% visibility with subtle linear-gradient blend */}
                <div className="relative order-2 h-[300px] w-full overflow-hidden rounded-3xl sm:h-[360px] lg:order-1 lg:col-span-5 lg:h-[420px]">
                  <Image
                    src="/images/programs/mentorship-roundtable.jpg"
                    alt="Traders engaged in practical mentorship and market analysis around a roundtable"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-center opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(5, 22, 36, 0.08) 0%, rgba(5, 22, 36, 0.14) 60%, rgba(5, 22, 36, 0.68) 100%)",
                    }}
                  />
                </div>

                <div className="order-1 max-w-[900px] lg:order-2 lg:col-span-7 lg:pl-14 xl:pl-24">
                  <p className="landing-eyebrow m-0">Our mission</p>
                  <h2
                    className="font-editorial mt-3 mb-0 font-semibold leading-[1.06] tracking-[-0.02em]"
                    style={{
                      color: "var(--text)",
                      fontSize: "clamp(34px, 3.8vw, 52px)",
                    }}
                  >
                    Making Financial Markets and Funding Opportunities{" "}
                    <em className="italic" style={{ color: "var(--label)" }}>
                      More Accessible.
                    </em>
                  </h2>
                  <div
                    className="mt-6 space-y-4 text-[17.5px] leading-[1.78] sm:text-[19px]"
                    style={{ color: "var(--muted)" }}
                  >
                    <p className="m-0">
                      We believe access to financial markets should be supported
                      by{" "}
                      <span className="font-medium" style={{ color: "var(--text)" }}>
                        knowledge, opportunity and{" "}
                      </span>
                      <span className="font-medium" style={{ color: "var(--label)" }}>
                        meaningful industry connections
                      </span>
                      .
                    </p>
                    <p className="m-0">
                      Our mission is to connect aspiring and experienced traders
                      with{" "}
                      <span className="font-medium" style={{ color: "var(--p1)" }}>
                        quality education, practical mentorship, funding
                        opportunities
                      </span>{" "}
                      and{" "}
                      <span className="font-medium" style={{ color: "var(--status)" }}>
                        established industry participants
                      </span>
                      . Through collaboration and community development, we aim
                      to create pathways that help traders develop their skills,{" "}
                      <span className="font-medium" style={{ color: "var(--label)" }}>
                        explore access to capital and participate more
                        confidently
                      </span>{" "}
                      in the global financial markets.
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. Our Core Values (Row 3 — Borderless, blended with background) */}
              <div
                id="core-values"
                className="scroll-mt-16 pt-14"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <p className="landing-eyebrow m-0">Our core values</p>
                <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-12">
                  {CORE_VALUES.map((item, idx) => (
                    <div key={item.title}>
                      <h3
                        className="font-editorial m-0 text-[28px] font-semibold leading-[1.12] tracking-[-0.02em]"
                        style={{
                          color: idx === 1 ? "var(--status)" : "var(--p1)",
                        }}
                      >
                        <em className="italic">{item.title}</em>
                      </h3>
                      <p
                        className="mt-3 mb-0 text-[15.5px] leading-[1.72]"
                        style={{ color: "var(--muted)" }}
                      >
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            5. WHAT WE DO (TEXT & SLOGAN)
        ============================================================ */}
        <section
          id="what-we-do"
          aria-labelledby="what-we-do-heading"
          className="scroll-mt-16"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="mx-auto max-w-[900px]">
              <p className="landing-eyebrow m-0">What we do</p>
              <h2
                id="what-we-do-heading"
                className="font-editorial mt-3 mb-0 font-semibold leading-[1.06] tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(36px, 4.2vw, 56px)",
                }}
              >
                Bridging traders with{" "}
                <em className="italic" style={{ color: "var(--label)" }}>
                  verified markets &amp; capital.
                </em>
              </h2>

              <div className="mt-6 space-y-5">
                <p
                  className="m-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                  style={{ color: "var(--muted)" }}
                >
                  From{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    structured education and mentorship
                  </span>{" "}
                  to{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    bridging traders with trusted third-party proprietary trading
                    firms and regulated brokerages
                  </span>
                  —explore how we support your growth.
                </p>

                <div
                  className="pt-5"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <p
                    className="font-editorial m-0 text-[24px] font-semibold sm:text-[26px]"
                    style={{ color: "var(--status)" }}
                  >
                    <em className="italic">Craft Over Hype</em>
                  </p>
                  <p
                    className="mt-2 mb-0 text-[16.5px] leading-[1.72] sm:text-[18px]"
                    style={{ color: "var(--muted)" }}
                  >
                    Trading isn&apos;t about shortcuts or following signals.
                    It&apos;s about building{" "}
                    <span className="font-medium" style={{ color: "var(--text)" }}>
                      real skills through practice, discipline, and continuous
                      improvement
                    </span>
                    .{" "}
                    <span className="font-semibold" style={{ color: "var(--p1)" }}>
                      Learn the craft. Own your trades.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            5B. WHAT WE DO — 3D SHOWCASE CAROUSEL + SUPPORT STRIP
        ============================================================ */}
        <section
          aria-label="Trader's Guild programmes and opportunities showcase"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <HostedEventsCarousel
              items={WHAT_WE_DO_SLIDES}
              ariaLabel="What The Trader's Guild does"
              showHeader={false}
            />

            <div
              className="mt-10 flex flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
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
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="landing-eyebrow m-0">Our track record</p>
                <h2
                  id="track-record-heading"
                  className="font-editorial mt-3 mb-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(36px, 4vw, 54px)",
                  }}
                >
                  Experience That Connects.{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    A Community That Grows.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-4 text-[17.5px] leading-[1.78] sm:text-[19px] lg:col-span-6"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  Since{" "}
                  <span className="font-semibold" style={{ color: "var(--status)" }}>
                    {FOUNDING_YEAR}
                  </span>
                  , our journey has been shaped by consistent engagement in{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    trading education, mentorship, industry partnerships and
                    community development
                  </span>
                  .
                </p>
                <p className="m-0">
                  From educational initiatives and large-scale trading events to{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    physical community hubs and industry collaborations
                  </span>
                  , our experience continues to shape how we connect traders
                  with the wider financial ecosystem.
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
                    className="mt-2 text-[11px] font-semibold tracking-[0.18em] uppercase"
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
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="landing-eyebrow m-0">Industry partnerships</p>
                <h2
                  id="partnerships-heading"
                  className="font-editorial mt-3 mb-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(36px, 4vw, 54px)",
                  }}
                >
                  Connecting Capital,{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Industry and Opportunity.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-4 text-[17.5px] leading-[1.78] sm:text-[19px] lg:col-span-7"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  We collaborate with{" "}
                  <span className="font-medium" style={{ color: "var(--status)" }}>
                    verified brokers, proprietary trading firms and financial
                    industry organisations
                  </span>{" "}
                  to build meaningful relationships between traders and the
                  institutions shaping the financial markets.
                </p>
                <p className="m-0">
                  Through{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    strategic partnerships, community engagement, educational
                    initiatives and industry events
                  </span>
                  , we create opportunities for collaboration and long-term
                  growth.
                </p>
                <Link
                  href="/about#official-partners"
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold no-underline hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  <span>Explore verified industry partnerships</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
                className="font-editorial mt-2 mb-0 font-semibold leading-[1.08] tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(32px, 3.6vw, 48px)",
                }}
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
                      className="font-editorial mt-3 mb-0 text-[28px] font-semibold"
                      style={{ color: idx === 2 ? "var(--status)" : "var(--p1)" }}
                    >
                      <em className="italic">{item.title}</em>
                    </h4>
                    <p
                      className="mt-3 mb-0 text-[16px] leading-[1.72]"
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
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="landing-eyebrow m-0">Our physical presence</p>
                <h2
                  id="physical-presence-heading"
                  className="font-editorial mt-3 mb-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(36px, 4vw, 54px)",
                  }}
                >
                  Beyond Digital.{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Present Where Traders Connect.
                  </em>
                </h2>
              </div>
              <div
                className="space-y-4 text-[17.5px] leading-[1.78] sm:text-[19px] lg:col-span-7"
                style={{ color: "var(--muted)" }}
              >
                <p className="m-0">
                  <span className="font-semibold" style={{ color: "var(--text)" }}>
                    {BRAND_NAME}
                  </span>{" "}
                  maintains physical hubs in{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    Kenya and South Africa
                  </span>
                  , providing spaces for trader engagement, mentorship,
                  networking and educational activities.
                </p>
                <p className="m-0">
                  Our physical locations bring{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    traders and industry professionals together
                  </span>{" "}
                  through in-person learning, collaboration and community
                  development.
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
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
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
          <div className="w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-24 xl:px-20">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[66ch]">
                <p className="landing-eyebrow m-0">Events &amp; experiences</p>
                <h2
                  id="events-heading"
                  className="font-editorial mt-3 mb-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(36px, 4vw, 54px)",
                  }}
                >
                  Where the Trading Community{" "}
                  <em className="italic" style={{ color: "var(--label)" }}>
                    Comes Together.
                  </em>
                </h2>
                <p
                  className="mt-5 mb-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                  style={{ color: "var(--muted)" }}
                >
                  We bring the financial markets community together through{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    educational events, trading seminars, workshops and industry
                    experiences
                  </span>
                  —creating opportunities to learn,{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    connect with industry professionals, and explore funding
                    pathways
                  </span>
                  .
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
                        "linear-gradient(to top, rgba(4, 21, 34, 0.94) 0%, rgba(4, 21, 34, 0.45) 55%, rgba(4, 21, 34, 0.14) 100%)",
                    }}
                  />
                  <figcaption className="absolute right-6 bottom-6 left-6">
                    <span
                      className="text-[10.5px] font-bold tracking-[0.18em] uppercase"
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
          <div className="flex w-full flex-col items-start justify-between gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-center lg:px-14 lg:py-24 xl:px-20">
            <div className="max-w-[66ch]">
              <p className="landing-eyebrow m-0">
                Education. Access. Opportunity.
              </p>
              <h2
                id="cta-heading"
                className="font-editorial mt-3 mb-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                style={{
                  color: "var(--text)",
                  fontSize: "clamp(36px, 4.2vw, 56px)",
                }}
              >
                Your Next Opportunity{" "}
                <em className="italic" style={{ color: "var(--p1)" }}>
                  Starts Here.
                </em>
              </h2>
              <p
                className="mt-5 mb-0 text-[17.5px] leading-[1.78] sm:text-[19px]"
                style={{ color: "var(--muted)" }}
              >
                Whether you are{" "}
                <span className="font-medium" style={{ color: "var(--p1)" }}>
                  developing your trading skills
                </span>
                ,{" "}
                <span className="font-medium" style={{ color: "var(--label)" }}>
                  exploring funding opportunities
                </span>{" "}
                or looking to connect with the financial industry,{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {BRAND_NAME}
                </span>{" "}
                provides a community built around education, access and
                opportunity.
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
