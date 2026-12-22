"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileSpreadsheet,
  HelpCircle,
  Layers,
  LayoutList,
  Lightbulb,
  Lock,
  LockOpen,
  Menu,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import type {
  CourseCategoryId,
  FullCourseCategory,
  FullCourseLesson,
  PublicCourseCategory,
  PublicCourseLesson,
} from "@/content/classes";
import type { CourseProgressSnapshot } from "@/lib/class-cookies";
import { InteractiveTradingLab } from "@/components/classes/interactive-trading-lab";

type AnyCategory = FullCourseCategory | PublicCourseCategory;
type AnyLesson = FullCourseLesson | PublicCourseLesson;

function isFullLesson(lesson: AnyLesson): lesson is FullCourseLesson {
  return "sections" in lesson && Array.isArray(lesson.sections);
}

const CATEGORY_ICONS: Record<CourseCategoryId, typeof Compass> = {
  "basics-of-trading": Compass,
  "prop-firms": Building2,
  "funded-accounts": Briefcase,
  "trading-mechanics": SlidersHorizontal,
  "trading-tools": Wrench,
  "advanced-research-papers": BookOpen,
  "advanced-backtest-history": Layers,
  "advanced-institutional-execution": Award,
};

interface ModuleLearningViewProps {
  categories: readonly AnyCategory[];
  activeCategory: AnyCategory;
  activeLessonId: string | null; // null shows Module Overview
  isSignedIn: boolean;
  progress: CourseProgressSnapshot | null;
  isSavingProgress: boolean;
  onBackToClasses: () => void;
  onSelectModule: (categoryId: CourseCategoryId, lessonId?: string | null) => void;
  onSelectLesson: (lessonId: string | null) => void;
  onCompleteLesson: (lessonId: string) => void;
  onReopenLesson: (lessonId: string) => void;
  onOpenStudyRecord: () => void;
  onRequestAuth: (mode: "signin" | "signup") => void;
}

export function ModuleLearningView({
  categories,
  activeCategory,
  activeLessonId,
  isSignedIn,
  progress,
  isSavingProgress,
  onBackToClasses,
  onSelectModule,
  onSelectLesson,
  onCompleteLesson,
  onReopenLesson,
  onOpenStudyRecord,
  onRequestAuth,
}: ModuleLearningViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedState, setExpandedState] = useState<{
    forActiveId: CourseCategoryId;
    expandedIds: CourseCategoryId[];
  }>({
    forActiveId: activeCategory.id,
    expandedIds: [activeCategory.id],
  });
  const [revealedLessons, setRevealedLessons] = useState<Record<string, boolean>>({});
  const [selfRatings, setSelfRatings] = useState<Record<string, "got-it" | "review">>({});

  const expandedModuleIds =
    expandedState.forActiveId === activeCategory.id
      ? expandedState.expandedIds
      : [activeCategory.id];

  function toggleModuleExpanded(categoryId: CourseCategoryId) {
    const current = expandedModuleIds;
    const isOpen = current.includes(categoryId);
    setExpandedState({
      forActiveId: activeCategory.id,
      expandedIds: isOpen
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    });
  }

  // Flatten all lessons for seamless Previous / Next navigation across modules
  const flatLessons: Array<{ lesson: AnyLesson; category: AnyCategory }> = [];
  for (const cat of categories) {
    for (const lesson of cat.lessons) {
      flatLessons.push({ lesson, category: cat });
    }
  }

  const totalLessonsCount = flatLessons.length;
  const totalCompletedLessons = isSignedIn
    ? flatLessons.filter(
        ({ lesson }) => progress?.lessons[lesson.id]?.status === "completed",
      ).length
    : 0;
  const overallPercent =
    totalLessonsCount > 0
      ? Math.round((totalCompletedLessons / totalLessonsCount) * 100)
      : 0;
  const completedModulesCount = isSignedIn
    ? categories.filter((cat) =>
        cat.lessons.every(
          (l) => progress?.lessons[l.id]?.status === "completed",
        ),
      ).length
    : 0;
  const totalCourseMinutes = flatLessons.reduce(
    (sum, { lesson }) => sum + lesson.durationMinutes,
    0,
  );
  const completedCourseMinutes = isSignedIn
    ? flatLessons.reduce(
        (sum, { lesson }) =>
          progress?.lessons[lesson.id]?.status === "completed"
            ? sum + lesson.durationMinutes
            : sum,
        0,
      )
    : 0;
  const remainingCourseMinutes = Math.max(
    0,
    totalCourseMinutes - completedCourseMinutes,
  );

  const activeLessonIndex = activeLessonId
    ? flatLessons.findIndex((item) => item.lesson.id === activeLessonId)
    : -1;
  const activeLesson =
    activeLessonIndex >= 0 ? flatLessons[activeLessonIndex]?.lesson ?? null : null;

  const prevEntry =
    activeLessonIndex > 0 ? flatLessons[activeLessonIndex - 1] ?? null : null;
  const nextEntry =
    activeLessonIndex >= 0 && activeLessonIndex + 1 < flatLessons.length
      ? flatLessons[activeLessonIndex + 1] ?? null
      : null;

  const doneInModule = isSignedIn
    ? activeCategory.lessons.filter(
        (l) => progress?.lessons[l.id]?.status === "completed",
      ).length
    : 0;
  const modulePercent = Math.round(
    (doneInModule / activeCategory.lessons.length) * 100,
  );
  const ActiveCatIcon = CATEGORY_ICONS[activeCategory.id];

  const activeRecord =
    activeLesson && isSignedIn ? progress?.lessons[activeLesson.id] : undefined;
  const isCompleted = activeRecord?.status === "completed";
  const isInProgress = activeRecord?.status === "in_progress";
  const fullLesson =
    activeLesson && isSignedIn && isFullLesson(activeLesson)
      ? activeLesson
      : null;

  const isAnswerRevealed = activeLesson
    ? Boolean(revealedLessons[activeLesson.id])
    : false;
  const currentSelfRating = activeLesson
    ? selfRatings[activeLesson.id]
    : undefined;

  function goToEntry(entry: { lesson: AnyLesson; category: AnyCategory }) {
    if (entry.category.id !== activeCategory.id) {
      onSelectModule(entry.category.id, entry.lesson.id);
    } else {
      onSelectLesson(entry.lesson.id);
    }
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const renderPrevNextBar = (position: "top" | "bottom") => {
    if (!activeLesson) return null;

    return (
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          position === "top" ? "mt-5 mb-6" : "mt-8 pt-6"
        }`}
        style={
          position === "bottom"
            ? { borderTop: "1px solid var(--line)" }
            : undefined
        }
      >
        {prevEntry ? (
          <button
            type="button"
            onClick={() => goToEntry(prevEntry)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-bold cursor-pointer transition-all hover:opacity-92"
            style={{
              backgroundColor: "#10B981",
              color: "#FFFFFF",
              border: "none",
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              Previous
              {prevEntry.category.id !== activeCategory.id
                ? ` (${prevEntry.category.shortTitle})`
                : ""}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelectLesson(null)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-bold cursor-pointer transition-colors"
            style={{
              backgroundColor: "var(--input)",
              color: "var(--text)",
              border: "1px solid var(--line)",
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Module Home</span>
          </button>
        )}

        {nextEntry ? (
          <button
            type="button"
            onClick={() => goToEntry(nextEntry)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-bold cursor-pointer transition-all hover:opacity-92"
            style={{
              backgroundColor: "#10B981",
              color: "#FFFFFF",
              border: "none",
            }}
          >
            <span>
              Next
              {nextEntry.category.id !== activeCategory.id
                ? `: ${nextEntry.category.shortTitle}`
                : ""}
            </span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToClasses}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-bold cursor-pointer transition-colors"
            style={{
              background: "linear-gradient(90deg, var(--p1), var(--p2))",
              color: "#FFFFFF",
              border: "none",
            }}
          >
            <span>Back to All Classes</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="w-full space-y-5">
      {/* TOP COURSE & MODULE PROGRESS TRACKER BAR */}
      <nav
        aria-label="Course progress and workspace controls"
        className="glass-card flex flex-col gap-3 p-3 sm:p-3.5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 lg:flex-nowrap">
          <button
            type="button"
            onClick={onBackToClasses}
            className="btn-secondary h-9 shrink-0 px-3.5 text-[12.5px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Classes</span>
          </button>

          <span
            className="hidden h-5 w-px shrink-0 sm:inline-block"
            style={{ backgroundColor: "var(--line)" }}
            aria-hidden="true"
          />

          {/* Active Module Indicator */}
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: `${activeCategory.accentColor}1E`,
                border: `1px solid ${activeCategory.accentColor}45`,
                color: activeCategory.accentColor,
              }}
            >
              <ActiveCatIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="truncate text-[12.5px] font-bold"
                  style={{ color: "var(--text)" }}
                >
                  Module {activeCategory.moduleNumber}: {activeCategory.shortTitle}
                </span>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor:
                      isSignedIn && modulePercent === 100
                        ? "rgba(16, 185, 129, 0.16)"
                        : `${activeCategory.accentColor}18`,
                    color:
                      isSignedIn && modulePercent === 100
                        ? "#10B981"
                        : activeCategory.accentColor,
                  }}
                >
                  {isSignedIn
                    ? `${doneInModule}/${activeCategory.lessons.length} done`
                    : "Preview"}
                </span>
              </div>
            </div>
          </div>

          <span
            className="hidden h-5 w-px shrink-0 xl:inline-block"
            style={{ backgroundColor: "var(--line)" }}
            aria-hidden="true"
          />

          {/* Overall Crash Course Progress Tracker */}
          <div
            className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-1.5 min-w-[210px] sm:flex-initial"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="min-w-0 flex-1 sm:w-[136px] sm:flex-none">
              <div className="mb-1 flex items-center justify-between gap-2 text-[10.5px] font-semibold">
                <span style={{ color: "var(--muted)" }}>Course Progress</span>
                <span
                  style={{
                    color:
                      isSignedIn && overallPercent === 100
                        ? "#10B981"
                        : "var(--label)",
                  }}
                >
                  {isSignedIn ? `${overallPercent}%` : "Locked"}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--card)" }}
                role="progressbar"
                aria-valuenow={isSignedIn ? overallPercent : 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall crash course completion"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${isSignedIn ? overallPercent : 0}%`,
                    background:
                      overallPercent === 100
                        ? "#10B981"
                        : "linear-gradient(90deg, var(--p1), var(--p2))",
                  }}
                />
              </div>
            </div>

            <div className="hidden shrink-0 text-[11px] font-medium sm:block" style={{ color: "var(--muted)" }}>
              {isSignedIn ? (
                <span>
                  <strong style={{ color: "var(--text)" }}>
                    {totalCompletedLessons}/{totalLessonsCount}
                  </strong>{" "}
                  lessons · {completedModulesCount}/{categories.length} modules
                  {isSavingProgress ? " · Syncing..." : ""}
                </span>
              ) : (
                <span>
                  {categories.length} modules · {totalLessonsCount} lessons
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end shrink-0">
          {/* Mobile-only sidebar toggle wrapped so lg:hidden is never overridden by .btn-secondary */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="btn-secondary h-9 px-3 text-[12.5px]"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{mobileMenuOpen ? "Hide Modules" : "Choose Module"}</span>
            </button>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onOpenStudyRecord}
              className="btn-secondary h-9 px-3.5 text-[12.5px]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Study Record</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRequestAuth("signin")}
              className="btn-primary h-9 px-3.5 text-[12.5px]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In to Unlock</span>
            </button>
          )}
        </div>
      </nav>

      {/* TWO-COLUMN MODULE LEARNING SHELL: MODULE CHOOSER SIDEBAR + TRACKED CONTENT */}
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        {/* LEFT STICKY MODULE CHOOSER & PROGRESS SIDEBAR */}
        <aside
          aria-label="Crash course module selector and lesson tracker"
          className={`glass-card overflow-hidden lg:sticky lg:top-[72px] lg:max-h-[calc(100dvh-92px)] lg:overflow-y-auto ${
            mobileMenuOpen ? "block" : "hidden lg:block"
          }`}
        >
          {/* Sidebar Header */}
          <div
            className="p-4"
            style={{
              borderBottom: "1px solid var(--line)",
              background:
                "linear-gradient(145deg, rgba(16, 185, 129, 0.08), rgba(14, 165, 233, 0.06))",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p
                  className="m-0 flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.18em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  All {categories.length} Modules
                </p>
                <h2
                  className="font-editorial mt-0.5 mb-0 text-[15.5px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Choose a Module
                </h2>
              </div>

              <span
                className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor:
                    isSignedIn && overallPercent === 100
                      ? "rgba(16, 185, 129, 0.16)"
                      : "var(--input)",
                  color:
                    isSignedIn && overallPercent === 100
                      ? "#10B981"
                      : isSignedIn
                        ? "var(--label)"
                        : "var(--status)",
                  border: "1px solid var(--line)",
                }}
              >
                {isSignedIn ? `${overallPercent}%` : "Read-Only"}
              </span>
            </div>

            <div className="mt-2.5">
              <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
                <span style={{ color: "var(--muted)" }}>
                  {isSignedIn
                    ? `${completedModulesCount}/${categories.length} modules mastered`
                    : "Sign in to track progress"}
                </span>
                <span style={{ color: "var(--muted)" }}>
                  {isSignedIn
                    ? `${totalCompletedLessons}/${totalLessonsCount} lessons`
                    : `${totalLessonsCount} lessons`}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--input)" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${isSignedIn ? overallPercent : 0}%`,
                    background:
                      overallPercent === 100
                        ? "#10B981"
                        : "linear-gradient(90deg, var(--p1), var(--p2))",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Interactive 5-Module Chooser with Expandable Lessons & Tracking */}
          <div className="space-y-2 p-2.5">
            {categories.map((cat) => {
              const CatIcon = CATEGORY_ICONS[cat.id];
              const isCurrentModule = cat.id === activeCategory.id;
              const isExpanded = expandedModuleIds.includes(cat.id);
              const catDone = isSignedIn
                ? cat.lessons.filter(
                    (l) => progress?.lessons[l.id]?.status === "completed",
                  ).length
                : 0;
              const catInProg = isSignedIn
                ? cat.lessons.filter(
                    (l) => progress?.lessons[l.id]?.status === "in_progress",
                  ).length
                : 0;
              const catPercent = Math.round(
                (catDone / cat.lessons.length) * 100,
              );
              const isMastered = isSignedIn && catDone === cat.lessons.length;

              return (
                <div
                  key={cat.id}
                  className="overflow-hidden rounded-2xl transition-colors"
                  style={{
                    backgroundColor: isCurrentModule
                      ? "rgba(16, 185, 129, 0.06)"
                      : "var(--input)",
                    border: `1px solid ${
                      isCurrentModule
                        ? "rgba(16, 185, 129, 0.38)"
                        : isMastered
                          ? "rgba(16, 185, 129, 0.24)"
                          : "var(--line)"
                    }`,
                  }}
                >
                  {/* Module Selector Header Row */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => {
                      if (isCurrentModule) {
                        toggleModuleExpanded(cat.id);
                      } else {
                        const preferredLesson =
                          cat.lessons.find(
                            (l) =>
                              progress?.lessons[l.id]?.status !== "completed",
                          ) ?? cat.lessons[0];
                        onSelectModule(cat.id, preferredLesson?.id ?? null);
                        setMobileMenuOpen(false);
                      }
                    }}
                    className="flex w-full items-center gap-2.5 p-3 text-left cursor-pointer transition-colors hover:bg-[rgba(56,189,248,0.06)]"
                    style={{
                      backgroundColor: "transparent",
                      border: "none",
                    }}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: isMastered
                          ? "rgba(16, 185, 129, 0.18)"
                          : `${cat.accentColor}1C`,
                        border: `1px solid ${
                          isMastered
                            ? "rgba(16, 185, 129, 0.45)"
                            : `${cat.accentColor}45`
                        }`,
                        color: isMastered ? "#10B981" : cat.accentColor,
                      }}
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <CatIcon className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="truncate text-[13px] font-bold"
                          style={{
                            color: isCurrentModule ? "#10B981" : "var(--text)",
                          }}
                        >
                          {cat.moduleNumber}. {cat.shortTitle}
                        </span>
                        <span
                          className="shrink-0 text-[11px] font-semibold"
                          style={{
                            color: isMastered
                              ? "#10B981"
                              : catInProg > 0
                                ? "var(--label)"
                                : "var(--muted)",
                          }}
                        >
                          {isSignedIn
                            ? `${catDone}/${cat.lessons.length}`
                            : `${cat.lessons.length}L`}
                        </span>
                      </div>

                      {/* Slim Per-Module Progress Bar */}
                      <div className="mt-1.5 flex items-center gap-2">
                        <div
                          className="h-1 flex-1 overflow-hidden rounded-full"
                          style={{ backgroundColor: "var(--card)" }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${isSignedIn ? catPercent : 0}%`,
                              backgroundColor: isMastered
                                ? "#10B981"
                                : cat.accentColor,
                            }}
                          />
                        </div>
                        <span
                          className="shrink-0 text-[10px] font-semibold"
                          style={{ color: "var(--muted)" }}
                        >
                          {isSignedIn ? `${catPercent}%` : cat.badge}
                        </span>
                      </div>
                    </div>

                    {isExpanded ? (
                      <ChevronDown
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: isCurrentModule ? "#10B981" : "var(--muted)",
                        }}
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronRight
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--muted)" }}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {/* Expanded Module Overview & Tracked Lessons */}
                  {isExpanded ? (
                    <div
                      className="space-y-1 px-2 pt-1.5 pb-2"
                      style={{ borderTop: "1px solid var(--line)" }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (isCurrentModule) {
                            onSelectLesson(null);
                          } else {
                            onSelectModule(cat.id, null);
                          }
                          setMobileMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-semibold cursor-pointer transition-colors hover:bg-[var(--card)]"
                        style={{
                          backgroundColor:
                            isCurrentModule && activeLessonId === null
                              ? "rgba(16, 185, 129, 0.14)"
                              : "transparent",
                          color:
                            isCurrentModule && activeLessonId === null
                              ? "#10B981"
                              : "var(--text)",
                          borderLeft:
                            isCurrentModule && activeLessonId === null
                              ? "3px solid #10B981"
                              : "3px solid transparent",
                          borderTop: "none",
                          borderRight: "none",
                          borderBottom: "none",
                        }}
                      >
                        <LayoutList
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Module Overview</span>
                      </button>

                      {cat.lessons.map((lesson, idx) => {
                        const isSelected =
                          isCurrentModule && activeLessonId === lesson.id;
                        const rec = isSignedIn
                          ? progress?.lessons[lesson.id]
                          : undefined;
                        const isDone = rec?.status === "completed";
                        const isInProg = rec?.status === "in_progress";

                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              if (isCurrentModule) {
                                onSelectLesson(lesson.id);
                              } else {
                                onSelectModule(cat.id, lesson.id);
                              }
                              setMobileMenuOpen(false);
                            }}
                            className="flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left cursor-pointer transition-colors hover:bg-[var(--card)]"
                            style={{
                              backgroundColor: isSelected
                                ? "rgba(16, 185, 129, 0.14)"
                                : "transparent",
                              borderLeft: isSelected
                                ? "3px solid #10B981"
                                : "3px solid transparent",
                              borderTop: "none",
                              borderRight: "none",
                              borderBottom: "none",
                            }}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isSignedIn ? (
                                isDone ? (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    style={{ color: "#10B981" }}
                                    aria-hidden="true"
                                  />
                                ) : isInProg ? (
                                  <Clock
                                    className="h-3.5 w-3.5"
                                    style={{ color: "var(--label)" }}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <span
                                    className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-[9.5px] font-bold"
                                    style={{
                                      backgroundColor: "var(--card)",
                                      color: "var(--muted)",
                                      border: "1px solid var(--line)",
                                    }}
                                  >
                                    {idx + 1}
                                  </span>
                                )
                              ) : (
                                <Lock
                                  className="h-3.5 w-3.5"
                                  style={{ color: "var(--status)" }}
                                  aria-hidden="true"
                                />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <span
                                className="block text-[12.5px] font-semibold leading-[1.35]"
                                style={{
                                  color: isSelected
                                    ? "#10B981"
                                    : "var(--text)",
                                }}
                              >
                                {lesson.title}
                              </span>
                              <span
                                className="mt-0.5 flex items-center gap-1.5 text-[10.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                <span>
                                  {lesson.code} · {lesson.durationMinutes}m
                                </span>
                                {isSignedIn && isDone ? (
                                  <span
                                    className="font-semibold"
                                    style={{ color: "#10B981" }}
                                  >
                                    · Done
                                  </span>
                                ) : isSignedIn && isInProg ? (
                                  <span
                                    className="font-semibold"
                                    style={{ color: "var(--label)" }}
                                  >
                                    · Studying
                                  </span>
                                ) : null}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Sidebar Tracking Footer */}
          <div
            className="flex items-center justify-between gap-2 px-4 py-3 text-[11.5px]"
            style={{
              borderTop: "1px solid var(--line)",
              color: "var(--muted)",
            }}
          >
            {isSignedIn ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--label)" }} aria-hidden="true" />
                  {remainingCourseMinutes > 0
                    ? `~${remainingCourseMinutes}m left`
                    : "Course complete!"}
                </span>
                <button
                  type="button"
                  onClick={onOpenStudyRecord}
                  className="border-0 bg-transparent p-0 text-[11.5px] font-semibold cursor-pointer hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  Full Record →
                </button>
              </>
            ) : (
              <span>Sign in to track lessons &amp; earn milestones.</span>
            )}
          </div>
        </aside>

        {/* MAIN W3SCHOOLS-STYLE EDUCATIONAL CONTENT AREA */}
        <article className="glass-card min-w-0 p-5 sm:p-7 lg:p-9">
          {activeLesson ? (
            <>
              {/* Breadcrumb & Access Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  <button
                    type="button"
                    onClick={onBackToClasses}
                    className="border-0 bg-transparent p-0 text-[12px] font-medium cursor-pointer hover:underline"
                    style={{ color: "var(--label)" }}
                  >
                    Classes
                  </button>
                  <span>/</span>
                  <button
                    type="button"
                    onClick={() => onSelectLesson(null)}
                    className="border-0 bg-transparent p-0 text-[12px] font-medium cursor-pointer hover:underline"
                    style={{ color: "var(--label)" }}
                  >
                    Module {activeCategory.moduleNumber}: {activeCategory.shortTitle}
                  </button>
                  <span>/</span>
                  <span style={{ color: "var(--text)" }}>{activeLesson.code}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--input)",
                      border: "1px solid var(--line)",
                      color: "var(--muted)",
                    }}
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {activeLesson.durationMinutes} min · {activeLesson.level}
                  </span>

                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: isSignedIn
                        ? isCompleted
                          ? "rgba(16, 185, 129, 0.16)"
                          : "rgba(56, 189, 248, 0.14)"
                        : "rgba(251, 191, 36, 0.15)",
                      color: isSignedIn
                        ? isCompleted
                          ? "#10B981"
                          : "var(--label)"
                        : "var(--status)",
                    }}
                  >
                    {isSignedIn ? (
                      isCompleted ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Completed
                        </>
                      ) : isInProgress ? (
                        <>
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          In Progress
                        </>
                      ) : (
                        <>
                          <LockOpen className="h-3 w-3" aria-hidden="true" />
                          Unlocked Lesson
                        </>
                      )
                    ) : (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Read-Only Intro
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Tutorial Page Title */}
              <h1
                className="font-editorial mt-3 mb-0 text-[25px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[31px]"
                style={{ color: "var(--text)" }}
              >
                {activeLesson.title}
              </h1>

              {/* TOP W3SCHOOLS PREVIOUS / NEXT NAVIGATION */}
              {renderPrevNextBar("top")}

              {/* W3SCHOOLS-STYLE INTRO / LEARNING OBJECTIVE PANEL */}
              <div
                className="rounded-2xl p-4 sm:p-5"
                style={{
                  backgroundColor: "rgba(16, 185, 129, 0.09)",
                  borderLeft: "5px solid #10B981",
                  borderTop: "1px solid rgba(16, 185, 129, 0.24)",
                  borderRight: "1px solid rgba(16, 185, 129, 0.24)",
                  borderBottom: "1px solid rgba(16, 185, 129, 0.24)",
                }}
              >
                <p
                  className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                  style={{ color: "#10B981" }}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  What You Will Learn
                </p>
                <p
                  className="mt-1.5 mb-0 text-[14.5px] font-medium leading-[1.65]"
                  style={{ color: "var(--text)" }}
                >
                  {activeLesson.objective}
                </p>
              </div>

              {/* FULL TUTORIAL BODY OR READ-ONLY LOCK GATE */}
              {fullLesson ? (
                <div className="mt-7 space-y-7">
                  {/* Structured Reading Sections with W3Schools Dividers */}
                  {fullLesson.sections.map((section, idx) => (
                    <section
                      key={section.heading}
                      className={idx > 0 ? "pt-6" : ""}
                      style={
                        idx > 0
                          ? { borderTop: "1px solid var(--line)" }
                          : undefined
                      }
                    >
                      <h2
                        className="font-editorial m-0 mb-2.5 text-[20px] font-semibold tracking-[-0.02em]"
                        style={{ color: "var(--text)" }}
                      >
                        {section.heading}
                      </h2>
                      <p
                        className="m-0 text-[15px] leading-[1.75]"
                        style={{ color: "var(--muted)" }}
                      >
                        {section.body}
                      </p>

                      {section.bullets && section.bullets.length > 0 ? (
                        <ul className="mt-3.5 mb-0 space-y-2.5 pl-0 list-none">
                          {section.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-[14.5px] leading-[1.65]"
                              style={{ color: "var(--text)" }}
                            >
                              <ChevronRight
                                className="mt-1 h-4 w-4 shrink-0"
                                style={{ color: "var(--label)" }}
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </section>
                  ))}

                  {/* W3SCHOOLS-STYLE WORKED EXAMPLE FRAME */}
                  <div
                    className="rounded-2xl p-4 sm:p-5"
                    style={{
                      backgroundColor: "var(--input)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <p
                      className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      Example · {fullLesson.practicalExample.label}
                    </p>
                    <h3
                      className="font-editorial mt-1.5 mb-3 text-[17px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {fullLesson.practicalExample.title}
                    </h3>
                    <div
                      className="rounded-xl p-4 text-[14.5px] leading-[1.7]"
                      style={{
                        backgroundColor: "var(--card)",
                        borderLeft: "4px solid var(--p1)",
                        borderTop: "1px solid var(--line)",
                        borderRight: "1px solid var(--line)",
                        borderBottom: "1px solid var(--line)",
                        color: "var(--text)",
                      }}
                    >
                      {fullLesson.practicalExample.content}
                    </div>
                  </div>

                  {/* W3SCHOOLS-INSPIRED INTERACTIVE "TRY IT YOURSELF" TRADING LAB */}
                  <InteractiveTradingLab categoryId={activeCategory.id} />

                  {/* W3SCHOOLS-STYLE NOTE / KEY TAKEAWAYS PANEL */}
                  <div
                    className="rounded-2xl p-4 sm:p-5"
                    style={{
                      backgroundColor: "rgba(251, 191, 36, 0.08)",
                      borderLeft: "5px solid var(--status)",
                      borderTop: "1px solid rgba(251, 191, 36, 0.25)",
                      borderRight: "1px solid rgba(251, 191, 36, 0.25)",
                      borderBottom: "1px solid rgba(251, 191, 36, 0.25)",
                    }}
                  >
                    <p
                      className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                      style={{ color: "var(--status)" }}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Note · Key Takeaways for Your Study Record
                    </p>
                    <ul className="mt-3 mb-0 space-y-2 pl-0 list-none">
                      {fullLesson.keyTakeaways.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[14px] leading-[1.6]"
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

                  {/* W3SCHOOLS-STYLE "TEST YOURSELF WITH EXERCISES" CARD */}
                  <div
                    className="rounded-2xl p-5 sm:p-6"
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(15, 26, 50, 0.14), rgba(14, 165, 233, 0.08))",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <p
                      className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Test Yourself With Exercises
                    </p>
                    <h3
                      className="font-editorial mt-1.5 mb-2 text-[17.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Quick Knowledge Check
                    </h3>
                    <p
                      className="m-0 text-[14.5px] font-medium leading-[1.6]"
                      style={{ color: "var(--text)" }}
                    >
                      {fullLesson.selfCheckQuestion.prompt}
                    </p>

                    {isAnswerRevealed ? (
                      <div className="mt-4 space-y-3">
                        <div
                          className="rounded-xl p-4 text-[14px] leading-[1.6]"
                          style={{
                            backgroundColor: "rgba(16, 185, 129, 0.11)",
                            borderLeft: "4px solid #10B981",
                            color: "var(--text)",
                          }}
                        >
                          <strong style={{ color: "#10B981" }}>Answer: </strong>
                          {fullLesson.selfCheckQuestion.answer}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="text-[12px] font-medium"
                            style={{ color: "var(--muted)" }}
                          >
                            How did you do?
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelfRatings((prev) => ({
                                ...prev,
                                [fullLesson.id]: "got-it",
                              }))
                            }
                            className="rounded-lg px-3 py-1 text-[12px] font-semibold cursor-pointer"
                            style={{
                              backgroundColor:
                                currentSelfRating === "got-it"
                                  ? "#10B981"
                                  : "var(--card)",
                              color:
                                currentSelfRating === "got-it"
                                  ? "#FFFFFF"
                                  : "var(--text)",
                              border: `1px solid ${
                                currentSelfRating === "got-it"
                                  ? "transparent"
                                  : "var(--line)"
                              }`,
                            }}
                          >
                            Got It ✓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSelfRatings((prev) => ({
                                ...prev,
                                [fullLesson.id]: "review",
                              }))
                            }
                            className="rounded-lg px-3 py-1 text-[12px] font-semibold cursor-pointer"
                            style={{
                              backgroundColor:
                                currentSelfRating === "review"
                                  ? "var(--status)"
                                  : "var(--card)",
                              color:
                                currentSelfRating === "review"
                                  ? "#041522"
                                  : "var(--text)",
                              border: `1px solid ${
                                currentSelfRating === "review"
                                  ? "transparent"
                                  : "var(--line)"
                              }`,
                            }}
                          >
                            Will Review Again
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedLessons((prev) => ({
                            ...prev,
                            [fullLesson.id]: true,
                          }))
                        }
                        className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-[13px] font-bold cursor-pointer transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: "#10B981",
                          color: "#FFFFFF",
                          border: "none",
                        }}
                      >
                        <span>Check Answer »</span>
                      </button>
                    )}
                  </div>

                  {/* LESSON COMPLETION ACTION STRIP */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                    style={{
                      backgroundColor: isCompleted
                        ? "rgba(16, 185, 129, 0.10)"
                        : "var(--input)",
                      border: `1px solid ${
                        isCompleted ? "rgba(16, 185, 129, 0.35)" : "var(--line)"
                      }`,
                    }}
                  >
                    <div>
                      <p
                        className="m-0 text-[13.5px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {isCompleted
                          ? "Lesson logged in your Study Record"
                          : "Finished studying this tutorial?"}
                      </p>
                      <p
                        className="mt-0.5 mb-0 text-[12px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {isCompleted
                          ? "You can revisit anytime or mark it back in progress."
                          : "Mark it complete to update your module progress and advance automatically."}
                      </p>
                    </div>

                    {isCompleted ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold"
                          style={{
                            backgroundColor: "rgba(16, 185, 129, 0.16)",
                            color: "#10B981",
                          }}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Completed
                        </span>
                        <button
                          type="button"
                          disabled={isSavingProgress}
                          onClick={() => onReopenLesson(activeLesson.id)}
                          className="btn-secondary h-9 px-3 text-[12.5px]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark In Progress</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isSavingProgress}
                        onClick={() => onCompleteLesson(activeLesson.id)}
                        className="btn-primary h-10 px-5 text-[13px]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isSavingProgress
                            ? "Saving..."
                            : nextEntry
                              ? "Mark Complete & Continue"
                              : "Complete Final Lesson"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* SIGNED-OUT STRICT READ-ONLY PREVIEW */
                <div className="mt-7 space-y-6">
                  <section>
                    <h2
                      className="font-editorial m-0 mb-2 text-[18px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Topic Brief Intro (Read-Only Preview)
                    </h2>
                    <p
                      className="m-0 text-[15px] leading-[1.72]"
                      style={{ color: "var(--muted)" }}
                    >
                      {activeLesson.briefIntro}
                    </p>
                  </section>

                  <div
                    className="rounded-2xl p-6 text-center sm:p-8"
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(251,191,36,0.08), rgba(14,165,233,0.08))",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <div
                      className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: "rgba(251, 191, 36, 0.14)",
                        border: "1px solid rgba(251, 191, 36, 0.35)",
                        color: "var(--status)",
                      }}
                    >
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3
                      className="font-editorial mt-3 mb-1.5 text-[18px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Sign In to Unlock the Full Tutorial &amp; Interactive Sandbox
                    </h3>
                    <p
                      className="mx-auto mt-0 mb-5 max-w-[520px] text-[13.5px] leading-[1.65]"
                      style={{ color: "var(--muted)" }}
                    >
                      Create a free student account or sign in to unlock all
                      structured tutorial sections, worked calculations,
                      interactive &ldquo;Try It Yourself&rdquo; labs, knowledge
                      exercises, and permanent progress tracking.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onRequestAuth("signup")}
                        className="btn-primary h-10 px-5 text-[13.5px]"
                      >
                        Create Free Account &amp; Unlock
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestAuth("signin")}
                        className="btn-secondary h-10 px-5 text-[13.5px]"
                      >
                        Sign In to Unlock
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* BOTTOM W3SCHOOLS PREVIOUS / NEXT NAVIGATION */}
              {renderPrevNextBar("bottom")}
            </>
          ) : (
            /* MODULE OVERVIEW VIEW (W3Schools Module Home Page) */
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.12em] uppercase"
                  style={{
                    backgroundColor: `${activeCategory.accentColor}1C`,
                    color: activeCategory.accentColor,
                  }}
                >
                  Module {activeCategory.moduleNumber} · {activeCategory.badge}
                </span>
                <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>
                  {activeCategory.lessons.length} lessons · ~
                  {activeCategory.estimatedMinutes} mins total
                </span>
              </div>

              <h1
                className="font-editorial mt-3 mb-2 text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px]"
                style={{ color: "var(--text)" }}
              >
                {activeCategory.title}
              </h1>
              <p
                className="m-0 max-w-[760px] text-[15px] leading-[1.68]"
                style={{ color: "var(--muted)" }}
              >
                {activeCategory.briefSummary}
              </p>

              {/* Module Tracking & Start Learning CTA Banner */}
              <div
                className="mt-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  backgroundColor: "rgba(16, 185, 129, 0.09)",
                  borderLeft: "5px solid #10B981",
                  borderTop: "1px solid rgba(16, 185, 129, 0.24)",
                  borderRight: "1px solid rgba(16, 185, 129, 0.24)",
                  borderBottom: "1px solid rgba(16, 185, 129, 0.24)",
                }}
              >
                <div className="min-w-0 flex-1">
                  <p
                    className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase"
                    style={{ color: "#10B981" }}
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Module Milestone: {activeCategory.milestoneTitle}
                  </p>
                  <p
                    className="mt-1 mb-0 text-[13.5px]"
                    style={{ color: "var(--text)" }}
                  >
                    Work through the lessons in sequence with worked examples,
                    interactive sandboxes, and quick exercises.
                  </p>

                  {isSignedIn ? (
                    <div className="mt-3 max-w-[380px]">
                      <div className="mb-1 flex items-center justify-between text-[11.5px] font-semibold">
                        <span style={{ color: "var(--muted)" }}>
                          Module Progress: {doneInModule}/{activeCategory.lessons.length} lessons completed
                        </span>
                        <span
                          style={{
                            color:
                              modulePercent === 100
                                ? "#10B981"
                                : activeCategory.accentColor,
                          }}
                        >
                          {modulePercent}%
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: "var(--input)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${modulePercent}%`,
                            backgroundColor:
                              modulePercent === 100
                                ? "#10B981"
                                : activeCategory.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const target =
                      activeCategory.lessons.find(
                        (l) => progress?.lessons[l.id]?.status !== "completed",
                      ) ?? activeCategory.lessons[0];
                    if (target) onSelectLesson(target.id);
                  }}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-bold cursor-pointer transition-opacity hover:opacity-92"
                  style={{
                    backgroundColor: "#10B981",
                    color: "#FFFFFF",
                    border: "none",
                  }}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {doneInModule === activeCategory.lessons.length && isSignedIn
                      ? "Review Module »"
                      : doneInModule > 0
                        ? "Continue Module »"
                        : "Start Learning Module »"}
                  </span>
                </button>
              </div>

              {/* Structured Lesson Directory Inside Module */}
              <div className="mt-7">
                <h2
                  className="font-editorial m-0 mb-3.5 text-[18px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Lessons in This Module
                </h2>
                <div className="space-y-3">
                  {activeCategory.lessons.map((lesson, idx) => {
                    const rec = isSignedIn
                      ? progress?.lessons[lesson.id]
                      : undefined;
                    const isDone = rec?.status === "completed";
                    const isInProg = rec?.status === "in_progress";

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className="group flex w-full flex-col gap-3 rounded-2xl p-4 text-left transition-all cursor-pointer hover:border-[var(--label)] sm:flex-row sm:items-center sm:justify-between"
                        style={{
                          backgroundColor: "var(--input)",
                          border: `1px solid ${
                            isDone
                              ? "rgba(16, 185, 129, 0.40)"
                              : "var(--line)"
                          }`,
                        }}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold"
                            style={{
                              backgroundColor: isDone
                                ? "rgba(16, 185, 129, 0.16)"
                                : "var(--card)",
                              color: isDone ? "#10B981" : "var(--label)",
                              border: "1px solid var(--line)",
                            }}
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              `0${idx + 1}`
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="text-[11px] font-bold uppercase tracking-[0.08em]"
                                style={{ color: "var(--label)" }}
                              >
                                {lesson.code} · {lesson.level}
                              </span>
                              <span
                                className="text-[11.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                · {lesson.durationMinutes} min
                              </span>
                            </div>
                            <h3
                              className="font-editorial mt-1 mb-1 text-[16px] font-semibold"
                              style={{ color: "var(--text)" }}
                            >
                              {lesson.title}
                            </h3>
                            <p
                              className="m-0 text-[13px] leading-[1.55]"
                              style={{ color: "var(--muted)" }}
                            >
                              {lesson.briefIntro}
                            </p>
                          </div>
                        </div>

                        <span
                          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold transition-transform group-hover:translate-x-0.5"
                          style={{
                            color: isSignedIn
                              ? isDone
                                ? "#10B981"
                                : "var(--label)"
                              : "var(--status)",
                          }}
                        >
                          {isSignedIn
                            ? isDone
                              ? "Review"
                              : isInProg
                                ? "Continue"
                                : "Start Lesson"
                            : "Preview Intro"}
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
