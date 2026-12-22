"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Lock,
  LockOpen,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Video,
  Wrench,
} from "lucide-react";
import { dispatchNavigationStart } from "@/components/system-loader";
import {
  ADVANCED_MODULE_PRICE_USD,
  CRASH_COURSE_META,
  FREE_CORE_LESSON_IDS,
  type AcademyWebinar,
  type CourseCategoryId,
  type FullCourseCategory,
  type FullCourseLesson,
  type PublicCourseCategory,
  type PublicCourseLesson,
} from "@/content/classes";
import type { CourseProgressSnapshot } from "@/lib/class-cookies";
import {
  PortalShell,
  type PortalNavGroup,
} from "@/components/portal/portal-shell";
import { InteractiveTradingLab } from "@/components/classes/interactive-trading-lab";
import { StudyRecordModal } from "@/components/classes/study-record-modal";

type AnyCategory = FullCourseCategory | PublicCourseCategory;
type AnyLesson = FullCourseLesson | PublicCourseLesson;

function isFullLesson(lesson: AnyLesson): lesson is FullCourseLesson {
  return "sections" in lesson && Array.isArray(lesson.sections);
}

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

type SidebarSectionId = CourseCategoryId | "portal-link" | "notes-link" | "cert-link" | "syllabus-link" | "webinars-link" | "tracks-link" | "classes-link";

interface ModulePageClientProps {
  categories: readonly AnyCategory[];
  activeModuleId: CourseCategoryId;
  initialLessonId: string | null;
  webinars: readonly AcademyWebinar[];
  isSignedIn: boolean;
  isAdmin?: boolean;
  unlockedModuleIds?: readonly string[];
  learnerName: string | null;
  learnerEmail?: string | null;
  initialProgress: CourseProgressSnapshot | null;
  progressSource: "cookie" | "db" | "guest" | "empty";
}

export function ModulePageClient({
  categories,
  activeModuleId,
  initialLessonId,
  webinars,
  isSignedIn,
  isAdmin = false,
  unlockedModuleIds = [],
  learnerName,
  learnerEmail,
  initialProgress,
  progressSource,
}: ModulePageClientProps) {
  const router = useRouter();
  const [progress, setProgress] = useState<CourseProgressSnapshot | null>(
    initialProgress,
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    initialLessonId,
  );
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [showStudyRecord, setShowStudyRecord] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState("");
  const unlockedSet = useMemo(
    () => new Set(unlockedModuleIds),
    [unlockedModuleIds],
  );

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeModuleId) ?? categories[0],
    [categories, activeModuleId],
  );

  const flatLessons = useMemo(
    () =>
      categories.flatMap((category) =>
        category.lessons.map((lesson) => ({ lesson, category })),
      ),
    [categories],
  );

  const [prevRouteKey, setPrevRouteKey] = useState({
    moduleId: activeModuleId,
    lessonId: initialLessonId,
  });
  if (
    prevRouteKey.moduleId !== activeModuleId ||
    prevRouteKey.lessonId !== initialLessonId
  ) {
    setPrevRouteKey({
      moduleId: activeModuleId,
      lessonId: initialLessonId,
    });
    setActiveLessonId(initialLessonId);
  }

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(""), 3800);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  useEffect(() => {
    if (!isSignedIn || progressSource !== "db") return;
    void fetch("/api/classes/progress", {
      method: "GET",
      cache: "no-store",
    }).catch(() => undefined);
  }, [isSignedIn, progressSource]);

  const coreCompletedCount = useMemo(() => {
    if (!isSignedIn || !progress) return 0;
    let count = 0;
    for (const id of FREE_CORE_LESSON_IDS) {
      if (progress.lessons[id]?.status === "completed") count += 1;
    }
    return count;
  }, [isSignedIn, progress]);

  const coreTotalCount = FREE_CORE_LESSON_IDS.size;
  const corePercent =
    coreTotalCount > 0 ? Math.round((coreCompletedCount / coreTotalCount) * 100) : 0;

  const syncLessonQuery = useCallback((lessonId: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (lessonId) {
      url.searchParams.set("lesson", lessonId);
    } else {
      url.searchParams.delete("lesson");
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, []);

  const syncProgressAction = useCallback(
    async (
      action:
        | "start_course"
        | "start_lesson"
        | "complete_lesson"
        | "reopen_lesson",
      lessonId: string,
    ) => {
      if (!isSignedIn) return;
      const nowIso = new Date().toISOString();

      setProgress((prev) => {
        const base: CourseProgressSnapshot = prev ?? {
          userId: "",
          courseSlug: CRASH_COURSE_META.slug,
          startedAt: nowIso,
          lastLessonId: lessonId,
          lastAccessedAt: nowIso,
          completedAt: null,
          lessons: {},
          webinarIds: [],
          cachedAt: Date.now(),
        };

        const nextLessons = { ...base.lessons };
        if (action === "start_course" || action === "start_lesson") {
          if (!nextLessons[lessonId]) {
            nextLessons[lessonId] = {
              lessonId,
              status: "in_progress",
              startedAt: nowIso,
              completedAt: null,
            };
          }
        } else if (action === "complete_lesson") {
          nextLessons[lessonId] = {
            lessonId,
            status: "completed",
            startedAt: nextLessons[lessonId]?.startedAt ?? nowIso,
            completedAt: nowIso,
          };
        } else if (action === "reopen_lesson") {
          nextLessons[lessonId] = {
            lessonId,
            status: "in_progress",
            startedAt: nextLessons[lessonId]?.startedAt ?? nowIso,
            completedAt: null,
          };
        }

        const nextCoreDone = Array.from(FREE_CORE_LESSON_IDS).filter(
          (id) => nextLessons[id]?.status === "completed",
        ).length;

        return {
          ...base,
          startedAt: base.startedAt ?? nowIso,
          lastLessonId: lessonId,
          lastAccessedAt: nowIso,
          completedAt: nextCoreDone >= FREE_CORE_LESSON_IDS.size ? nowIso : null,
          lessons: nextLessons,
          cachedAt: Date.now(),
        };
      });

      setIsSavingProgress(true);
      try {
        const res = await fetch("/api/classes/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, lessonId }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          progress?: CourseProgressSnapshot;
        } | null;
        if (res.ok && data?.ok && data.progress) {
          setProgress(data.progress);
        }
      } catch {
        setToastMessage("Saved locally — check connection to sync your record.");
      } finally {
        setIsSavingProgress(false);
      }
    },
    [isSignedIn],
  );

  // Enrollment auth MUST send students to their Portal (/dashboard), NOT back to /classes
  function handleRequestAuth(mode: "signin" | "signup") {
    dispatchNavigationStart();
    router.push(`/auth${mode === "signin" ? "#signin" : "#signup"}`);
  }

  function handleSelectModule(categoryId: CourseCategoryId, lessonId?: string | null) {
    if (categoryId === activeModuleId) {
      setActiveLessonId(lessonId ?? null);
      syncLessonQuery(lessonId ?? null);
      if (isSignedIn && lessonId) {
        void syncProgressAction("start_lesson", lessonId);
      }
      return;
    }
    const qs = lessonId ? `?lesson=${encodeURIComponent(lessonId)}` : "";
    dispatchNavigationStart();
    router.push(`/classes/crash-course/${categoryId}${qs}`);
  }

  function handleSelectLesson(lessonId: string | null) {
    setActiveLessonId(lessonId);
    syncLessonQuery(lessonId);
    if (isSignedIn && lessonId) {
      void syncProgressAction("start_lesson", lessonId);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleCompleteLesson(lessonId: string) {
    void syncProgressAction("complete_lesson", lessonId);
    const currentIndex = flatLessons.findIndex(
      (item) => item.lesson.id === lessonId,
    );
    const nextItem =
      currentIndex >= 0 && currentIndex + 1 < flatLessons.length
        ? flatLessons[currentIndex + 1]
        : null;

    if (!nextItem) {
      setToastMessage(
        "Congratulations! Open your Student Portal to claim your Award Certificate.",
      );
      return;
    }

    setToastMessage("Lesson completed! Advancing to the next lesson.");
    if (nextItem.category.id === activeModuleId) {
      setActiveLessonId(nextItem.lesson.id);
      syncLessonQuery(nextItem.lesson.id);
      void syncProgressAction("start_lesson", nextItem.lesson.id);
    } else {
      dispatchNavigationStart();
      router.push(
        `/classes/crash-course/${nextItem.category.id}?lesson=${encodeURIComponent(nextItem.lesson.id)}`,
      );
    }
  }

  if (!activeCategory) return null;

  // Build well-organized PortalShell sidebar groups by requested category
  const byGroup = (group: AnyCategory["categoryGroup"]) =>
    categories
      .filter((c) => c.categoryGroup === group)
      .map((cat) => {
        const done = isSignedIn
          ? cat.lessons.filter(
              (l) => progress?.lessons[l.id]?.status === "completed",
            ).length
          : 0;
        return {
          id: cat.id as SidebarSectionId,
          label: `${cat.moduleNumber}. ${cat.shortTitle}`,
          description: cat.briefSummary,
          icon: MODULE_ICONS[cat.id],
          badgeLabel: cat.isPaid
            ? `$${cat.priceUsd}`
            : isSignedIn
              ? `${done}/${cat.lessons.length}`
              : "Free",
        };
      });

  const navGroups: PortalNavGroup<SidebarSectionId>[] = [
    {
      group: "Intro to Trading",
      items: byGroup("Intro to Trading"),
    },
    {
      group: "Prop Firm & Brokerage",
      items: byGroup("Prop Firm & Brokerage Selection"),
    },
    {
      group: "Importance of Funded Account",
      items: byGroup("Importance of Funded Account"),
    },
    {
      group: "Trading Tools",
      items: byGroup("Trading Tools"),
    },
    {
      group: `Advanced Modules ($${ADVANCED_MODULE_PRICE_USD} USD)`,
      items: byGroup("Advanced Modules ($2 USD)"),
    },
    {
      group: "Portal & Class Links",
      items: [
        {
          id: "portal-link",
          label: "Student Portal",
          description: "Track progress, performance & continue reading",
          icon: LayoutDashboard,
          href: isSignedIn ? "/dashboard" : "/auth#signin",
        },
        {
          id: "notes-link",
          label: "Trading Notes & Charts",
          description: "Access study sheets, checklists & chart tables",
          icon: FileText,
          href: isSignedIn ? "/dashboard?section=resources" : "/auth#signin",
        },
        {
          id: "cert-link",
          label: "Award Certificate",
          description: "View completion certificate status",
          icon: Award,
          href: isSignedIn ? "/dashboard?section=certificate" : "/auth#signin",
        },
        {
          id: "syllabus-link",
          label: "Course Syllabus",
          description: "Browse all free and advanced modules",
          icon: BookOpen,
          href: "/classes/crash-course",
        },
        {
          id: "webinars-link",
          label: "Live & Replay Webinars",
          description: "Interactive clinics and session replays",
          icon: Video,
          href: "/classes/webinars",
        },
        {
          id: "tracks-link",
          label: "Specialized Tracks",
          description: "Additional academy cohorts",
          icon: Layers,
          href: "/classes/tracks",
        },
        {
          id: "classes-link",
          label: "All Classes Hub",
          description: "Return to the main classes catalog",
          icon: GraduationCap,
          href: "/classes",
        },
      ],
    },
  ];

  const activeLesson =
    activeLessonId
      ? activeCategory.lessons.find((l) => l.id === activeLessonId) ?? null
      : null;

  const activeFlatIndex = activeLesson
    ? flatLessons.findIndex((item) => item.lesson.id === activeLesson.id)
    : -1;
  const prevEntry = activeFlatIndex > 0 ? flatLessons[activeFlatIndex - 1] : null;
  const nextEntry =
    activeFlatIndex >= 0 && activeFlatIndex + 1 < flatLessons.length
      ? flatLessons[activeFlatIndex + 1]
      : null;

  const doneInModule = isSignedIn
    ? activeCategory.lessons.filter(
        (l) => progress?.lessons[l.id]?.status === "completed",
      ).length
    : 0;
  const isLessonCompleted =
    Boolean(activeLesson && isSignedIn && progress?.lessons[activeLesson.id]?.status === "completed");
  const fullLesson =
    activeLesson && isSignedIn && isFullLesson(activeLesson) ? activeLesson : null;

  const fallbackMeta = {
    id: activeCategory.id as SidebarSectionId,
    label: `Module ${activeCategory.moduleNumber}: ${activeCategory.shortTitle}`,
    description: activeCategory.briefSummary,
    icon: MODULE_ICONS[activeCategory.id],
  };

  return (
    <PortalShell<SidebarSectionId>
      portalIcon={GraduationCap}
      portalLabel="Classes Studio"
      navAriaLabel="Course modules and class navigation"
      openSidebarLabel="Open classes menu"
      navGroups={navGroups}
      activeSection={activeCategory.id}
      onSelectSection={(id) => {
        if (categories.some((c) => c.id === id)) {
          handleSelectModule(id as CourseCategoryId, null);
        }
      }}
      fallbackMeta={fallbackMeta}
      isGuest={!isSignedIn}
      user={{
        name: learnerName || "Guest Learner",
        email: learnerEmail || (isSignedIn ? "" : "Sign in to save progress"),
        roleLabel: isSignedIn ? (isAdmin ? "Admin" : "Student") : "Preview",
      }}
      headerActions={
        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <>
              <Link
                href="/dashboard"
                className="btn-secondary hidden h-9 px-3.5 text-[12.5px] no-underline sm:inline-flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>My Portal</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowStudyRecord(true)}
                className="btn-secondary h-9 px-3.5 text-[12.5px]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Study Record</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleRequestAuth("signup")}
              className="btn-primary h-9 px-4 text-[12.5px]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enroll Free</span>
            </button>
          )}
        </div>
      }
    >
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-[380px] items-center gap-2.5 rounded-2xl px-4 py-3 text-[13px] font-medium shadow-xl"
          style={{
            backgroundColor: "var(--bg)",
            border: "1px solid var(--label)",
            color: "var(--text)",
          }}
        >
          <Sparkles
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-[1060px] space-y-6">
        {/* Progress Summary Strip */}
        <section className="glass-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.12em] uppercase"
                style={{
                  backgroundColor: activeCategory.isPaid
                    ? "rgba(168, 85, 247, 0.16)"
                    : "rgba(16, 185, 129, 0.14)",
                  color: activeCategory.isPaid ? "#C084FC" : "var(--label)",
                }}
              >
                {activeCategory.isPaid
                  ? `Advanced · $${activeCategory.priceUsd}.00 USD`
                  : "Free Core Module"}
              </span>
              <span className="text-[12px]" style={{ color: "var(--muted)" }}>
                {activeCategory.categoryGroup}
              </span>
            </div>
            <h2
              className="font-editorial mt-1.5 mb-0 text-[20px] font-semibold tracking-[-0.02em] sm:text-[22px]"
              style={{ color: "var(--text)" }}
            >
              {activeCategory.title}
            </h2>
          </div>

          <div className="flex shrink-0 flex-col gap-1.5 sm:min-w-[220px]">
            <div className="flex items-center justify-between text-[12px]">
              <span style={{ color: "var(--muted)" }}>Core Course Progress</span>
              <span className="font-bold" style={{ color: "var(--label)" }}>
                {isSignedIn ? `${corePercent}%` : "Sign in"}
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--input)" }}
              role="progressbar"
              aria-valuenow={isSignedIn ? corePercent : 0}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${isSignedIn ? corePercent : 0}%`,
                  background: "linear-gradient(90deg, var(--p1), var(--p2))",
                }}
              />
            </div>
            <p className="m-0 text-[11.5px]" style={{ color: "var(--muted)" }}>
              {isSignedIn
                ? `${coreCompletedCount}/${coreTotalCount} core lessons · ${doneInModule}/${activeCategory.lessons.length} in module${isSavingProgress ? " · Syncing..." : ""}`
                : `${coreTotalCount} free core lessons + 3 advanced ($2 USD each)`}
            </p>
          </div>
        </section>

        {/* Lesson Pills inside Active Module */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Lessons in this module"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeLessonId === null}
            onClick={() => handleSelectLesson(null)}
            className="cursor-pointer rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-all"
            style={{
              background:
                activeLessonId === null
                  ? "linear-gradient(90deg, var(--p1), var(--p2))"
                  : "var(--card)",
              color: activeLessonId === null ? "#FFFFFF" : "var(--text)",
              border:
                activeLessonId === null
                  ? "1px solid transparent"
                  : "1px solid var(--line)",
            }}
          >
            Module Overview
          </button>
          {activeCategory.lessons.map((lesson, idx) => {
            const isSelected = activeLessonId === lesson.id;
            const isDone =
              isSignedIn && progress?.lessons[lesson.id]?.status === "completed";
            return (
              <button
                key={lesson.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectLesson(lesson.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-all"
                style={{
                  background: isSelected
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "var(--card)",
                  color: isSelected ? "#FFFFFF" : "var(--text)",
                  border: isSelected
                    ? "1px solid transparent"
                    : "1px solid var(--line)",
                }}
              >
                {isDone ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: isSelected ? "#FFFFFF" : "#10B981" }}
                    aria-hidden="true"
                  />
                ) : (
                  <span className="opacity-70">{idx + 1}.</span>
                )}
                <span className="max-w-[200px] truncate">{lesson.title}</span>
              </button>
            );
          })}
        </div>

        {/* Paid Advanced Module Fee Banner ($2 USD / module) */}
        {activeCategory.isPaid ? (
          unlockedSet.has(activeCategory.id) ? (
            <section
              className="glass-card p-4 sm:p-5"
              style={{
                borderColor: "rgba(16, 185, 129, 0.4)",
                background: "rgba(16, 185, 129, 0.08)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p
                  className="m-0 inline-flex items-center gap-2 text-[13px] font-bold"
                  style={{ color: "#10B981" }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Advanced Module Unlocked — Full research-backed content active on your account.
                </p>
                <Link
                  href="/dashboard?section=billing"
                  className="text-[12px] font-semibold underline"
                  style={{ color: "var(--label)" }}
                >
                  View Receipt
                </Link>
              </div>
            </section>
          ) : (
            <section
              className="glass-card p-5 sm:p-6"
              style={{
                borderColor: "rgba(168, 85, 247, 0.4)",
                background:
                  "linear-gradient(135deg, rgba(168, 85, 247, 0.10), rgba(14, 165, 233, 0.06))",
              }}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "#C084FC" }}
                  >
                    <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Advanced Topic · ${activeCategory.priceUsd}.00 USD One-Time
                  </p>
                  <h3
                    className="font-editorial mt-1 mb-1 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Unlock Research-Backed Deep Dive (${activeCategory.priceUsd} USD / Module)
                  </h3>
                  <p
                    className="m-0 text-[13px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    Pay securely with Stripe, PayPal, Card, PesaLink, or M-Pesa.
                    The 5 core crash course modules and completion certificate
                    remain completely free.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                  {isSignedIn ? (
                    <Link
                      href={`/checkout?type=CRASH_COURSE_MODULE&id=${encodeURIComponent(activeCategory.id)}`}
                      className="btn-primary h-10 px-5 text-[13px] no-underline whitespace-nowrap"
                    >
                      Unlock for ${activeCategory.priceUsd}.00 USD
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestAuth("signup")}
                      className="btn-primary h-10 px-5 text-[13px] whitespace-nowrap"
                    >
                      Sign Up to Unlock (${activeCategory.priceUsd} USD)
                    </button>
                  )}
                </div>
              </div>
            </section>
          )
        ) : null}

        {/* Active View: Module Overview OR Lesson Reader */}
        {!activeLesson ? (
          <div className="space-y-5">
            <section className="glass-card p-6 sm:p-7">
              <p
                className="m-0 text-[13.5px] leading-[1.7]"
                style={{ color: "var(--muted)" }}
              >
                {activeCategory.briefSummary}
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {activeCategory.lessons.map((lesson, idx) => {
                  const isDone =
                    isSignedIn &&
                    progress?.lessons[lesson.id]?.status === "completed";
                  return (
                    <article
                      key={lesson.id}
                      className="flex flex-col justify-between rounded-2xl p-4 transition-colors"
                      style={{
                        backgroundColor: "var(--input)",
                        border: `1px solid ${isDone ? "rgba(16,185,129,0.4)" : "var(--line)"}`,
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.1em]">
                          <span style={{ color: "var(--label)" }}>
                            Lesson {idx + 1} · {lesson.code}
                          </span>
                          <span
                            className="inline-flex items-center gap-1"
                            style={{ color: "var(--muted)" }}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {lesson.durationMinutes}m
                          </span>
                        </div>
                        <h3
                          className="font-editorial mt-2 mb-1.5 text-[15.5px] font-semibold leading-[1.35]"
                          style={{ color: "var(--text)" }}
                        >
                          {lesson.title}
                        </h3>
                        <p
                          className="m-0 text-[12.5px] leading-[1.55]"
                          style={{ color: "var(--muted)" }}
                        >
                          {lesson.briefIntro}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectLesson(lesson.id)}
                        className="btn-secondary mt-4 h-9 w-full text-[12.5px]"
                      >
                        {isDone ? "Review Lesson" : "Open Lesson"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Interactive Lab inside Module Overview */}
            <InteractiveTradingLab categoryId={activeCategory.id} />
          </div>
        ) : (
          <article className="glass-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-semibold" style={{ color: "var(--label)" }}>
                  {activeCategory.code} / {activeLesson.code}
                </span>
                <span style={{ color: "var(--muted)" }}>·</span>
                <span style={{ color: "var(--muted)" }}>
                  {activeLesson.durationMinutes} min · {activeLesson.level}
                </span>
              </div>
              {isLessonCompleted ? (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold"
                  style={{
                    backgroundColor: "rgba(16, 185, 129, 0.14)",
                    color: "#10B981",
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </span>
              ) : null}
            </div>

            <h2
              className="font-editorial mt-3 mb-4 text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]"
              style={{ color: "var(--text)" }}
            >
              {activeLesson.title}
            </h2>

            {/* Learning Objective */}
            <div
              className="mb-6 rounded-2xl p-4"
              style={{
                backgroundColor: "rgba(16, 185, 129, 0.08)",
                border: "1px solid rgba(16, 185, 129, 0.25)",
              }}
            >
              <p
                className="m-0 text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                What You Will Learn
              </p>
              <p
                className="mt-1 mb-0 text-[14px] font-medium"
                style={{ color: "var(--text)" }}
              >
                {activeLesson.objective}
              </p>
            </div>

            {fullLesson ? (
              <div className="space-y-6">
                {fullLesson.sections.map((section) => (
                  <section key={section.heading}>
                    <h3
                      className="font-editorial m-0 mb-2 text-[18px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {section.heading}
                    </h3>
                    <p
                      className="m-0 text-[14.5px] leading-[1.75]"
                      style={{ color: "var(--muted)" }}
                    >
                      {section.body}
                    </p>
                    {section.bullets && section.bullets.length > 0 ? (
                      <ul className="mt-3 mb-0 list-disc space-y-1.5 pl-5 text-[14px] leading-[1.65]" style={{ color: "var(--text)" }}>
                        {section.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}

                {/* Worked Example */}
                <div
                  className="rounded-2xl p-5"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "var(--label)" }}
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    Example · {fullLesson.practicalExample.label}
                  </p>
                  <h4
                    className="font-editorial mt-1.5 mb-1.5 text-[16px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {fullLesson.practicalExample.title}
                  </h4>
                  <p
                    className="m-0 text-[13.5px] leading-[1.65]"
                    style={{ color: "var(--muted)" }}
                  >
                    {fullLesson.practicalExample.content}
                  </p>
                </div>

                {/* Key Takeaways */}
                <div
                  className="rounded-2xl p-5"
                  style={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <h4
                    className="font-editorial m-0 mb-2.5 text-[15px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Key Takeaways
                  </h4>
                  <ul className="m-0 list-none space-y-2 p-0">
                    {fullLesson.keyTakeaways.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[13.5px]"
                        style={{ color: "var(--text)" }}
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: "#10B981" }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Self-Check Question */}
                <div
                  className="rounded-2xl p-5"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p
                    className="m-0 text-[11px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "var(--status)" }}
                  >
                    Quick Self-Check
                  </p>
                  <p
                    className="mt-1.5 mb-3 text-[14px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {fullLesson.selfCheckQuestion.prompt}
                  </p>
                  {revealedAnswers[fullLesson.id] ? (
                    <p
                      className="m-0 rounded-xl p-3 text-[13.5px]"
                      style={{
                        backgroundColor: "rgba(16, 185, 129, 0.10)",
                        color: "var(--text)",
                      }}
                    >
                      {fullLesson.selfCheckQuestion.answer}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedAnswers((prev) => ({
                          ...prev,
                          [fullLesson.id]: true,
                        }))
                      }
                      className="btn-secondary h-9 px-4 text-[12.5px]"
                    >
                      Reveal Answer
                    </button>
                  )}
                </div>

                {/* Complete Lesson Action */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 pt-4"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {prevEntry ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectModule(
                            prevEntry.category.id,
                            prevEntry.lesson.id,
                          )
                        }
                        className="btn-secondary h-10 px-4 text-[13px]"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectLesson(null)}
                        className="btn-secondary h-10 px-4 text-[13px]"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Overview</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isLessonCompleted ? (
                      <button
                        type="button"
                        onClick={() =>
                          void syncProgressAction("reopen_lesson", fullLesson.id)
                        }
                        className="btn-secondary h-10 px-4 text-[13px]"
                      >
                        Mark In Progress
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCompleteLesson(fullLesson.id)}
                        className="btn-primary h-10 px-5 text-[13px]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Complete &amp; Continue</span>
                      </button>
                    )}

                    {nextEntry ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectModule(
                            nextEntry.category.id,
                            nextEntry.lesson.id,
                          )
                        }
                        className="btn-secondary h-10 px-4 text-[13px]"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : isSignedIn && activeCategory.isPaid && !unlockedSet.has(activeCategory.id) ? (
              /* Signed-in but paid module locked */
              <div className="space-y-4">
                <p
                  className="m-0 text-[14.5px] leading-[1.7]"
                  style={{ color: "var(--muted)" }}
                >
                  {activeLesson.briefIntro}
                </p>
                <div
                  className="rounded-2xl p-6 text-center"
                  style={{
                    backgroundColor: "rgba(168, 85, 247, 0.08)",
                    border: "1px dashed rgba(168, 85, 247, 0.45)",
                  }}
                >
                  <Lock
                    className="mx-auto h-7 w-7"
                    style={{ color: "#C084FC" }}
                    aria-hidden="true"
                  />
                  <h3
                    className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Unlock Module {activeCategory.moduleNumber} (${activeCategory.priceUsd}.00 USD)
                  </h3>
                  <p
                    className="mx-auto mt-0 mb-5 max-w-[46ch] text-[13.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    Complete secure checkout using Stripe, PayPal, Card,
                    PesaLink, or M-Pesa to unlock all full lessons in this
                    advanced module.
                  </p>
                  <Link
                    href={`/checkout?type=CRASH_COURSE_MODULE&id=${encodeURIComponent(activeCategory.id)}`}
                    className="btn-primary h-10 px-6 text-[13.5px] no-underline"
                  >
                    Proceed to Secure Checkout (${activeCategory.priceUsd}.00 USD)
                  </Link>
                </div>
              </div>
            ) : (
              /* Signed-out Read-Only Preview + Enroll CTA -> Portal */
              <div className="space-y-4">
                <p
                  className="m-0 text-[14.5px] leading-[1.7]"
                  style={{ color: "var(--muted)" }}
                >
                  {activeLesson.briefIntro}
                </p>
                <div
                  className="rounded-2xl p-6 text-center"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px dashed var(--line-strong)",
                  }}
                >
                  <Lock
                    className="mx-auto h-7 w-7"
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                  <h3
                    className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Sign Up or Sign In to Unlock Full Lessons &amp; Resources
                  </h3>
                  <p
                    className="mx-auto mt-0 mb-5 max-w-[46ch] text-[13.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    Enroll to access full trading notes, reference charts,
                    progress tracking, and your completion certificate directly
                    inside your Student Portal.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleRequestAuth("signup")}
                      className="btn-primary h-10 px-5 text-[13.5px]"
                    >
                      Create Free Account
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestAuth("signin")}
                      className="btn-secondary h-10 px-5 text-[13.5px]"
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            )}
          </article>
        )}

        {/* Interactive Lab visible below lessons too */}
        {activeLesson ? (
          <InteractiveTradingLab categoryId={activeCategory.id} />
        ) : null}
      </div>

      {showStudyRecord && isSignedIn && progress ? (
        <StudyRecordModal
          learnerName={learnerName || "Student"}
          categories={categories}
          webinars={webinars}
          progress={progress}
          onClose={() => setShowStudyRecord(false)}
          onOpenLesson={(lessonId) => {
            const match = flatLessons.find(
              (item) => item.lesson.id === lessonId,
            );
            setShowStudyRecord(false);
            if (match) handleSelectModule(match.category.id, match.lesson.id);
          }}
        />
      ) : null}
    </PortalShell>
  );
}
