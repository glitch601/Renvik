"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { dispatchNavigationStart } from "@/components/system-loader";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cookie,
  FileSpreadsheet,
  Layers,
  Lock,
  LockOpen,
  LogOut,
  Play,
  PlayCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Video,
  Wrench,
  X,
} from "lucide-react";
import {
  CRASH_COURSE_META,
  type AcademyWebinar,
  type CourseCategoryId,
  type FullCourseCategory,
  type FullCourseLesson,
  type PublicCourseCategory,
  type PublicCourseLesson,
} from "@/content/classes";
import type {
  ClassPrefsCookie,
  CourseProgressSnapshot,
} from "@/lib/class-cookies";
import {
  writeClientClassPrefsCookie,
  writeReturnToCookie,
} from "@/lib/client-cookies";
import { ForexRecognitionBand } from "@/components/classes/forex-recognition-band";
import { ModuleLearningView } from "@/components/classes/module-learning-view";
import { StudyRecordModal } from "@/components/classes/study-record-modal";

type AnyCategory = FullCourseCategory | PublicCourseCategory;
type AnyLesson = FullCourseLesson | PublicCourseLesson;

interface ClassesHubProps {
  brandName: string;
  isSignedIn: boolean;
  learnerName: string | null;
  categories: readonly AnyCategory[];
  webinars: readonly AcademyWebinar[];
  initialProgress: CourseProgressSnapshot | null;
  initialPrefs: ClassPrefsCookie;
  progressSource: "cookie" | "db" | "guest" | "empty";
  initialModuleId?: CourseCategoryId | null;
  initialLessonId?: string | null;
}

const CATEGORY_ICONS: Record<CourseCategoryId, typeof Compass> = {
  "basics-of-trading": Compass,
  "prop-firms": Building2,
  "funded-accounts": Briefcase,
  "trading-mechanics": SlidersHorizontal,
  "trading-tools": Wrench,
};

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "Not started yet";
  try {
    return new Intl.DateTimeFormat("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "Started";
  }
}

export function ClassesHub({
  brandName,
  isSignedIn,
  learnerName,
  categories,
  webinars,
  initialProgress,
  initialPrefs,
  progressSource,
  initialModuleId = null,
  initialLessonId = null,
}: ClassesHubProps) {
  const router = useRouter();

  // Instant cookie-hydrated UI preferences
  const [activeTab, setActiveTab] = useState<"all" | "course" | "webinars">(
    initialPrefs.activeTab,
  );
  const [activeCategory, setActiveCategory] = useState<string>(
    initialPrefs.activeCategory,
  );
  const [webinarFilter, setWebinarFilter] = useState<"all" | "live" | "replay">(
    initialPrefs.webinarFilter,
  );

  // Course progress & webinar RSVP state (optimistic + DB & cookie synced)
  const [progress, setProgress] = useState<CourseProgressSnapshot | null>(
    initialProgress,
  );
  const [openModuleId, setOpenModuleId] = useState<CourseCategoryId | null>(
    initialModuleId,
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    initialLessonId,
  );
  const [expandedWebinarId, setExpandedWebinarId] = useState<string | null>(
    null,
  );
  const [showLockModal, setShowLockModal] = useState(false);
  const [showLockMenu, setShowLockMenu] = useState(false);
  const [showStudyRecord, setShowStudyRecord] = useState(false);
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [savingWebinarId, setSavingWebinarId] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>("");

  // Flatten lesson list for prev/next navigation and fast lookup
  const flatLessons = useMemo(() => {
    const items: Array<{ lesson: AnyLesson; category: AnyCategory }> = [];
    for (const category of categories) {
      for (const lesson of category.lessons) {
        items.push({ lesson, category });
      }
    }
    return items;
  }, [categories]);

  const activeModuleCategory = useMemo(() => {
    if (!openModuleId) return null;
    return categories.find((c) => c.id === openModuleId) ?? null;
  }, [categories, openModuleId]);

  // Sync browser URL (?module=...&lesson=...) so Back/Forward and reload stay in-page on /classes
  const syncModuleUrl = useCallback(
    (moduleId: CourseCategoryId | null, lessonId: string | null) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (moduleId) {
        url.searchParams.set("module", moduleId);
        if (lessonId) {
          url.searchParams.set("lesson", lessonId);
        } else {
          url.searchParams.delete("lesson");
        }
      } else {
        url.searchParams.delete("module");
        url.searchParams.delete("lesson");
      }
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState({ moduleId, lessonId }, "", nextUrl);
      }
    },
    [],
  );

  const [prevRouteTarget, setPrevRouteTarget] = useState({
    moduleId: initialModuleId,
    lessonId: initialLessonId,
  });
  if (
    prevRouteTarget.moduleId !== initialModuleId ||
    prevRouteTarget.lessonId !== initialLessonId
  ) {
    setPrevRouteTarget({
      moduleId: initialModuleId,
      lessonId: initialLessonId,
    });
    setOpenModuleId(initialModuleId);
    setActiveLessonId(initialLessonId);
  }

  useEffect(() => {
    const syncHashSection = () => {
      const hash = window.location.hash;
      if (hash === "#webinars") {
        setOpenModuleId(null);
        setActiveLessonId(null);
        setActiveTab((prev) => (prev === "course" ? "all" : prev));
      } else if (hash === "#crash-course") {
        setOpenModuleId(null);
        setActiveLessonId(null);
        setActiveTab((prev) => (prev === "webinars" ? "all" : prev));
      }
    };
    window.addEventListener("hashchange", syncHashSection);
    return () => window.removeEventListener("hashchange", syncHashSection);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const rawModule = params.get("module");
      const rawLesson = params.get("lesson");
      const matchedCat = categories.find((c) => c.id === rawModule) ?? null;
      if (matchedCat) {
        setOpenModuleId(matchedCat.id);
        const validLesson = matchedCat.lessons.find((l) => l.id === rawLesson);
        setActiveLessonId(validLesson ? validLesson.id : null);
      } else {
        setOpenModuleId(null);
        setActiveLessonId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [categories]);

  const persistPrefsCookie = useCallback(
    (overrides?: Partial<ClassPrefsCookie>) => {
      writeClientClassPrefsCookie({
        activeTab: overrides?.activeTab ?? activeTab,
        activeCategory: overrides?.activeCategory ?? activeCategory,
        webinarFilter: overrides?.webinarFilter ?? webinarFilter,
        lastLessonId:
          overrides?.lastLessonId !== undefined
            ? overrides.lastLessonId
            : (progress?.lastLessonId ?? initialPrefs.lastLessonId),
      });
    },
    [
      activeTab,
      activeCategory,
      webinarFilter,
      progress?.lastLessonId,
      initialPrefs.lastLessonId,
    ],
  );

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(""), 3600);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  // Warm the signed httpOnly progress cache cookie in the background after a DB-backed SSR render
  useEffect(() => {
    if (!isSignedIn || progressSource !== "db") return;
    void fetch("/api/classes/progress", { method: "GET", cache: "no-store" }).catch(
      () => undefined,
    );
  }, [isSignedIn, progressSource]);

  // Derived progress stats
  const totalLessons = flatLessons.length;
  const completedLessonsCount = useMemo(() => {
    if (!progress) return 0;
    return flatLessons.filter(
      ({ lesson }) => progress.lessons[lesson.id]?.status === "completed",
    ).length;
  }, [flatLessons, progress]);

  const startedLessonsCount = useMemo(() => {
    if (!progress) return 0;
    return Object.keys(progress.lessons).length;
  }, [progress]);

  const completionPercent =
    totalLessons > 0
      ? Math.round((completedLessonsCount / totalLessons) * 100)
      : 0;

  const completedMinutes = useMemo(() => {
    if (!progress) return 0;
    return flatLessons.reduce((acc, { lesson }) => {
      return progress.lessons[lesson.id]?.status === "completed"
        ? acc + lesson.durationMinutes
        : acc;
    }, 0);
  }, [flatLessons, progress]);

  const remainingMinutes = Math.max(
    0,
    CRASH_COURSE_META.totalMinutes - completedMinutes,
  );

  const courseStarted = Boolean(
    progress?.startedAt || startedLessonsCount > 0,
  );

  const resumeLessonEntry = useMemo(() => {
    const preferredId = progress?.lastLessonId || initialPrefs.lastLessonId;
    if (preferredId) {
      const found = flatLessons.find((f) => f.lesson.id === preferredId);
      if (found) return found;
    }
    const firstIncomplete = flatLessons.find(
      ({ lesson }) => progress?.lessons[lesson.id]?.status !== "completed",
    );
    return firstIncomplete ?? flatLessons[0] ?? null;
  }, [flatLessons, progress, initialPrefs.lastLessonId]);

  const filteredWebinars = useMemo(() => {
    if (webinarFilter === "all") return webinars;
    return webinars.filter((w) => w.status === webinarFilter);
  }, [webinars, webinarFilter]);

  function handleSelectTab(nextTab: "all" | "course" | "webinars") {
    setActiveTab(nextTab);
    persistPrefsCookie({ activeTab: nextTab });
  }

  function handleSelectWebinarFilter(nextFilter: "all" | "live" | "replay") {
    setWebinarFilter(nextFilter);
    persistPrefsCookie({ webinarFilter: nextFilter });
  }

  function handleRedirectToAuth(mode: "signin" | "signup") {
    // Store return destination cookie so user comes straight back to /classes (or active module) unlocked!
    const returnPath = openModuleId
      ? `/classes?module=${encodeURIComponent(openModuleId)}${
          activeLessonId ? `&lesson=${encodeURIComponent(activeLessonId)}` : ""
        }`
      : "/classes";
    writeReturnToCookie(returnPath);
    dispatchNavigationStart();
    router.push(`/auth${mode === "signin" ? "#signin" : "#signup"}`);
  }

  async function handleLockAndSignOut() {
    setIsSigningOut(true);
    setShowLockMenu(false);
    await signOut({ callbackUrl: "/classes" });
  }

  async function syncProgressAction(
    action: "start_course" | "start_lesson" | "complete_lesson" | "reopen_lesson",
    lessonId?: string,
  ) {
    if (!isSignedIn) {
      setShowLockModal(true);
      return;
    }

    const nowIso = new Date().toISOString();
    const targetLessonId = lessonId ?? resumeLessonEntry?.lesson.id ?? "bas-101";

    // Optimistic state update for instant zero-lag feel
    setProgress((prev) => {
      const base: CourseProgressSnapshot = prev ?? {
        userId: "",
        courseSlug: CRASH_COURSE_META.slug,
        startedAt: nowIso,
        lastLessonId: targetLessonId,
        lastAccessedAt: nowIso,
        completedAt: null,
        lessons: {},
        webinarIds: [],
        cachedAt: Date.now(),
      };

      const nextLessons = { ...base.lessons };
      if (action === "start_course" || action === "start_lesson") {
        if (!nextLessons[targetLessonId]) {
          nextLessons[targetLessonId] = {
            lessonId: targetLessonId,
            status: "in_progress",
            startedAt: nowIso,
            completedAt: null,
          };
        }
      } else if (action === "complete_lesson") {
        nextLessons[targetLessonId] = {
          lessonId: targetLessonId,
          status: "completed",
          startedAt: nextLessons[targetLessonId]?.startedAt ?? nowIso,
          completedAt: nowIso,
        };
      } else if (action === "reopen_lesson") {
        nextLessons[targetLessonId] = {
          lessonId: targetLessonId,
          status: "in_progress",
          startedAt: nextLessons[targetLessonId]?.startedAt ?? nowIso,
          completedAt: null,
        };
      }

      const nextCompletedCount = Object.values(nextLessons).filter(
        (l) => l.status === "completed",
      ).length;

      return {
        ...base,
        startedAt: base.startedAt ?? nowIso,
        lastLessonId: targetLessonId,
        lastAccessedAt: nowIso,
        completedAt: nextCompletedCount >= totalLessons ? nowIso : null,
        lessons: nextLessons,
        cachedAt: Date.now(),
      };
    });

    persistPrefsCookie({ lastLessonId: targetLessonId });
    setIsSavingProgress(true);

    try {
      const res = await fetch("/api/classes/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, lessonId: targetLessonId }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        progress?: CourseProgressSnapshot;
        message?: string;
      } | null;

      if (res.ok && data?.ok && data.progress) {
        setProgress(data.progress);
      } else if (res.status === 401) {
        setShowLockModal(true);
      }
    } catch {
      // Optimistic state remains visible; non-blocking error toast
      setToastMessage("Saved locally — check connection to sync your record.");
    } finally {
      setIsSavingProgress(false);
    }
  }

  function handleOpenModule(
    categoryId: CourseCategoryId,
    explicitLessonId?: string | null,
  ) {
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return;

    let targetLessonId: string | null;
    if (explicitLessonId !== undefined) {
      targetLessonId = explicitLessonId;
    } else {
      const firstIncomplete = category.lessons.find(
        (l) => progress?.lessons[l.id]?.status !== "completed",
      );
      targetLessonId = (firstIncomplete ?? category.lessons[0])?.id ?? null;
    }

    setOpenModuleId(categoryId);
    setActiveLessonId(targetLessonId);
    setActiveCategory(categoryId);
    persistPrefsCookie({
      activeCategory: categoryId,
      lastLessonId: targetLessonId ?? progress?.lastLessonId ?? null,
    });
    syncModuleUrl(categoryId, targetLessonId);

    if (isSignedIn && targetLessonId) {
      void syncProgressAction("start_lesson", targetLessonId);
    }

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleSelectLessonInModule(lessonId: string | null) {
    setActiveLessonId(lessonId);
    if (openModuleId) {
      syncModuleUrl(openModuleId, lessonId);
    }
    if (isSignedIn && lessonId) {
      void syncProgressAction("start_lesson", lessonId);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleCloseModule() {
    setOpenModuleId(null);
    setActiveLessonId(null);
    syncModuleUrl(null, null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleOpenLesson(lessonId: string) {
    const match = flatLessons.find((item) => item.lesson.id === lessonId);
    if (match) {
      handleOpenModule(match.category.id, match.lesson.id);
    } else {
      setActiveLessonId(lessonId);
      if (isSignedIn) {
        void syncProgressAction("start_lesson", lessonId);
      }
    }
  }

  function handleStartOrResumeCourse() {
    if (!isSignedIn) {
      setShowLockModal(true);
      return;
    }
    const targetEntry = resumeLessonEntry ?? flatLessons[0] ?? null;
    const targetId = targetEntry?.lesson.id ?? "bas-101";
    const targetCategoryId = targetEntry?.category.id ?? "basics-of-trading";

    setOpenModuleId(targetCategoryId);
    setActiveLessonId(targetId);
    setActiveCategory(targetCategoryId);
    persistPrefsCookie({
      activeCategory: targetCategoryId,
      lastLessonId: targetId,
    });
    syncModuleUrl(targetCategoryId, targetId);

    void syncProgressAction(
      courseStarted ? "start_lesson" : "start_course",
      targetId,
    );
    if (!courseStarted) {
      setToastMessage(
        "Crash Course started! Your progress and milestones are now being tracked.",
      );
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

    if (nextItem) {
      setToastMessage("Lesson completed! Advancing to the next tutorial lesson.");
      setOpenModuleId(nextItem.category.id);
      setActiveLessonId(nextItem.lesson.id);
      setActiveCategory(nextItem.category.id);
      syncModuleUrl(nextItem.category.id, nextItem.lesson.id);
      void syncProgressAction("start_lesson", nextItem.lesson.id);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      setToastMessage(
        "Congratulations! You completed the full Basic Trading Crash Course.",
      );
    }
  }

  async function handleToggleWebinarSeat(webinarId: string) {
    if (!isSignedIn) {
      setShowLockModal(true);
      return;
    }

    const currentlyReserved = Boolean(
      progress?.webinarIds.includes(webinarId),
    );
    const nextAction = currentlyReserved ? "cancel" : "reserve";

    // Optimistic update
    setProgress((prev) => {
      const base: CourseProgressSnapshot = prev ?? {
        userId: "",
        courseSlug: CRASH_COURSE_META.slug,
        startedAt: null,
        lastLessonId: null,
        lastAccessedAt: null,
        completedAt: null,
        lessons: {},
        webinarIds: [],
        cachedAt: Date.now(),
      };
      const set = new Set(base.webinarIds);
      if (nextAction === "reserve") set.add(webinarId);
      else set.delete(webinarId);
      return { ...base, webinarIds: Array.from(set), cachedAt: Date.now() };
    });

    setSavingWebinarId(webinarId);
    try {
      const res = await fetch("/api/classes/webinars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webinarId, action: nextAction }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        progress?: CourseProgressSnapshot;
      } | null;

      if (res.ok && data?.ok && data.progress) {
        setProgress(data.progress);
        setToastMessage(
          nextAction === "reserve"
            ? "Webinar seat reserved and added to your study record."
            : "Webinar reservation removed from your schedule.",
        );
        if (nextAction === "reserve") {
          setExpandedWebinarId(webinarId);
        }
      } else if (res.status === 401) {
        setShowLockModal(true);
      }
    } catch {
      setToastMessage("Could not sync webinar reservation. Please retry.");
    } finally {
      setSavingWebinarId(null);
    }
  }

  return (
    <main className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
      {/* Live status toast */}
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

      {/* IN-PAGE W3SCHOOLS-STYLE MODULE LEARNING VIEW OR CLASSES HUB OVERVIEW */}
      {activeModuleCategory ? (
        <ModuleLearningView
          categories={categories}
          activeCategory={activeModuleCategory}
          activeLessonId={activeLessonId}
          isSignedIn={isSignedIn}
          progress={progress}
          isSavingProgress={isSavingProgress}
          onBackToClasses={handleCloseModule}
          onSelectModule={handleOpenModule}
          onSelectLesson={handleSelectLessonInModule}
          onCompleteLesson={handleCompleteLesson}
          onReopenLesson={(id) => void syncProgressAction("reopen_lesson", id)}
          onOpenStudyRecord={() => setShowStudyRecord(true)}
          onRequestAuth={handleRedirectToAuth}
        />
      ) : (
        <>
          {/* FULL-WIDTH TOP WORKSPACE: HERO + LOCK STATUS + PROGRESS TRACKER */}
      <div className="grid gap-5 xl:grid-cols-12 xl:items-stretch">
        {/* HERO BANNER WITH INTERACTIVE LOCK STATUS */}
        <section className="glass-card relative flex flex-col justify-between overflow-hidden p-6 sm:p-7 lg:p-8 xl:col-span-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  {brandName} · Classes &amp; Webinar Studio
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: "rgba(56, 189, 248, 0.12)",
                    color: "var(--muted)",
                  }}
                  title="Preferences and verified progress snapshots use lightweight cookies for instant page rendering"
                >
                  <Cookie className="h-3 w-3" style={{ color: "var(--label)" }} aria-hidden="true" />
                  {progressSource === "cookie"
                    ? "Fast Cookie Sync"
                    : "Cookie-Accelerated UX"}
                </span>
              </div>

              <h1
                className="font-heading mt-2.5 mb-2.5 text-[26px] font-extrabold leading-[1.15] tracking-[-0.025em] sm:text-[32px] xl:text-[34px]"
                style={{ color: "var(--text)" }}
              >
                Basic Trading Crash Course &amp; Live Webinar Studio
              </h1>
              <p
                className="m-0 text-[14.5px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                Familiarize yourself with the global trading industry—from{" "}
                <strong style={{ color: "var(--text)" }}>trading basics</strong>,{" "}
                <strong style={{ color: "var(--text)" }}>prop firms</strong>, and{" "}
                <strong style={{ color: "var(--text)" }}>funded accounts</strong>{" "}
                to{" "}
                <strong style={{ color: "var(--text)" }}>
                  execution mechanics &amp; desk tools
                </strong>
                —all organized into a trackable, strictly educational syllabus.
              </p>
            </div>

            {/* INTERACTIVE LOCK / UNLOCK CONTROL */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (isSignedIn) {
                    setShowLockMenu((prev) => !prev);
                  } else {
                    setShowLockModal(true);
                  }
                }}
                aria-expanded={isSignedIn ? showLockMenu : showLockModal}
                className="group flex w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition-all cursor-pointer sm:w-auto"
                style={{
                  background: isSignedIn
                    ? "linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(14, 165, 233, 0.10))"
                    : "linear-gradient(135deg, rgba(251, 191, 36, 0.14), rgba(37, 99, 235, 0.10))",
                  border: `1px solid ${
                    isSignedIn
                      ? "rgba(16, 185, 129, 0.42)"
                      : "rgba(251, 191, 36, 0.42)"
                  }`,
                }}
              >
                <span
                  className={`lock-pop-animate flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                    isSignedIn ? "bg-emerald-500/20" : "bg-amber-400/20"
                  }`}
                  style={{
                    color: isSignedIn ? "#10B981" : "var(--status)",
                  }}
                >
                  {isSignedIn ? (
                    <LockOpen className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                  )}
                </span>

                <div className="min-w-0">
                  <p
                    className="m-0 text-[11px] font-bold tracking-[0.12em] uppercase"
                    style={{
                      color: isSignedIn ? "#10B981" : "var(--status)",
                    }}
                  >
                    {isSignedIn ? "Unlocked · Full Access" : "Locked · Read-Only Mode"}
                  </p>
                  <p
                    className="mt-0.5 mb-0 text-[13.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {isSignedIn
                      ? `Signed in as ${learnerName || "Student"}`
                      : "Sign in to open full course"}
                  </p>
                  <p
                    className="mt-0.5 mb-0 text-[11.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {isSignedIn
                      ? "Click lock to manage access or sign out"
                      : "Showing brief topic intros only"}
                  </p>
                </div>
              </button>

              {/* Open-Lock Popover Menu for Signed-In Learners */}
              {isSignedIn && showLockMenu ? (
                <div
                  className="glass-card absolute right-0 z-30 mt-2 w-full min-w-[270px] p-4 shadow-2xl"
                  style={{
                    backgroundColor: "var(--bg)",
                    borderColor: "var(--line)",
                  }}
                >
                  <div className="flex items-center gap-2 text-[12.5px] font-semibold" style={{ color: "#10B981" }}>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Full Course &amp; Webinars Open</span>
                  </div>
                  <p
                    className="mt-1.5 mb-3 text-[12px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    Your account unlocks all 15 crash course lessons, live webinar
                    seat reservations, and persistent progress records. Signing out
                    re-locks the course to read-only intros.
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowLockMenu(false);
                        setShowStudyRecord(true);
                      }}
                      className="btn-secondary h-9 w-full px-3 text-[12.5px]"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View My Study Record</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSigningOut}
                      onClick={handleLockAndSignOut}
                      className="btn-secondary h-9 w-full px-3 text-[12.5px]"
                      style={{ color: "var(--status)" }}
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isSigningOut ? "Locking..." : "Sign Out & Lock Course"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Section Switcher + Key Curriculum Metrics */}
          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-5"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <div
              role="tablist"
              aria-label="Classes page sections"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "all", label: "Full Classroom", icon: Layers },
                  {
                    id: "course",
                    label: `Crash Course (${CRASH_COURSE_META.totalLessons})`,
                    icon: BookOpen,
                  },
                  {
                    id: "webinars",
                    label: `Webinar Studio (${webinars.length})`,
                    icon: Video,
                  },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectTab(id)}
                    className={
                      active
                        ? "btn-primary h-9 px-4 text-[13px]"
                        : "btn-secondary h-9 px-4 text-[13px]"
                    }
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="flex flex-wrap items-center gap-4 text-[12.5px]"
              style={{ color: "var(--muted)" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" style={{ color: "var(--label)" }} aria-hidden="true" />
                5 Modules
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" style={{ color: "var(--label)" }} aria-hidden="true" />
                ~{CRASH_COURSE_META.totalMinutes} mins
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Video className="h-3.5 w-3.5" style={{ color: "var(--label)" }} aria-hidden="true" />
                Live EAT Webinars
              </span>
            </div>
          </div>
        </section>

        {/* MOTIVATIONAL COURSE PROGRESS & RECORD-KEEPING TRACKER */}
        <section
          aria-label="Course progress and record keeping"
          className="glass-card flex flex-col justify-between p-6 sm:p-7 lg:p-8 xl:col-span-5"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Course Tracker &amp; Study Record
              </p>
              {isSignedIn ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      completionPercent === 100
                        ? "rgba(16, 185, 129, 0.16)"
                        : courseStarted
                          ? "rgba(56, 189, 248, 0.15)"
                          : "rgba(159, 176, 207, 0.14)",
                    color:
                      completionPercent === 100
                        ? "#10B981"
                        : courseStarted
                          ? "var(--label)"
                          : "var(--muted)",
                  }}
                >
                  {completionPercent === 100
                    ? "Crash Course Completed"
                    : courseStarted
                      ? "In Progress · Actively Tracked"
                      : "Ready to Begin"}
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "rgba(251, 191, 36, 0.14)",
                    color: "var(--status)",
                  }}
                >
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Sign In to Track Progress
                </span>
              )}
            </div>

            <h2
              className="font-heading mt-2 mb-1.5 text-[20px] font-extrabold tracking-[-0.015em]"
              style={{ color: "var(--text)" }}
            >
              {isSignedIn
                ? completionPercent === 100
                  ? "All 5 Crash Course modules completed!"
                  : courseStarted
                    ? `${completedLessonsCount} of ${totalLessons} Lessons Completed (${completionPercent}%)`
                    : "Start the Crash Course to track your journey"
                : "Track Every Lesson, Milestone & Study Timestamp"}
            </h2>

            <p className="m-0 text-[13.5px] leading-[1.58]" style={{ color: "var(--muted)" }}>
              {isSignedIn
                ? courseStarted
                  ? `Started on ${formatShortDate(progress?.startedAt)} · ~${remainingMinutes} mins remaining · ${progress?.webinarIds.length ?? 0} webinar seat(s) saved.`
                  : "When you start, we record your start date, save your last lesson in fast cookies, and log each completed module for motivation and personal record keeping."
                : "Create a free account to unlock the full curriculum, save your course start date, earn module milestones, and keep a permanent learning record."}
            </p>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <span style={{ color: "var(--muted)" }}>Overall Completion</span>
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {isSignedIn ? `${completionPercent}%` : "0% (Locked)"}
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--input)" }}
                role="progressbar"
                aria-valuenow={isSignedIn ? completionPercent : 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Crash course completion percentage"
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${isSignedIn ? Math.max(completionPercent, courseStarted ? 4 : 0) : 0}%`,
                    background:
                      completionPercent === 100
                        ? "linear-gradient(90deg, #10B981, #38BDF8)"
                        : "linear-gradient(90deg, var(--p1), var(--p2))",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-4" style={{ borderTop: "1px solid var(--line)" }}>
            {isSignedIn ? (
              <>
                <button
                  type="button"
                  onClick={handleStartOrResumeCourse}
                  className="btn-primary h-10 flex-1 px-5 text-[13.5px]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {courseStarted
                      ? `Resume ${resumeLessonEntry?.lesson.code ?? "Course"}`
                      : "Start Crash Course"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowStudyRecord(true)}
                  className="btn-secondary h-10 px-4 text-[13px]"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Study Record</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleRedirectToAuth("signup")}
                  className="btn-primary h-10 flex-1 px-5 text-[13.5px]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Create Account to Unlock</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRedirectToAuth("signin")}
                  className="btn-secondary h-10 px-5 text-[13.5px]"
                >
                  <span>Sign In</span>
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* FULL-WIDTH 5-MODULE MILESTONE CONTINUOUS MARQUEE STRIP */}
      <section
        aria-label="Crash course module milestones"
        className="ticker-shell marquee-edge-mask mt-5 overflow-hidden py-1"
      >
        <div className="module-marquee-track flex items-center">
          {[0, 1].map((halfIdx) => (
            <div
              key={halfIdx}
              aria-hidden={halfIdx === 1}
              className="flex shrink-0 items-center gap-3 pr-3"
            >
              {[0, 1].map((copyIdx) =>
                categories.map((cat) => {
                  const isClone = halfIdx > 0 || copyIdx > 0;
                  const done = isSignedIn
                    ? cat.lessons.filter(
                        (l) => progress?.lessons[l.id]?.status === "completed",
                      ).length
                    : 0;
                  const isMastered = isSignedIn && done === cat.lessons.length;
                  return (
                    <button
                      key={`${halfIdx}-${copyIdx}-${cat.id}`}
                      type="button"
                      tabIndex={isClone ? -1 : 0}
                      aria-hidden={isClone || undefined}
                      onClick={() => {
                        handleOpenModule(cat.id);
                      }}
                      className="flex min-w-[238px] shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:border-[var(--label)] hover:shadow-md"
                      style={{
                        backgroundColor: isMastered
                          ? "rgba(16, 185, 129, 0.10)"
                          : "var(--card)",
                        border: `1px solid ${
                          isMastered ? "rgba(16, 185, 129, 0.38)" : "var(--line)"
                        }`,
                      }}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[12px] font-extrabold"
                        style={{
                          backgroundColor: isMastered
                            ? "rgba(16, 185, 129, 0.20)"
                            : "rgba(56, 189, 248, 0.12)",
                          color: isMastered ? "#10B981" : cat.accentColor,
                        }}
                      >
                        {isMastered ? (
                          <Award className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          cat.moduleNumber
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="m-0 truncate text-[13px] font-bold"
                          style={{ color: "var(--text)" }}
                        >
                          {cat.shortTitle}
                        </p>
                        <p
                          className="m-0 text-[11.5px]"
                          style={{
                            color: isMastered ? "#10B981" : "var(--muted)",
                          }}
                        >
                          {isSignedIn
                            ? `${done}/${cat.lessons.length} completed`
                            : "Read-only intro"}
                        </p>
                      </div>
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 opacity-60"
                        style={{ color: "var(--muted)" }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                }),
              )}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 1: WEBINAR PLACE (ACADEMY WEBINAR STUDIO) */}
      {activeTab === "all" || activeTab === "webinars" ? (
        <section
          id="webinars"
          aria-labelledby="webinar-studio-heading"
          className="mt-9 scroll-mt-20"
        >
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                Webinar Place · Live &amp; On-Demand Studio
              </p>
              <h2
                id="webinar-studio-heading"
                className="font-heading mt-1.5 mb-1 text-[23px] font-extrabold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Interactive Trading Webinars &amp; Desk Briefings
              </h2>
              <p className="m-0 text-[14px]" style={{ color: "var(--muted)" }}>
                {isSignedIn
                  ? "Reserve seats for live East Africa Time (EAT) Q&A workshops or unlock studio replay clinics."
                  : "Browse upcoming webinar topics below. Sign in to unlock full session agendas and reserve your seat."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All Sessions" },
                  { id: "live", label: "Upcoming Live" },
                  { id: "replay", label: "On-Demand Replays" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectWebinarFilter(item.id)}
                  className={
                    webinarFilter === item.id
                      ? "btn-primary h-8 px-3.5 text-[12px]"
                      : "btn-secondary h-8 px-3.5 text-[12px]"
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3 xl:gap-6">
            {filteredWebinars.map((webinar) => {
              const isReserved = Boolean(
                isSignedIn && progress?.webinarIds.includes(webinar.id),
              );
              const seatsAdjusted =
                webinar.seatsTaken + (isReserved ? 1 : 0);
              const seatPercent = Math.min(
                100,
                Math.round((seatsAdjusted / webinar.seatsTotal) * 100),
              );
              const isExpanded = expandedWebinarId === webinar.id;

              return (
                <article
                  key={webinar.id}
                  className="glass-card flex flex-col overflow-hidden transition-colors hover:border-[var(--label)]"
                >
                  <div className="relative h-[196px] w-full overflow-hidden">
                    <Image
                      src={webinar.imageUrl}
                      alt={webinar.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(6,11,28,0.18) 0%, rgba(6,11,28,0.82) 100%)",
                      }}
                    />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.06em] uppercase"
                        style={{
                          backgroundColor:
                            webinar.status === "live"
                              ? "rgba(14, 165, 233, 0.90)"
                              : "rgba(15, 26, 50, 0.88)",
                          color: "#FFFFFF",
                        }}
                      >
                        <PlayCircle className="h-3 w-3" aria-hidden="true" />
                        {webinar.statusLabel}
                      </span>

                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: "rgba(6, 11, 28, 0.80)",
                          color: isSignedIn ? "#10B981" : "#FBBF24",
                        }}
                      >
                        {isSignedIn ? (
                          <>
                            <LockOpen className="h-3 w-3" aria-hidden="true" />
                            Open
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Locked
                          </>
                        )}
                      </span>
                    </div>

                    <div className="absolute right-3 bottom-3 left-3">
                      <span className="text-[11px] font-semibold text-sky-300">
                        {webinar.categoryTag}
                      </span>
                      <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-slate-200">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {webinar.dateLabel} · {webinar.timeEat}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3
                      className="font-heading m-0 text-[16.5px] font-bold leading-[1.35]"
                      style={{ color: "var(--text)" }}
                    >
                      {webinar.title}
                    </h3>

                    <p
                      className="mt-2 mb-0 text-[12.5px] font-medium"
                      style={{ color: "var(--label)" }}
                    >
                      {webinar.hostName}{" "}
                      <span style={{ color: "var(--muted)" }}>
                        · {webinar.hostRole}
                      </span>
                    </p>

                    <p
                      className="mt-2.5 mb-0 text-[13.5px] leading-[1.58]"
                      style={{ color: "var(--muted)" }}
                    >
                      {webinar.briefIntro}
                    </p>

                    {/* Seat Capacity Indicator */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: "var(--muted)" }}
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {seatsAdjusted}/{webinar.seatsTotal} enrolled
                        </span>
                        <span style={{ color: "var(--muted)" }}>
                          {webinar.durationLabel}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: "var(--input)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${seatPercent}%`,
                            background:
                              "linear-gradient(90deg, var(--p1), var(--p2))",
                          }}
                        />
                      </div>
                    </div>

                    {/* Signed-in expandable agenda & room briefing */}
                    {isSignedIn && webinar.agendaPoints && isExpanded ? (
                      <div
                        className="mt-4 rounded-xl p-3.5 text-[12.5px]"
                        style={{
                          backgroundColor: "var(--input)",
                          border: "1px solid var(--line)",
                        }}
                      >
                        <p
                          className="m-0 font-semibold"
                          style={{ color: "var(--text)" }}
                        >
                          Session Agenda
                        </p>
                        <ul className="mt-1.5 mb-0 space-y-1 pl-4">
                          {webinar.agendaPoints.map((pt) => (
                            <li key={pt} style={{ color: "var(--muted)" }}>
                              {pt}
                            </li>
                          ))}
                        </ul>
                        {isReserved && webinar.roomBriefing ? (
                          <p
                            className="mt-2.5 mb-0 rounded-lg p-2.5 text-[12px]"
                            style={{
                              backgroundColor: "rgba(16, 185, 129, 0.12)",
                              color: "#10B981",
                            }}
                          >
                            {webinar.roomBriefing}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Actions */}
                    <div className="mt-auto pt-4 flex flex-wrap items-center gap-2">
                      {isSignedIn ? (
                        <>
                          <button
                            type="button"
                            disabled={savingWebinarId === webinar.id}
                            onClick={() => handleToggleWebinarSeat(webinar.id)}
                            className={
                              isReserved
                                ? "btn-secondary h-9 flex-1 px-3 text-[12.5px]"
                                : "btn-primary h-9 flex-1 px-3 text-[12.5px]"
                            }
                            style={
                              isReserved
                                ? {
                                    borderColor: "rgba(16, 185, 129, 0.45)",
                                    color: "#10B981",
                                  }
                                : undefined
                            }
                          >
                            {isReserved ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {webinar.status === "replay"
                                    ? "Saved to Record"
                                    : "Seat Reserved"}
                                </span>
                              </>
                            ) : (
                              <>
                                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {webinar.status === "replay"
                                    ? "Save Replay"
                                    : "Reserve Seat"}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedWebinarId(
                                isExpanded ? null : webinar.id,
                              )
                            }
                            className="btn-secondary h-9 px-3 text-[12.5px]"
                          >
                            {isExpanded ? "Hide Agenda" : "Agenda"}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowLockModal(true)}
                          className="btn-secondary h-9 w-full px-3 text-[12.5px]"
                        >
                          <Lock
                            className="h-3.5 w-3.5"
                            style={{ color: "var(--status)" }}
                            aria-hidden="true"
                          />
                          <span>Sign In to Unlock &amp; Reserve</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* FOREX SYMBOLS & RECOGNIZED TRADING FIRMS BAND */}
      <ForexRecognitionBand />

      {/* SECTION 2: CATEGORIZED BASIC TRADING CRASH COURSE — COMPACT MODULE CARDS */}
      {activeTab === "all" || activeTab === "course" ? (
        <section
          id="crash-course"
          aria-labelledby="crash-course-heading"
          className="mt-10 scroll-mt-20"
        >
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {CRASH_COURSE_META.code} · Structured Educative Syllabus
              </p>
              <h2
                id="crash-course-heading"
                className="font-heading mt-1.5 mb-1 text-[23px] font-extrabold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Basic Trading Industry Crash Course
              </h2>
              <p className="m-0 text-[14px]" style={{ color: "var(--muted)" }}>
                {isSignedIn
                  ? "Choose a module category below to open its interactive tutorial workspace with lessons, worked examples, and practice labs."
                  : "Pick any module card below to explore its structured syllabus and brief topic intros. Sign in to unlock full tutorials & labs."}
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-2 text-[12px] font-semibold shrink-0"
              style={{ color: "var(--muted)" }}
            >
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
                style={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--line)",
                }}
              >
                <Layers className="h-3.5 w-3.5" style={{ color: "var(--label)" }} aria-hidden="true" />
                5 Modules · {CRASH_COURSE_META.totalLessons} Lessons · ~{CRASH_COURSE_META.totalMinutes}m
              </span>
            </div>
          </div>

          {/* Compact Categorized Small Module Cards Grid */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {categories.map((category) => {
              const CatIcon = CATEGORY_ICONS[category.id];
              const doneInCategory = isSignedIn
                ? category.lessons.filter(
                    (l) => progress?.lessons[l.id]?.status === "completed",
                  ).length
                : 0;
              const startedInCategory = isSignedIn
                ? category.lessons.filter((l) => Boolean(progress?.lessons[l.id]))
                    .length
                : 0;
              const catPercent = Math.round(
                (doneInCategory / category.lessons.length) * 100,
              );
              const isMastered =
                isSignedIn && doneInCategory === category.lessons.length;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleOpenModule(category.id)}
                  className="group glass-card relative flex flex-col justify-between overflow-hidden p-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:border-[var(--label)] hover:shadow-lg"
                  style={{
                    borderRadius: "20px",
                    borderColor: isMastered
                      ? "rgba(16, 185, 129, 0.45)"
                      : undefined,
                  }}
                >
                  {/* Subtle top category accent bar */}
                  <span
                    className="pointer-events-none absolute top-0 right-0 left-0 h-[3px]"
                    style={{
                      backgroundColor: isMastered
                        ? "#10B981"
                        : category.accentColor,
                    }}
                    aria-hidden="true"
                  />

                  <div>
                    {/* Compact Category Row: Icon + Category Badge + Status */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                          style={{
                            backgroundColor: `${category.accentColor}1C`,
                            border: `1px solid ${category.accentColor}45`,
                            color: category.accentColor,
                          }}
                        >
                          <CatIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span
                          className="truncate rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase"
                          style={{
                            backgroundColor: `${category.accentColor}16`,
                            color: category.accentColor,
                          }}
                        >
                          {category.badge}
                        </span>
                      </div>

                      {isSignedIn ? (
                        isMastered ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0"
                            style={{ color: "#10B981" }}
                            aria-label="Module completed"
                          />
                        ) : (
                          <LockOpen
                            className="h-3.5 w-3.5 shrink-0 opacity-75"
                            style={{ color: "#10B981" }}
                            aria-label="Module unlocked"
                          />
                        )
                      ) : (
                        <Lock
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--status)" }}
                          aria-label="Read-only preview"
                        />
                      )}
                    </div>

                    {/* Module Number + Title */}
                    <p
                      className="mt-3 mb-0 text-[10.5px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--muted)" }}
                    >
                      Module {category.moduleNumber}
                    </p>
                    <h3
                      className="font-heading mt-0.5 mb-1.5 text-[15.5px] font-extrabold leading-[1.3] tracking-[-0.015em]"
                      style={{ color: "var(--text)" }}
                    >
                      {category.shortTitle}
                    </h3>

                    <p
                      className="m-0 line-clamp-2 text-[12.5px] leading-[1.5]"
                      style={{ color: "var(--muted)" }}
                    >
                      {category.briefSummary}
                    </p>

                    {/* Compact Lesson Chips Preview */}
                    <div className="mt-3 flex flex-wrap gap-1">
                      {category.lessons.map((lesson) => {
                        const lDone =
                          isSignedIn &&
                          progress?.lessons[lesson.id]?.status === "completed";
                        return (
                          <span
                            key={lesson.id}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: lDone
                                ? "rgba(16, 185, 129, 0.14)"
                                : "var(--input)",
                              color: lDone ? "#10B981" : "var(--muted)",
                              border: `1px solid ${
                                lDone
                                  ? "rgba(16, 185, 129, 0.32)"
                                  : "var(--line)"
                              }`,
                            }}
                          >
                            {lesson.code}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Footer: Progress / Duration + Open CTA */}
                  <div
                    className="mt-3.5 pt-3"
                    style={{ borderTop: "1px solid var(--line)" }}
                  >
                    {isSignedIn ? (
                      <div className="mb-2">
                        <div className="mb-1 flex items-center justify-between text-[10.5px] font-semibold">
                          <span style={{ color: "var(--muted)" }}>
                            {doneInCategory}/{category.lessons.length} done
                          </span>
                          <span
                            style={{
                              color: isMastered ? "#10B981" : "var(--label)",
                            }}
                          >
                            {catPercent}%
                          </span>
                        </div>
                        <div
                          className="h-1 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: "var(--input)" }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${catPercent}%`,
                              backgroundColor: isMastered
                                ? "#10B981"
                                : category.accentColor,
                            }}
                          />
                        </div>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span
                        className="inline-flex items-center gap-1"
                        style={{ color: "var(--muted)" }}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />~
                        {category.estimatedMinutes}m
                      </span>
                      <span
                        className="inline-flex items-center gap-0.5 font-bold transition-transform duration-200 group-hover:translate-x-0.5"
                        style={{
                          color: isSignedIn
                            ? isMastered
                              ? "#10B981"
                              : "var(--label)"
                            : "var(--status)",
                        }}
                      >
                        {isSignedIn
                          ? isMastered
                            ? "Review"
                            : startedInCategory > 0
                              ? "Continue"
                              : "Open Module"
                          : "Open Preview"}
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
        </>
      )}

      {/* Educational Disclaimer Footer */}
      <p
        className="mt-10 mb-2 text-center text-[12.5px] leading-[1.6]"
        style={{ color: "var(--muted)" }}
      >
        Educational curriculum only — {brandName} does not provide trade
        signals, account management, or financial advice. Trading carries a high
        risk of loss. Lightweight functional cookies are used to remember your
        active class module and accelerate progress loading.
      </p>

      {/* LOCK / UNLOCK AUTH MODAL (when guest clicks Lock icon or locked CTA) */}
      {showLockModal && !isSignedIn ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lock-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(3, 7, 18, 0.72)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowLockModal(false);
          }}
        >
          <div
            className="glass-card relative w-full max-w-[460px] p-6 text-center sm:p-8"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
          >
            <button
              type="button"
              onClick={() => setShowLockModal(false)}
              aria-label="Close unlock dialog"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg border bg-transparent cursor-pointer"
              style={{ borderColor: "var(--line)", color: "var(--muted)" }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: "rgba(251, 191, 36, 0.14)",
                border: "1px solid rgba(251, 191, 36, 0.42)",
                color: "var(--status)",
              }}
            >
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>

            <p
              className="mt-4 mb-0 text-[11px] font-bold tracking-[0.16em] uppercase"
              style={{ color: "var(--status)" }}
            >
              Account Required to Unlock
            </p>
            <h2
              id="lock-modal-title"
              className="font-heading mt-1.5 mb-2 text-[22px] font-extrabold tracking-[-0.02em]"
              style={{ color: "var(--text)" }}
            >
              Open the Full Trading Crash Course
            </h2>
            <p
              className="m-0 text-[13.5px] leading-[1.6]"
              style={{ color: "var(--muted)" }}
            >
              Right now this page is in{" "}
              <strong style={{ color: "var(--text)" }}>
                read-only mode with brief topic intros
              </strong>
              . Create a free account or sign in and the lock opens
              automatically—bringing you straight back here with full lessons,
              live webinar seat booking, and progress tracking.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleRedirectToAuth("signup")}
                className="btn-primary h-11 w-full text-[14px]"
              >
                Create Free Account &amp; Unlock
              </button>
              <button
                type="button"
                onClick={() => handleRedirectToAuth("signin")}
                className="btn-secondary h-11 w-full text-[14px]"
              >
                Already Registered? Sign In
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* STUDY RECORD MODAL */}
      {showStudyRecord && isSignedIn && progress ? (
        <StudyRecordModal
          learnerName={learnerName || "Student"}
          categories={categories}
          webinars={webinars}
          progress={progress}
          onClose={() => setShowStudyRecord(false)}
          onOpenLesson={handleOpenLesson}
        />
      ) : null}
    </main>
  );
}
