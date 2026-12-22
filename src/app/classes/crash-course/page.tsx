import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Play,
  SlidersHorizontal,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import {
  CRASH_COURSE_META,
  FULL_COURSE_CATEGORIES,
  getPublicCourseCategories,
  type CourseCategoryId,
} from "@/content/classes";
import { getUserCourseProgress } from "@/lib/course-progress";

export const metadata: Metadata = {
  title: "Crash Course Syllabus",
  description: `All ${CRASH_COURSE_META.totalModules} modules across Intro to Trading, Prop Firm & Brokerage Selection, Importance of Funded Accounts, Trading Tools, and Advanced ($2 USD/module) research tracks at ${BRAND_NAME}.`,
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
  "advanced-institutional-execution": TrendingUp,
};

export default async function CrashCoursePage() {
  const session = await auth().catch(() => null);
  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);
  const isAdmin = session?.user?.role === "ADMIN";

  const progressResult = userId ? await getUserCourseProgress(userId) : null;
  const progress = progressResult?.snapshot ?? null;

  const categories = isSignedIn
    ? FULL_COURSE_CATEGORIES
    : getPublicCourseCategories();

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

  const resumeHref = (() => {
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

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      {session?.user?.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PageBreadcrumbHeader
          breadcrumbs={[
            { label: "Classes", href: "/classes" },
            { label: "Crash Course" },
          ]}
          backHref="/classes"
          backLabel="All classes"
          title="Basic Trading Crash Course"
          description={`${CRASH_COURSE_META.totalModules} modules · ${CRASH_COURSE_META.totalLessons} lessons · ~${CRASH_COURSE_META.totalMinutes} minutes. Select any module to open its full learning workspace.`}
          actions={
            isSignedIn ? (
              <Link
                href={resumeHref}
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {completedLessons > 0
                    ? `Resume (${overallPercent}%)`
                    : "Start Course"}
                </span>
              </Link>
            ) : (
              <Link
                href="/auth#signup"
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                Sign in to unlock full lessons
              </Link>
            )
          }
        />

        {isSignedIn ? (
          <div className="mb-8">
            <div
              className="mb-2 flex items-center justify-between text-[12.5px]"
              style={{ color: "var(--muted)" }}
            >
              <span>Overall course progress</span>
              <span className="font-semibold" style={{ color: "var(--text)" }}>
                {completedLessons} of {totalLessons} lessons ({overallPercent}%)
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--input)" }}
              role="progressbar"
              aria-valuenow={overallPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${overallPercent}%`,
                  background: "linear-gradient(90deg, var(--p1), var(--p2))",
                }}
              />
            </div>
          </div>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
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
                className="glass-card flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${cat.accentColor}1A`,
                          color: cat.accentColor,
                        }}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span
                        className="text-[11px] font-bold tracking-[0.12em] uppercase"
                        style={{ color: "var(--muted)" }}
                      >
                        Module {cat.moduleNumber} · {cat.badge}
                      </span>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 text-[12px]"
                      style={{ color: "var(--muted)" }}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                      {cat.estimatedMinutes}m
                    </span>
                  </div>

                  <h2
                    className="font-editorial mt-4 mb-2 text-[20px] font-semibold tracking-[-0.02em]"
                    style={{ color: "var(--text)" }}
                  >
                    {cat.title}
                  </h2>
                  <p
                    className="m-0 text-[13.5px] leading-[1.6]"
                    style={{ color: "var(--muted)" }}
                  >
                    {cat.briefSummary}
                  </p>

                  <ul className="mt-4 mb-0 list-none space-y-2 p-0">
                    {cat.lessons.map((lesson) => {
                      const isDone =
                        isSignedIn &&
                        progress?.lessons[lesson.id]?.status === "completed";
                      return (
                        <li key={lesson.id}>
                          <Link
                            href={`/classes/crash-course/${cat.id}?lesson=${encodeURIComponent(lesson.id)}`}
                            className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[13px] no-underline transition-colors hover:bg-[rgba(60,215,157,0.06)]"
                            style={{ color: "var(--text)" }}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: "var(--label)" }}
                                  aria-hidden="true"
                                />
                              ) : (
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: "var(--line-strong)" }}
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{lesson.title}</span>
                            </span>
                            <span
                              className="shrink-0 text-[11.5px]"
                              style={{ color: "var(--muted)" }}
                            >
                              {lesson.durationMinutes}m
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div
                  className="mt-5 flex items-center justify-between gap-3 pt-4"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <span
                    className="text-[12.5px] font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    {isSignedIn
                      ? `${done}/${cat.lessons.length} done (${pct}%)`
                      : `${cat.lessons.length} lessons · preview`}
                  </span>
                  <Link
                    href={`/classes/crash-course/${cat.id}`}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline hover:underline"
                    style={{ color: "var(--label)" }}
                  >
                    <span>
                      {isSignedIn
                        ? done === cat.lessons.length
                          ? "Review module"
                          : done > 0
                            ? "Continue module"
                            : "Open module"
                        : "Open preview"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
