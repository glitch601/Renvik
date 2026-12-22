import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  ChevronRight,
  Clock,
  Compass,
  Handshake,
  Layers,
  Lock,
  Play,
  SlidersHorizontal,
  Video,
  Wrench,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getPublishedManagedCourses } from "@/lib/academy-content";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { ProgramsPortfolioGrid } from "@/components/portfolio/programs-portfolio-grid";
import { PartnerImpactCarousel } from "@/components/classes/partner-impact-carousel";
import { ABOUT_IMPACT_CAROUSEL_SLIDES } from "@/content/about";
import {
  PROGRAMS_PARTNER_TIERS,
  PROGRAMS_PORTFOLIO_ITEMS,
} from "@/content/programs-portfolio";
import {
  CRASH_COURSE_META,
  FULL_COURSE_CATEGORIES,
  getPublicCourseCategories,
  getPublicWebinars,
  type CourseCategoryId,
} from "@/content/classes";
import { getUserCourseProgress } from "@/lib/course-progress";

export const metadata: Metadata = {
  title: "Classes",
  description: `Browse structured trading classes, crash course modules, and live webinars at ${BRAND_NAME}. Educational only.`,
};

export const dynamic = "force-dynamic";

const MODULE_ICONS: Record<CourseCategoryId, typeof Compass> = {
  "basics-of-trading": Compass,
  "prop-firms": Building2,
  "funded-accounts": Briefcase,
  "trading-mechanics": SlidersHorizontal,
  "trading-tools": Wrench,
  "advanced-research-papers": BookOpen,
  "advanced-backtest-history": Layers,
  "advanced-institutional-execution": Handshake,
};

interface ClassesPageProps {
  searchParams: Promise<{
    module?: string | string[];
    lesson?: string | string[];
  }>;
}

export default async function ClassesPage({ searchParams }: ClassesPageProps) {
  const [session, resolvedSearchParams, managedCourses] = await Promise.all([
    auth().catch(() => null),
    searchParams,
    getPublishedManagedCourses(),
  ]);

  // Preserve legacy deep links (?module=...&lesson=...) by redirecting to dedicated module pages
  const rawModule = Array.isArray(resolvedSearchParams.module)
    ? resolvedSearchParams.module[0]
    : resolvedSearchParams.module;
  const rawLesson = Array.isArray(resolvedSearchParams.lesson)
    ? resolvedSearchParams.lesson[0]
    : resolvedSearchParams.lesson;

  if (rawModule && FULL_COURSE_CATEGORIES.some((c) => c.id === rawModule)) {
    const query = rawLesson ? `?lesson=${encodeURIComponent(rawLesson)}` : "";
    redirect(`/classes/crash-course/${rawModule}${query}`);
  }

  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);
  const isAdmin = session?.user?.role === "ADMIN";

  const progressResult = userId ? await getUserCourseProgress(userId) : null;
  const progress = progressResult?.snapshot ?? null;

  const categories = isSignedIn
    ? FULL_COURSE_CATEGORIES
    : getPublicCourseCategories();
  const webinarCount = getPublicWebinars().length;

  const totalLessons = categories.reduce((sum, c) => sum + c.lessons.length, 0);
  const completedLessons = isSignedIn
    ? categories.reduce(
        (sum, c) =>
          sum +
          c.lessons.filter((l) => progress?.lessons[l.id]?.status === "completed")
            .length,
        0,
      )
    : 0;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const resumeTarget = (() => {
    const lastId = progress?.lastLessonId;
    if (lastId) {
      for (const cat of categories) {
        if (cat.lessons.some((l) => l.id === lastId)) {
          return `/classes/crash-course/${cat.id}?lesson=${encodeURIComponent(lastId)}`;
        }
      }
    }
    return `/classes/crash-course/${categories[0]?.id ?? "basics-of-trading"}`;
  })();

  const topCategories = [
    {
      href: "/classes/crash-course",
      label: "Crash Course",
      meta: `${CRASH_COURSE_META.totalModules} modules · ${CRASH_COURSE_META.totalLessons} lessons`,
      description:
        "Self-paced curriculum covering trading basics, prop firms, funded accounts, mechanics, and tools.",
      icon: BookOpen,
      cta: isSignedIn && completedLessons > 0 ? "Continue course" : "Browse syllabus",
    },
    {
      href: "/classes/webinars",
      label: "Live & Replay Webinars",
      meta: `${webinarCount} sessions · UTC`,
      description:
        "Interactive briefings, Q&A clinics, and on-demand studio walkthroughs with seat booking.",
      icon: Video,
      cta: "View webinars",
    },
    ...(managedCourses.length > 0
      ? [
          {
            href: "/classes/tracks",
            label: "Specialized Tracks",
            meta: `${managedCourses.length} published`,
            description:
              "Additional structured tracks and study cohorts published by the academy desk.",
            icon: Layers,
            cta: "Explore tracks",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      {session?.user?.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <main className="w-full px-4 py-10 sm:px-6 sm:py-14 lg:px-8 xl:px-10">
        {/* Hero Section with Mentorship Visual — blended directly into background */}
        <header className="relative">
          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Copy & Actions */}
            <div className="flex flex-col justify-between gap-6 px-1 py-2 lg:col-span-5">
              <div>
                <p
                  className="m-0 inline-flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--label)" }}
                    aria-hidden="true"
                  />
                  Trading Education &amp; Market Development
                </p>

                <h1
                  className="font-editorial mt-4 m-0 font-semibold leading-[1.05] tracking-[-0.02em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(34px, 4.2vw, 54px)",
                  }}
                >
                  Learn at your{" "}
                  <em className="italic" style={{ color: "var(--p1)" }}>
                    own pace.
                  </em>
                </h1>

                <p
                  className="mt-4 mb-0 max-w-[48ch] text-[17.5px] leading-[1.78] sm:text-[18.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  Build a strong foundation through{" "}
                  <span className="font-semibold" style={{ color: "var(--text)" }}>
                    structured learning programmes
                  </span>{" "}
                  covering{" "}
                  <span className="font-medium" style={{ color: "var(--p1)" }}>
                    market structure, liquidity, risk management and trading
                    strategies
                  </span>
                  —with{" "}
                  <span className="font-medium" style={{ color: "var(--label)" }}>
                    live webinars, practical trading sessions and guided
                    mentorship
                  </span>
                  .
                </p>

                {/* Highlight labels (blended, no card borders) */}
                <p
                  className="mt-5 mb-0 text-[12.5px] font-semibold tracking-[0.04em]"
                  style={{ color: "var(--label)" }}
                >
                  Live Trade Setups  &bull;  FundedNext  &bull;  Deriv
                </p>
              </div>

              <div className="pt-2">
                {isSignedIn ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span style={{ color: "var(--muted)" }}>
                        <strong style={{ color: "var(--text)" }}>
                          {completedLessons}/{totalLessons}
                        </strong>{" "}
                        lessons completed
                      </span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: "var(--label)" }}
                      >
                        {overallPercent}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--input)" }}
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${overallPercent}%`,
                          background:
                            "linear-gradient(90deg, var(--p1), var(--p2))",
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={resumeTarget}
                        className="btn-primary h-10 px-5 text-[13.5px] no-underline"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {completedLessons > 0 ? "Resume course" : "Start Course"}
                        </span>
                      </Link>
                      <Link
                        href="/classes/crash-course"
                        className="btn-secondary h-10 px-4 text-[13px] no-underline"
                      >
                        View syllabus
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href="/classes/crash-course"
                        className="btn-primary h-10 px-5 text-[13.5px] no-underline"
                      >
                        <span>Browse syllabus</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/auth#signin"
                        className="btn-secondary h-10 px-4 text-[13px] no-underline"
                      >
                        Sign in
                      </Link>
                    </div>
                    <p
                      className="m-0 inline-flex items-center gap-1.5 text-[12.5px]"
                      style={{ color: "var(--muted)" }}
                    >
                      <Lock
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: "var(--status)" }}
                        aria-hidden="true"
                      />
                      Previews open · Sign in for full lessons
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Mentorship Hero Photograph — softly blended into background */}
            <div className="relative min-h-[260px] w-full overflow-hidden rounded-2xl sm:min-h-[340px] lg:col-span-7 lg:min-h-[410px]">
              <Image
                src="/images/classes/classes-mentorship-hero.jpg"
                alt="An experienced trader mentoring a student at a multi-monitor desk displaying a live XAU/USD trade setup, FundedNext funded account dashboard, and Deriv trading platform"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
              {/* Soft edge fades so the photo melts seamlessly into the page background */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(4, 21, 34, 0.55) 0%, transparent 24%, transparent 88%, rgba(4, 21, 34, 0.35) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(4, 21, 34, 0.62) 0%, rgba(4, 21, 34, 0.08) 32%, transparent 60%)",
                }}
              />
              {/* Subtle bottom-left desk label */}
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11.5px] font-medium text-[#E8F1EE] backdrop-blur-md"
                  style={{
                    backgroundColor: "rgba(4, 21, 34, 0.72)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#3CD79D]"
                    aria-hidden="true"
                  />
                  1-on-1 Chart Review · XAU/USD · FundedNext &amp; Deriv
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Official FundedNext & Deriv Partnership + Global & Africa Mentorship Statistics Carousel */}
        <PartnerImpactCarousel
          slides={[
            ABOUT_IMPACT_CAROUSEL_SLIDES[2]!,
            ABOUT_IMPACT_CAROUSEL_SLIDES[0]!,
            ABOUT_IMPACT_CAROUSEL_SLIDES[1]!,
            ABOUT_IMPACT_CAROUSEL_SLIDES[3]!,
          ]}
        />

        {/* Primary Categories */}
        <section aria-labelledby="classes-categories-heading" className="mt-10">
          <h2 id="classes-categories-heading" className="sr-only">
            Class Categories
          </h2>
          <div
            className={`grid gap-5 ${
              topCategories.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"
            }`}
          >
            {topCategories.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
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
                        {item.meta}
                      </span>
                    </div>

                    <h3
                      className="font-editorial mt-5 mb-2 text-[22px] font-semibold tracking-[-0.02em]"
                      style={{ color: "var(--text)" }}
                    >
                      {item.label}
                    </h3>
                    <p
                      className="m-0 text-[15px] leading-[1.65]"
                      style={{ color: "var(--muted)" }}
                    >
                      {item.description}
                    </p>
                  </div>

                  <span
                    className="mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-semibold transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ color: "var(--label)" }}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Crash Course Modules — High-Contrast SEO Curriculum Grid (Coursera / Khan Academy / BabyPips pattern) */}
        <section
          aria-labelledby="modules-index-heading"
          className="mt-14"
        >
          {/* Schema.org Course + ItemList JSON-LD for rich search results */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Course",
                name: `${BRAND_NAME} — ${CRASH_COURSE_META.title}`,
                description: CRASH_COURSE_META.subtitle,
                provider: {
                  "@type": "Organization",
                  name: BRAND_NAME,
                },
                hasCourseInstance: {
                  "@type": "CourseInstance",
                  courseMode: "online",
                  courseWorkload: `PT${CRASH_COURSE_META.totalMinutes}M`,
                },
                hasPart: categories.map((cat, idx) => ({
                  "@type": "LearningResource",
                  position: idx + 1,
                  name: `${cat.moduleNumber}. ${cat.title}`,
                  description: cat.briefSummary,
                  timeRequired: `PT${cat.estimatedMinutes}M`,
                  educationalLevel: cat.isPaid ? "Advanced" : "Beginner",
                  isAccessibleForFree: !cat.isPaid,
                  url: `/classes/crash-course/${cat.id}`,
                })),
              }),
            }}
          />

          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                className="m-0 text-[11.5px] font-bold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Structured Curriculum · {CRASH_COURSE_META.totalModules} Modules · {CRASH_COURSE_META.totalLessons} Lessons
              </p>
              <h2
                id="modules-index-heading"
                className="font-editorial mt-1.5 mb-0 text-[26px] font-semibold tracking-[-0.02em] sm:text-[32px]"
                style={{ color: "var(--text)" }}
              >
                Crash Course Modules
              </h2>
              <p
                className="mt-2 mb-0 max-w-[64ch] text-[15px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                Progress step by step from Intro to Trading through Prop Firms,
                Funded Accounts, and Tools — then deepen your edge with optional
                $2 USD research-backed advanced modules.
              </p>
            </div>
            <Link
              href="/classes/crash-course"
              className="btn-secondary h-10 shrink-0 px-5 text-[13.5px] no-underline whitespace-nowrap"
            >
              <span>View full syllabus</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat) => {
              const Icon = MODULE_ICONS[cat.id];
              const done = isSignedIn
                ? cat.lessons.filter(
                    (l) => progress?.lessons[l.id]?.status === "completed",
                  ).length
                : 0;
              const pct = Math.round((done / cat.lessons.length) * 100);

              return (
                <article
                  key={cat.id}
                  className="glass-card flex h-full flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--label)] sm:p-6"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: cat.isPaid
                      ? "rgba(168, 85, 247, 0.34)"
                      : "var(--line-strong)",
                  }}
                >
                  <div>
                    {/* Top row: Icon + Module Number + Pricing Tier Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${cat.accentColor}22`,
                            border: `1px solid ${cat.accentColor}55`,
                            color: cat.accentColor,
                          }}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span
                          className="text-[12.5px] font-extrabold tracking-[0.06em] tabular-nums"
                          style={{ color: "var(--text)" }}
                        >
                          MOD {cat.moduleNumber}
                        </span>
                      </div>

                      <span
                        className="rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.06em] uppercase"
                        style={{
                          backgroundColor: cat.isPaid
                            ? "rgba(168, 85, 247, 0.16)"
                            : "rgba(60, 215, 157, 0.14)",
                          color: cat.isPaid ? "#C084FC" : "var(--label)",
                          border: cat.isPaid
                            ? "1px solid rgba(168, 85, 247, 0.35)"
                            : "1px solid rgba(60, 215, 157, 0.3)",
                        }}
                      >
                        {cat.isPaid ? `$${cat.priceUsd} USD` : "Free"}
                      </span>
                    </div>

                    {/* Category Group Eyebrow */}
                    <p
                      className="mt-4 mb-0 text-[11px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--muted)" }}
                    >
                      {cat.categoryGroup}
                    </p>

                    {/* Title */}
                    <h3
                      className="font-editorial mt-1.5 mb-2 text-[19px] font-semibold leading-[1.25] tracking-[-0.02em]"
                      style={{ color: "var(--text)" }}
                    >
                      <Link
                        href={`/classes/crash-course/${cat.id}`}
                        className="text-inherit no-underline hover:underline"
                      >
                        {cat.shortTitle}
                      </Link>
                    </h3>

                    {/* Summary */}
                    <p
                      className="m-0 text-[13.5px] leading-[1.6]"
                      style={{ color: "var(--muted)" }}
                    >
                      {cat.briefSummary}
                    </p>

                    {/* Direct Lesson Links (SSR for SEO + quick scannability) */}
                    <ul
                      className="mt-4 mb-0 list-none space-y-2 border-t pt-3.5 p-0"
                      style={{ borderColor: "var(--line)" }}
                    >
                      {cat.lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <Link
                            href={`/classes/crash-course/${cat.id}?lesson=${encodeURIComponent(lesson.id)}`}
                            className="flex items-start justify-between gap-2 text-[13px] leading-[1.4] no-underline transition-colors hover:text-[var(--label)]"
                            style={{ color: "var(--text)" }}
                          >
                            <span className="line-clamp-1 font-medium">
                              {lesson.title}
                            </span>
                            <span
                              className="shrink-0 text-[11.5px] tabular-nums"
                              style={{ color: "var(--muted)" }}
                            >
                              {lesson.durationMinutes}m
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Card Footer: Meta, Progress & Primary Action */}
                  <div
                    className="mt-5 space-y-3 border-t pt-4"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[12.5px] font-medium">
                      <span
                        className="inline-flex items-center gap-1.5"
                        style={{ color: "var(--muted)" }}
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        ~{cat.estimatedMinutes}m · {cat.lessons.length} lessons
                      </span>
                      {isSignedIn ? (
                        <span
                          className="font-bold tabular-nums"
                          style={{
                            color: pct === 100 ? "#10B981" : "var(--label)",
                          }}
                        >
                          {done}/{cat.lessons.length}
                        </span>
                      ) : null}
                    </div>

                    {isSignedIn ? (
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: "var(--input)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            background: "linear-gradient(90deg, var(--p1), var(--p2))",
                          }}
                        />
                      </div>
                    ) : null}

                    <Link
                      href={`/classes/crash-course/${cat.id}`}
                      className={
                        cat.isPaid
                          ? "btn-secondary h-9.5 w-full text-[13px] no-underline"
                          : "btn-primary h-9.5 w-full text-[13px] no-underline"
                      }
                    >
                      <span>
                        {isSignedIn
                          ? done === cat.lessons.length
                            ? "Review Module"
                            : done > 0
                              ? "Continue Module"
                              : cat.isPaid
                                ? `Unlock ($${cat.priceUsd} USD)`
                                : "Start Module"
                          : cat.isPaid
                            ? `Preview ($${cat.priceUsd} USD)`
                            : "Open Module"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Flagship Trading Tracks (Consolidated from Programs) */}
        <div className="mt-14 space-y-14">
          <ProgramsPortfolioGrid
            items={PROGRAMS_PORTFOLIO_ITEMS.filter(
              (item) =>
                item.id === "forex-foundations-track" ||
                item.id === "price-action-market-structure-lab" ||
                item.id === "prop-firm-evaluation-readiness",
            )}
          />

          {/* Compact Prop-Firm Sponsorship Preview — full deck lives at /events/sponsorships */}
          <section
            id="prop-firm-programs"
            aria-labelledby="prop-firm-programs-heading"
            className="glass-card scroll-mt-20 p-6 sm:p-8 lg:p-10"
          >
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-[58ch]">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold tracking-[0.18em] uppercase"
                  style={{
                    backgroundColor: "rgba(252, 211, 77, 0.14)",
                    border: "1px solid rgba(252, 211, 77, 0.30)",
                    color: "var(--status)",
                  }}
                >
                  <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                  Mentorship &amp; Career Pathways
                </span>

                <h2
                  id="prop-firm-programs-heading"
                  className="font-editorial mt-4 mb-2.5 text-[24px] leading-[1.18] font-semibold tracking-[-0.02em] sm:text-[32px]"
                  style={{ color: "var(--text)" }}
                >
                  Mentorship &amp; Professional Development
                </h2>

                <p
                  className="m-0 text-[15.5px] leading-[1.65]"
                  style={{ color: "var(--muted)" }}
                >
                  Develop your trading capabilities through structured
                  mentorship programmes, personalised guidance and practical
                  market training—gaining insights into the requirements of
                  proprietary trading firms and regulated brokerages.
                </p>

                {/* Few concise format examples */}
                <ul className="mt-5 m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                  {PROGRAMS_PARTNER_TIERS.slice(0, 2).map((tier) => (
                    <li
                      key={tier.id}
                      className="rounded-xl px-4 py-3"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <p
                        className="m-0 text-[14.5px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {tier.name}
                      </p>
                      <p
                        className="mt-1 mb-0 text-[13.5px] leading-[1.45]"
                        style={{ color: "var(--muted)" }}
                      >
                        {tier.reachSummary}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                <Link
                  href="/events/sponsorships"
                  className="btn-primary h-11 px-6 text-[14.5px] no-underline whitespace-nowrap"
                >
                  <span>View all packages &amp; media kit</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/events/sponsorships#prop-firm-partnerships"
                  className="btn-secondary h-11 px-5 text-[14px] no-underline whitespace-nowrap"
                >
                  Request partnership brief
                </Link>
              </div>
            </div>
          </section>
        </div>

        <p
          className="mt-12 mb-0 text-center text-[13.5px]"
          style={{ color: "var(--muted)" }}
        >
          Educational curriculum only — {BRAND_NAME} does not provide trade
          signals or financial advice.
        </p>
      </main>
    </div>
  );
}
