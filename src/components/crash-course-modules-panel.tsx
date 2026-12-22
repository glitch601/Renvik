"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Folder,
  FolderOpen,
  Layers,
  Lock,
  LockOpen,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import {
  CRASH_COURSE_META,
  type CourseCategoryId,
  type PublicCourseCategory,
} from "@/content/classes";

const CATEGORY_ICONS: Record<CourseCategoryId, typeof Compass> = {
  "basics-of-trading": Compass,
  "prop-firms": Building2,
  "funded-accounts": Briefcase,
  "trading-mechanics": SlidersHorizontal,
  "trading-tools": Wrench,
  "advanced-research-papers": FileText,
  "advanced-backtest-history": Layers,
  "advanced-institutional-execution": Building2,
};

type TrackId = "all" | "foundations" | "capital" | "execution";

interface CurriculumTrack {
  id: Exclude<TrackId, "all">;
  label: string;
  shortLabel: string;
  accent: string;
  moduleIds: readonly CourseCategoryId[];
}

const CURRICULUM_TRACKS: readonly CurriculumTrack[] = [
  {
    id: "foundations",
    label: "Market Foundations",
    shortLabel: "Foundations",
    accent: "#0EA5E9",
    moduleIds: ["basics-of-trading"],
  },
  {
    id: "capital",
    label: "Prop & Capital Governance",
    shortLabel: "Prop & Capital",
    accent: "#2563EB",
    moduleIds: ["prop-firms", "funded-accounts"],
  },
  {
    id: "execution",
    label: "Execution & Desk Toolkit",
    shortLabel: "Execution & Desk",
    accent: "#10B981",
    moduleIds: ["trading-mechanics", "trading-tools"],
  },
] as const;

/** Ensures amber accent maintains crisp contrast in both light and dark modes */
function getReadableAccent(hex: string): string {
  return hex.toUpperCase() === "#FBBF24" ? "var(--status)" : hex;
}

export function CrashCourseModulesPanel({
  modules,
  isSignedIn = false,
}: {
  modules: readonly PublicCourseCategory[];
  isSignedIn?: boolean;
}) {
  const [activeTrack, setActiveTrack] = useState<TrackId>("all");

  const moduleMap = new Map<CourseCategoryId, PublicCourseCategory>(
    modules.map((m) => [m.id, m]),
  );

  const visibleTracks =
    activeTrack === "all"
      ? CURRICULUM_TRACKS
      : CURRICULUM_TRACKS.filter((t) => t.id === activeTrack);

  const isFiltered = activeTrack !== "all";

  return (
    <div className="flex flex-col justify-between py-1">
      <div>
        {/* Panel Header + Category Filter Tabs spread across full width */}
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div className="min-w-0">
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {CRASH_COURSE_META.code} · {CRASH_COURSE_META.totalModules} Module Folders ·{" "}
              {CRASH_COURSE_META.totalLessons} Lessons
            </p>
            <h3
              className="font-editorial mt-1 mb-0 text-[20px] font-semibold leading-snug sm:text-[22px]"
              style={{ color: "var(--text)" }}
            >
              Basic Trading Industry Crash Course
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter crash course module folders by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTrack === "all"}
                onClick={() => setActiveTrack("all")}
                className="cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold backdrop-blur-md transition-all duration-150"
                style={{
                  backgroundColor:
                    activeTrack === "all"
                      ? "rgba(14, 165, 233, 0.18)"
                      : "color-mix(in srgb, var(--bg) 60%, transparent)",
                  color: activeTrack === "all" ? "var(--label)" : "var(--text)",
                  border: `1px solid ${
                    activeTrack === "all" ? "var(--label)" : "var(--line)"
                  }`,
                }}
              >
                All Folders ({modules.length})
              </button>

              {CURRICULUM_TRACKS.map((track) => {
                const isSelected = activeTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTrack(track.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold backdrop-blur-md transition-all duration-150"
                    style={{
                      backgroundColor: isSelected
                        ? `${track.accent}24`
                        : "color-mix(in srgb, var(--bg) 60%, transparent)",
                      color: isSelected ? track.accent : "var(--text)",
                      border: `1px solid ${
                        isSelected ? `${track.accent}88` : "var(--line)"
                      }`,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: track.accent }}
                      aria-hidden="true"
                    />
                    <span>{track.shortLabel}</span>
                    <span className="opacity-75">({track.moduleIds.length})</span>
                  </button>
                );
              })}
            </div>

            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold backdrop-blur-md"
              style={{
                backgroundColor: isSignedIn
                  ? "rgba(16, 185, 129, 0.16)"
                  : "color-mix(in srgb, var(--bg) 62%, transparent)",
                color: isSignedIn ? "#10B981" : "var(--label)",
                border: `1px solid ${
                  isSignedIn ? "rgba(16, 185, 129, 0.34)" : "var(--line)"
                }`,
              }}
            >
              {isSignedIn ? (
                <>
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Full Access
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                  {CRASH_COURSE_META.totalMinutes}m Total
                </>
              )}
            </span>
          </div>
        </div>

        {/* Categorized Module Folder Grid */}
        <div
          className={
            isFiltered
              ? "mt-6 space-y-6"
              : "mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7"
          }
        >
          {visibleTracks.map((track) => {
            const trackModules = track.moduleIds
              .map((id) => moduleMap.get(id))
              .filter((m): m is PublicCourseCategory => Boolean(m));

            const trackLessonCount = trackModules.reduce(
              (sum, m) => sum + m.lessons.length,
              0,
            );

            const isSingleFolderTrack = trackModules.length === 1;
            const trackSpanClass = isFiltered
              ? "flex flex-col"
              : track.id === "foundations"
                ? "flex flex-col lg:col-span-4"
                : track.id === "capital"
                  ? "flex flex-col lg:col-span-8"
                  : "flex flex-col lg:col-span-12";

            return (
              <div key={track.id} className={trackSpanClass}>
                {/* Category Track Header */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: track.accent }}
                      aria-hidden="true"
                    />
                    <span
                      className="truncate text-[11px] font-bold tracking-[0.13em] uppercase"
                      style={{ color: "var(--text)" }}
                    >
                      {track.label}
                    </span>
                  </div>
                  <div
                    className="h-px flex-1"
                    style={{ backgroundColor: "var(--line)" }}
                    aria-hidden="true"
                  />
                  <span
                    className="shrink-0 text-[11px] font-semibold"
                    style={{ color: "var(--muted)" }}
                  >
                    {trackModules.length}{" "}
                    {trackModules.length === 1 ? "folder" : "folders"} ·{" "}
                    {trackLessonCount} lessons
                  </span>
                </div>

                {/* Folder Cards Grid */}
                <div
                  className={
                    isSingleFolderTrack
                      ? "grid flex-1 grid-cols-1 gap-4"
                      : "grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6"
                  }
                >
                  {trackModules.map((category) => {
                    const CatIcon = CATEGORY_ICONS[category.id];
                    const readableAccent = getReadableAccent(
                      category.accentColor,
                    );

                    return (
                      <Link
                        key={category.id}
                        href={`/classes?module=${category.id}`}
                        className="group flex h-full flex-col no-underline transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        {/* Folder Top Tab Row */}
                        <div className="flex items-end justify-between gap-2 pr-1">
                          <div
                            className="relative z-10 -mb-px inline-flex items-center gap-1.5 rounded-t-lg px-3 py-0.5 text-[10.5px] font-bold tracking-[0.09em] uppercase backdrop-blur-md transition-colors duration-150 group-hover:border-[var(--label)]"
                            style={{
                              backgroundColor:
                                "color-mix(in srgb, var(--bg) 74%, transparent)",
                              backgroundImage: `linear-gradient(180deg, ${category.accentColor}26 0%, ${category.accentColor}0C 100%)`,
                              borderTop: "1px solid var(--line)",
                              borderLeft: "1px solid var(--line)",
                              borderRight: "1px solid var(--line)",
                              color: readableAccent,
                            }}
                          >
                            <Folder
                              className="h-3 w-3 shrink-0 group-hover:hidden"
                              aria-hidden="true"
                            />
                            <FolderOpen
                              className="hidden h-3 w-3 shrink-0 group-hover:block"
                              aria-hidden="true"
                            />
                            <span>MOD {category.moduleNumber}</span>
                          </div>

                          <div
                            className="mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold"
                            style={{ color: "var(--muted)" }}
                          >
                            <span>{category.lessons.length} lessons</span>
                            <span>·</span>
                            <span>~{category.estimatedMinutes}m</span>
                          </div>
                        </div>

                        {/* Folder Body */}
                        <div
                          className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl rounded-tl-none px-5 py-4 backdrop-blur-md transition-all duration-200 group-hover:border-[var(--label)] group-hover:shadow-md"
                          style={{
                            backgroundColor:
                              "color-mix(in srgb, var(--bg) 68%, transparent)",
                            backgroundImage: `linear-gradient(180deg, ${category.accentColor}16 0%, color-mix(in srgb, var(--bg) 74%, transparent) 46%, color-mix(in srgb, var(--bg) 86%, transparent) 100%)`,
                            border: "1px solid var(--line)",
                          }}
                        >
                          <div>
                            {/* Folder Title Row */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105"
                                  style={{
                                    backgroundColor: `${category.accentColor}1E`,
                                    border: `1px solid ${category.accentColor}48`,
                                    color: readableAccent,
                                  }}
                                >
                                  <CatIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </span>

                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <h4
                                      className="font-editorial m-0 truncate text-[15px] font-semibold leading-tight"
                                      style={{ color: "var(--text)" }}
                                    >
                                      {category.shortTitle}
                                    </h4>
                                    <span
                                      className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-[0.06em] uppercase"
                                      style={{
                                        backgroundColor: `${category.accentColor}1C`,
                                        color: readableAccent,
                                      }}
                                    >
                                      {category.badge}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {isSignedIn ? (
                                <LockOpen
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: "#10B981" }}
                                  aria-label="Folder unlocked"
                                />
                              ) : (
                                <Lock
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: "var(--status)" }}
                                  aria-label="Preview folder"
                                />
                              )}
                            </div>

                            {/* Readable Folder Summary */}
                            <p
                              className="mt-2.5 mb-0 line-clamp-2 text-[13px] leading-[1.55]"
                              style={{
                                color:
                                  "color-mix(in srgb, var(--text) 82%, var(--muted))",
                              }}
                            >
                              {category.briefSummary}
                            </p>

                            {/* Expanded Lessons Inside Folder when Filtered by Category */}
                            {isFiltered ? (
                              <div
                                className={
                                  isSingleFolderTrack
                                    ? "mt-3.5 grid grid-cols-1 gap-2 pt-3 md:grid-cols-3"
                                    : "mt-3.5 space-y-2 pt-3"
                                }
                                style={{ borderTop: "1px solid var(--line)" }}
                              >
                                {category.lessons.map((lesson) => (
                                  <div
                                    key={lesson.id}
                                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12px]"
                                    style={{
                                      backgroundColor:
                                        "color-mix(in srgb, var(--bg) 52%, transparent)",
                                      border: "1px solid var(--line)",
                                    }}
                                  >
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      <FileText
                                        className="h-3.5 w-3.5 shrink-0"
                                        style={{ color: readableAccent }}
                                        aria-hidden="true"
                                      />
                                      <span
                                        className="shrink-0 text-[10px] font-bold"
                                        style={{ color: "var(--muted)" }}
                                      >
                                        {lesson.code}
                                      </span>
                                      <span
                                        className="truncate font-medium"
                                        style={{ color: "var(--text)" }}
                                      >
                                        {lesson.title}
                                      </span>
                                    </div>
                                    <span
                                      className="shrink-0 text-[10.5px]"
                                      style={{ color: "var(--muted)" }}
                                    >
                                      {lesson.durationMinutes}m
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </div>

                          {/* Folder Footer: Lesson File Chips (compact) or Milestone (filtered) + Open Chevron */}
                          <div
                            className="mt-3.5 flex items-center justify-between gap-2 pt-3"
                            style={{ borderTop: "1px solid var(--line)" }}
                          >
                            {isFiltered ? (
                              <span
                                className="truncate text-[11.5px] font-semibold"
                                style={{ color: "var(--muted)" }}
                              >
                                Milestone:{" "}
                                <span style={{ color: "var(--text)" }}>
                                  {category.milestoneTitle}
                                </span>
                              </span>
                            ) : (
                              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                {category.lessons.map((lesson) => (
                                  <span
                                    key={lesson.id}
                                    className="inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-semibold"
                                    style={{
                                      backgroundColor:
                                        "color-mix(in srgb, var(--bg) 52%, transparent)",
                                      color:
                                        "color-mix(in srgb, var(--text) 84%, var(--muted))",
                                      border: "1px solid var(--line)",
                                    }}
                                  >
                                    {lesson.code}
                                  </span>
                                ))}
                              </div>
                            )}

                            <span
                              className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-bold transition-transform duration-150 group-hover:translate-x-0.5"
                              style={{
                                color: isSignedIn
                                  ? "var(--label)"
                                  : readableAccent,
                              }}
                            >
                              <span>{isSignedIn ? "Open" : "Preview"}</span>
                              <ChevronRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Panel Footer */}
      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <span
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium"
          style={{
            color: "color-mix(in srgb, var(--text) 82%, var(--muted))",
          }}
        >
          <Layers
            className="h-3.5 w-3.5"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          {isSignedIn
            ? "Open any module folder to continue lessons"
            : "Free folder preview · Sign in to unlock full labs"}
        </span>

        <Link
          href="/classes"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold no-underline hover:underline"
          style={{ color: "var(--label)" }}
        >
          <span>Explore Full Classes</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
