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
        {/* Hero Section with Mentorship Visual */}
        <header
          className="glass-card relative overflow-hidden"
          style={{ borderColor: "var(--line-strong)" }}
        >
          {/* Ambient emerald glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(62, 207, 142, 0.14)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 -bottom-24 h-64 w-64 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(16, 185, 129, 0.10)" }}
          />

          <div className="relative grid lg:grid-cols-12 lg:items-stretch">
            {/* Left Copy & Actions */}
            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{
                    backgroundColor: "rgba(62, 207, 142, 0.12)",
                    border: "1px solid rgba(62, 207, 142, 0.28)",
                    color: "var(--label)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--label)" }}
                    aria-hidden="true"
                  />
                  Classes &amp; Mentorship
                </div>

                <h1
                  className="font-heading mt-4 m-0 text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[40px] xl:text-[44px]"
                  style={{ color: "var(--text)" }}
                >
                  Learn at your own pace
                </h1>

                <p
                  className="mt-3.5 mb-0 max-w-[46ch] text-[16px] leading-[1.65]"
                  style={{ color: "var(--muted)" }}
                >
                  Walk through real market setups, risk management, prop firm
                  evaluations, and platform execution with structured modules
                  and guided desk mentorship.
                </p>

                {/* Highlight pills */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {[
                    "Live Trade Setups",
                    "FundedNext",
                    "Deriv",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-lg px-2.5 py-1 text-[12px] font-medium"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                        color: "var(--text)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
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

            {/* Right Mentorship Hero Photograph */}
            <div className="relative min-h-[260px] w-full overflow-hidden sm:min-h-[340px] lg:col-span-7 lg:min-h-[400px]">
              <Image
                src="/images/classes/classes-mentorship-hero.jpg"
                alt="An experienced trader mentoring a student at a multi-monitor desk displaying a live XAU/USD trade setup, FundedNext funded account dashboard, and Deriv trading platform"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
              {/* Subtle left edge blend on desktop so photo melts smoothly into the card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(4, 17, 14, 0.72) 0%, rgba(4, 17, 14, 0.18) 22%, transparent 45%)",
                }}
              />
              {/* Gentle bottom vignette for depth without blocking monitors */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(4, 17, 14, 0.62) 0%, rgba(4, 17, 14, 0.08) 32%, transparent 60%)",
                }}
              />
              {/* Subtle bottom-left desk label */}
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11.5px] font-medium text-[#F4F9F6] backdrop-blur-md"
                  style={{
                    backgroundColor: "rgba(4, 17, 14, 0.76)",
                    border: "1px solid rgba(62, 207, 142, 0.30)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#3ECF8E]"
                    aria-hidden="true"
                  />
                  1-on-1 Chart Review · XAU/USD · FundedNext &amp; Deriv
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Program Proof Metrics Bar (from Programs) */}
        <section
          aria-label="Academy program highlights"
          className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {[
            {
              value: "4 Tracks",
              label: "MKT-101 to PRO-401",
              accent: "var(--label)",
            },
            {
              value: "AI + Quant",
              label: "Automated Ledger Audits",
              accent: "var(--status)",
            },
            {
              value: "89%",
              label: "60-Day Audit Completion",
              accent: "#34D399",
            },
            {
              value: "≤ 1.5%",
              label: "Daily Drawdown Mandate",
              accent: "var(--label)",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card p-4 sm:p-5"
            >
              <p
                className="font-heading m-0 text-[24px] font-extrabold tracking-[-0.03em] sm:text-[28px]"
                style={{ color: stat.accent }}
              >
                {stat.value}
              </p>
              <p
                className="mt-1 mb-0 text-[13.5px] leading-[1.4] font-medium"
                style={{ color: "var(--muted)" }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </section>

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
                          backgroundColor: "rgba(62, 207, 142, 0.12)",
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
                      className="font-heading mt-5 mb-2 text-[22px] font-bold tracking-[-0.015em]"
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

        {/* Crash Course Modules Index inside high-contrast card */}
        <section
          aria-labelledby="modules-index-heading"
          className="glass-card mt-12 p-6 sm:p-8"
        >
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2
                id="modules-index-heading"
                className="font-heading m-0 text-[22px] font-bold tracking-[-0.015em]"
                style={{ color: "var(--text)" }}
              >
                Crash Course Modules
              </h2>
              <p
                className="mt-1 mb-0 text-[15px]"
                style={{ color: "var(--muted)" }}
              >
                Open any module directly for lessons, examples, and practice.
              </p>
            </div>
            <Link
              href="/classes/crash-course"
              className="inline-flex items-center gap-1 text-[14px] font-semibold no-underline hover:underline"
              style={{ color: "var(--label)" }}
            >
              <span>View full syllabus</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {categories.map((cat) => {
              const Icon = MODULE_ICONS[cat.id];
              const done = isSignedIn
                ? cat.lessons.filter(
                    (l) => progress?.lessons[l.id]?.status === "completed",
                  ).length
                : 0;
              return (
                <Link
                  key={cat.id}
                  href={`/classes/crash-course/${cat.id}`}
                  className="group flex items-center justify-between gap-4 py-4 no-underline transition-colors hover:bg-[rgba(62,207,142,0.06)] px-3 -mx-3 rounded-lg"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className="text-[13px] font-bold tabular-nums shrink-0"
                      style={{ color: "var(--muted)" }}
                    >
                      {cat.moduleNumber}
                    </span>
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: "var(--input)",
                        color: "var(--label)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className="m-0 truncate text-[16px] font-semibold transition-colors group-hover:text-[var(--label)]"
                        style={{ color: "var(--text)" }}
                      >
                        {cat.shortTitle}
                      </p>
                      <p
                        className="m-0 truncate text-[14px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {cat.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span
                      className="hidden items-center gap-1 text-[13.5px] sm:inline-flex"
                      style={{ color: "var(--muted)" }}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {cat.estimatedMinutes}m
                    </span>
                    <span
                      className="text-[13.5px] font-medium tabular-nums"
                      style={{
                        color:
                          isSignedIn && done === cat.lessons.length
                            ? "var(--label)"
                            : "var(--muted)",
                      }}
                    >
                      {isSignedIn
                        ? `${done}/${cat.lessons.length}`
                        : `${cat.lessons.length} lessons`}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      style={{ color: "var(--muted)" }}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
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
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold tracking-[0.14em] uppercase"
                  style={{
                    backgroundColor: "rgba(252, 211, 77, 0.14)",
                    border: "1px solid rgba(252, 211, 77, 0.30)",
                    color: "var(--status)",
                  }}
                >
                  <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                  Prop-Firm Sponsorships
                </span>

                <h2
                  id="prop-firm-programs-heading"
                  className="font-heading mt-4 mb-2.5 text-[24px] leading-[1.18] font-extrabold tracking-[-0.025em] sm:text-[32px]"
                  style={{ color: "var(--text)" }}
                >
                  Partner With Our Funded-Trader Pipeline
                </h2>

                <p
                  className="m-0 text-[15.5px] leading-[1.65]"
                  style={{ color: "var(--muted)" }}
                >
                  Global prop firms sponsor merit evaluation scholarships,
                  co-brand live risk clinics, and connect with disciplined
                  graduates across 38+ countries.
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
