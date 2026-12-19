import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import {
  ACADEMIC_PATHWAY,
  CAMPUS_GALLERY,
  PROGRAM_SUMMARIES,
  STAKEHOLDER_CARDS,
} from "@/content/landing";
import {
  CRASH_COURSE_META,
  getPublicCourseCategories,
} from "@/content/classes";
import { AcademicProgressionCarousel } from "@/components/academic-progression-carousel";
import { CohortReadinessChart } from "@/components/academy-charts";
import { CrashCourseModulesPanel } from "@/components/crash-course-modules-panel";
import { HeroDynamicCopy } from "@/components/hero-dynamic-copy";
import { HeroShowcaseCarousel } from "@/components/hero-showcase-carousel";
import { TelegramCommunitiesStrip } from "@/components/telegram-communities-strip";
import { HERO_SHOWCASE_SLIDES } from "@/content/hero-showcase";
import type { PublicTelegramCommunity } from "@/lib/academy-content";

export function AcademyLanding({
  isSignedIn = false,
  telegramCommunities = [],
}: {
  isSignedIn?: boolean;
  telegramCommunities?: readonly PublicTelegramCommunity[];
}) {
  const primaryHref = isSignedIn ? "/dashboard" : "/auth#signup";
  const primaryLabel = isSignedIn ? "Go to Dashboard" : "Get Started Free";
  const classModules = getPublicCourseCategories();

  return (
    <main id="main-content" className="w-full px-4 pt-6 pb-8 sm:px-6 lg:px-8 lg:pt-10 xl:px-10">
      {/* ================================================================
          1. ACADEMIC HERO + VISUAL CHART SHOWCASE
      ================================================================ */}
      <section id="overview" aria-label="Academy overview" className="grid scroll-mt-20 items-center gap-8 lg:grid-cols-12 lg:gap-7 xl:gap-8">
        {/* Left: Dynamic Academic Positioning, Kinetic Copy & Primary CTAs */}
        <HeroDynamicCopy primaryHref={primaryHref} primaryLabel={primaryLabel} />

        {/* Right: Dynamic Real-Photo Hero Carousel */}
        <div className="lg:col-span-7">
          <HeroShowcaseCarousel slides={HERO_SHOWCASE_SLIDES} />
        </div>
      </section>

      {/* ================================================================
          2. VISUAL ACADEMIC PATHWAY (KINETIC TEXT CAROUSEL)
      ================================================================ */}
      <section id="pathway" aria-labelledby="pathway-heading" className="mt-16 scroll-mt-20 lg:mt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Academic Progression
            </p>
            <h2
              id="pathway-heading"
              className="font-heading mt-1.5 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[28px]"
              style={{ color: "var(--text)" }}
            >
              From First Chart to Prop-Firm Readiness in 4 Terms
            </h2>
          </div>
          <Link
            href="/classes"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
            style={{ color: "var(--label)" }}
          >
            <span>Explore Core Classes</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <AcademicProgressionCarousel stages={ACADEMIC_PATHWAY} />
      </section>

      {/* ================================================================
          3. PROGRAMS SUMMARY (VISUAL CARDS + CURRICULUM CHART)
      ================================================================ */}
      <section id="programs" aria-labelledby="programs-heading" className="mt-16 scroll-mt-20 lg:mt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Academic Programs
            </p>
            <h2
              id="programs-heading"
              className="font-heading mt-1.5 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[28px]"
              style={{ color: "var(--text)" }}
            >
              Structured Tracks at a Glance
            </h2>
          </div>
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
            style={{ color: "var(--label)" }}
          >
            <span>Full Programs Directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 3 Program Visual Cards */}
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {PROGRAM_SUMMARIES.map((program) => (
            <article
              key={program.id}
              className="glass-card flex flex-col overflow-hidden"
            >
              {/* Program Photo Header */}
              <div className="relative h-[185px] w-full overflow-hidden">
                <Image
                  src={program.imageUrl}
                  alt={program.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(6, 11, 28, 0.88) 0%, rgba(6, 11, 28, 0.25) 55%, transparent 100%)",
                  }}
                />
                <span
                  className="absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#F1F5FF]"
                  style={{
                    backgroundColor: "rgba(6, 11, 28, 0.78)",
                    border: "1px solid rgba(120, 150, 210, 0.28)",
                  }}
                >
                  {program.code}
                </span>
                <span
                  className="absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[10.5px] font-bold text-[#F1F5FF]"
                  style={{
                    background: "linear-gradient(90deg, var(--p1), var(--p2))",
                  }}
                >
                  {program.level}
                </span>
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 text-[11.5px] font-medium text-[#E2E8F0]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    {program.duration}
                  </span>
                  <span>{program.audience}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3
                    className="font-heading m-0 text-[18px] font-bold leading-snug"
                    style={{ color: "var(--text)" }}
                  >
                    {program.title}
                  </h3>
                  <p
                    className="mt-1.5 mb-0 text-[13px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    {program.tagline}
                  </p>

                  {/* Visual Syllabus Allocation Stacked Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                      <span style={{ color: "var(--label)" }}>
                        Risk {program.allocation.riskManagement}%
                      </span>
                      <span style={{ color: "var(--muted)" }}>
                        Structure {program.allocation.marketStructure}% · Lab{" "}
                        {program.allocation.executionLab}%
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full">
                      <div
                        style={{
                          width: `${program.allocation.riskManagement}%`,
                          backgroundColor: "#0EA5E9",
                        }}
                        title={`Risk Management ${program.allocation.riskManagement}%`}
                      />
                      <div
                        style={{
                          width: `${program.allocation.marketStructure}%`,
                          backgroundColor: "#2563EB",
                        }}
                        title={`Market Structure ${program.allocation.marketStructure}%`}
                      />
                      <div
                        style={{
                          width: `${program.allocation.executionLab}%`,
                          backgroundColor: "#FBBF24",
                        }}
                        title={`Execution Lab ${program.allocation.executionLab}%`}
                      />
                    </div>
                  </div>

                  {/* Concise Visual Outcomes */}
                  <ul className="mt-4 mb-0 list-none space-y-1.5 p-0">
                    {program.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="flex items-center gap-2 text-[12.5px]"
                        style={{ color: "var(--text)" }}
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--label)" }}
                          aria-hidden="true"
                        />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 pt-4" style={{ borderTop: "1px solid var(--line)" }}>
                  <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                    {program.format}
                  </span>
                  <Link
                    href={primaryHref}
                    className="btn-primary h-9 px-4 text-[12.5px] no-underline whitespace-nowrap"
                  >
                    {isSignedIn ? "Open Track" : "Enroll Free"}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================
          4. CRASH COURSE MODULES & AUDITABLE COHORT BENCHMARKS (2-COLUMN ROW)
      ================================================================ */}
      <section id="classes" aria-labelledby="classes-summary-heading" className="mt-16 scroll-mt-20 lg:mt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {CRASH_COURSE_META.code} · Curriculum &amp; Auditable Benchmarks
            </p>
            <h2
              id="classes-summary-heading"
              className="font-heading mt-1.5 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[28px]"
              style={{ color: "var(--text)" }}
            >
              Crash Course Modules &amp; Cohort Progression
            </h2>
          </div>
          <Link
            href="/classes"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
            style={{ color: "var(--label)" }}
          >
            <span>Explore Full Classes</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Merged 2-Column Row: Categorized Modules (Left) + Redesigned Readiness Chart (Right) */}
        <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <CrashCourseModulesPanel modules={classModules} isSignedIn={isSignedIn} />
          </div>
          <div className="lg:col-span-6">
            <CohortReadinessChart />
          </div>
        </div>
      </section>

      {/* ================================================================
          5. BUILT FOR INVESTORS, PROP FIRMS & INSTITUTIONAL CLIENTS
      ================================================================ */}
      <section
        id="institutions"
        aria-labelledby="institutions-heading"
        className="mt-16 scroll-mt-20 lg:mt-20"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Institutional Partnerships &amp; Investor Relations
            </p>
            <h2
              id="institutions-heading"
              className="font-heading mt-1.5 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[28px]"
              style={{ color: "var(--text)" }}
            >
              Engineered for Prop Firms, Investors &amp; Enterprise Clients
            </h2>
          </div>
          <span
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
            style={{ color: "var(--muted)" }}
          >
            <BarChart3 className="h-4 w-4" style={{ color: "var(--label)" }} aria-hidden="true" />
            Transparent, Auditable Education Metrics
          </span>
        </div>

        {/* 3 Stakeholder Cards in a balanced horizontal row */}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STAKEHOLDER_CARDS.map((card) => (
            <div key={card.id} className="glass-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className="m-0 text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      {card.badge}
                    </p>
                    <h3
                      className="font-heading mt-1 mb-0 text-[16.5px] font-bold"
                      style={{ color: "var(--text)" }}
                    >
                      {card.title}
                    </h3>
                  </div>
                  <span
                    className="font-heading shrink-0 rounded-xl px-3 py-1.5 text-[16px] font-extrabold"
                    style={{
                      backgroundColor: "rgba(14, 165, 233, 0.14)",
                      color: "var(--label)",
                    }}
                  >
                    {card.headlineMetric}
                  </span>
                </div>
                <p
                  className="mt-1.5 mb-3 text-[12px]"
                  style={{ color: "var(--muted)" }}
                >
                  {card.metricLabel}
                </p>
              </div>
              <ul className="m-0 list-none space-y-1.5 p-0">
                {card.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-center gap-2 text-[12.5px]"
                    style={{ color: "var(--text)" }}
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          6. INSIDE THE ACADEMY — VISUAL CAMPUS GALLERY
      ================================================================ */}
      <section id="gallery" aria-labelledby="gallery-heading" className="mt-16 scroll-mt-20 lg:mt-20">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Campus &amp; Learning Environment
            </p>
            <h2
              id="gallery-heading"
              className="font-heading mt-1.5 mb-0 text-[22px] font-extrabold tracking-[-0.02em] sm:text-[26px]"
              style={{ color: "var(--text)" }}
            >
              Inside the Study Floor
            </h2>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CAMPUS_GALLERY.map((item) => (
            <figure
              key={item.label}
              className="group relative m-0 h-[190px] overflow-hidden rounded-[22px] sm:h-[220px]"
              style={{ border: "1px solid var(--line)" }}
            >
              <Image
                src={item.imageUrl}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 280px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6, 11, 28, 0.90) 0%, rgba(6, 11, 28, 0.18) 55%, transparent 100%)",
                }}
              />
              <figcaption className="absolute right-3.5 bottom-3.5 left-3.5">
                <span className="block text-[10px] font-bold tracking-[0.12em] uppercase text-[#38BDF8]">
                  {item.tag}
                </span>
                <span className="font-heading mt-0.5 block text-[14.5px] font-bold text-[#F1F5FF]">
                  {item.label}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ================================================================
          6.5. OFFICIAL TELEGRAM TRADING COMMUNITIES (ADMIN-CONTROLLED)
      ================================================================ */}
      {telegramCommunities.length > 0 ? (
        <div className="mt-16 lg:mt-20">
          <TelegramCommunitiesStrip communities={telegramCommunities} />
        </div>
      ) : null}

      {/* ================================================================
          7. FINAL GET STARTED CTA BANNER
      ================================================================ */}
      <section id="enroll" aria-label="Begin enrollment" className="mt-16 scroll-mt-20 lg:mt-20">
        <div
          className="glass-card relative overflow-hidden p-7 sm:p-10"
          style={{
            backgroundImage:
              "radial-gradient(520px 320px at 90% 20%, var(--glow), transparent 70%)",
          }}
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[60ch]">
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Admissions Open · Free Student Account
              </p>
              <h2
                className="font-heading mt-2 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[30px]"
                style={{ color: "var(--text)" }}
              >
                Ready to Experience {BRAND_NAME}?
              </h2>
              <p
                className="mt-2 mb-0 text-[14.5px] leading-[1.55]"
                style={{ color: "var(--muted)" }}
              >
                Create your free account in under two minutes to access full
                program syllabi, reserve Nairobi workshop seats, and join the
                next structured cohort.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={primaryHref}
                className="btn-primary h-11 px-6 text-[14.5px] no-underline"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!isSignedIn ? (
                <Link
                  href="/auth#signin"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline"
                >
                  Sign In
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
