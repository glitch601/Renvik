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
    <div className="glass-card flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        {/* Panel Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className="m-0 text-[10.5px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {CRASH_COURSE_META.code} · {CRASH_COURSE_META.totalModules} Module Folders ·{" "}
              {CRASH_COURSE_META.totalLessons} Lessons
            </p>
            <h3
              className="font-heading mt-1 mb-0 text-[18px] font-bold leading-snug sm:text-[19px]"
              style={{ color: "var(--text)" }}
            >
              Basic Trading Industry Crash Course
            </h3>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: isSignedIn
                ? "rgba(16, 185, 129, 0.14)"
                : "rgba(14, 165, 233, 0.12)",
              color: isSignedIn ? "#10B981" : "var(--label)",
              border: `1px solid ${
                isSignedIn ? "rgba(16, 185, 129, 0.28)" : "var(--line)"
              }`,
            }}
          >
            {isSignedIn ? (
              <>
                <LockOpen className="h-3 w-3" aria-hidden="true" />
                Full Access
              </>
            ) : (
              <>
                <Clock className="h-3 w-3" aria-hidden="true" />~
                {CRASH_COURSE_META.totalMinutes}m Total
              </>
            )}
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-4 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter crash course module folders by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === "all"}
            onClick={() => setActiveTrack("all")}
            className="cursor-pointer rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150"
            style={{
              backgroundColor:
                activeTrack === "all"
                  ? "rgba(14, 165, 233, 0.16)"
                  : "var(--input)",
              color: activeTrack === "all" ? "var(--label)" : "var(--muted)",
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150"
                style={{
                  backgroundColor: isSelected
                    ? `${track.accent}1C`
                    : "var(--input)",
                  color: isSelected ? track.accent : "var(--muted)",
                  border: `1px solid ${
                    isSelected ? `${track.accent}80` : "var(--line)"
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

        {/* Categorized Module Folder Grid */}
        <div className="mt-3.5 space-y-3">
          {visibleTracks.map((track) => {
            const trackModules = track.moduleIds
              .map((id) => moduleMap.get(id))
              .filter((m): m is PublicCourseCategory => Boolean(m));

            const trackLessonCount = trackModules.reduce(
              (sum, m) => sum + m.lessons.length,
              0,
            );

            const isSingleFolderTrack = trackModules.length === 1;

            return (
              <div key={track.id}>
                {/* Category Track Header */}
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: track.accent }}
                      aria-hidden="true"
                    />
                    <span
                      className="truncate text-[10.5px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--muted)" }}
                    >
                      {track.label}
                    </span>
                  </div>
                  <span
                    className="shrink-0 text-[10.5px] font-medium"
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
                    isSingleFolderTrack || isFiltered
                      ? "grid grid-cols-1 gap-2.5"
                      : "grid grid-cols-1 gap-2.5 sm:grid-cols-2"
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
                        className="group flex flex-col no-underline transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        {/* Folder Top Tab Row */}
                        <div className="flex items-end justify-between gap-2 pr-1">
                          <div
                            className="relative z-10 -mb-px inline-flex items-center gap-1.5 rounded-t-lg px-2.5 py-0.5 text-[10px] font-bold tracking-[0.09em] uppercase transition-colors duration-150 group-hover:border-[var(--label)]"
                            style={{
                              backgroundColor: "var(--input)",
                              backgroundImage: `linear-gradient(180deg, ${category.accentColor}22 0%, ${category.accentColor}0A 100%)`,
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
                            className="mb-0.5 flex items-center gap-1.5 text-[10px] font-semibold"
                            style={{ color: "var(--muted)" }}
                          >
                            <span>{category.lessons.length} lessons</span>
                            <span>·</span>
                            <span>~{category.estimatedMinutes}m</span>
                          </div>
                        </div>

                        {/* Folder Body */}
                        <div
                          className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl rounded-tl-none px-3 py-2.5 transition-all duration-200 group-hover:border-[var(--label)] group-hover:shadow-md"
                          style={{
                            backgroundColor: "var(--input)",
                            backgroundImage: `linear-gradient(180deg, ${category.accentColor}0E 0%, transparent 52%)`,
                            border: "1px solid var(--line)",
                          }}
                        >
                          <div>
                            {/* Folder Title Row */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105"
                                  style={{
                                    backgroundColor: `${category.accentColor}1A`,
                                    border: `1px solid ${category.accentColor}40`,
                                    color: readableAccent,
                                  }}
                                >
                                  <CatIcon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                </span>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <h4
                                      className="font-heading m-0 truncate text-[13.5px] font-extrabold leading-tight"
                                      style={{ color: "var(--text)" }}
                                    >
                                      {category.shortTitle}
                                    </h4>
                                    <span
                                      className="shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold tracking-[0.06em] uppercase"
                                      style={{
                                        backgroundColor: `${category.accentColor}16`,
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
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: "#10B981" }}
                                  aria-label="Folder unlocked"
                                />
                              ) : (
                                <Lock
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: "var(--status)" }}
                                  aria-label="Preview folder"
                                />
                              )}
                            </div>

                            {/* Compact 1-Line Folder Summary */}
                            <p
                              className="mt-1.5 mb-0 truncate text-[11.5px] leading-[1.4]"
                              style={{ color: "var(--muted)" }}
                            >
                              {category.briefSummary}
                            </p>

                            {/* Expanded Lessons Inside Folder when Filtered by Category */}
                            {isFiltered ? (
                              <div
                                className="mt-2.5 space-y-1.5 pt-2"
                                style={{ borderTop: "1px solid var(--line)" }}
                              >
                                {category.lessons.map((lesson) => (
                                  <div
                                    key={lesson.id}
                                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px]"
                                    style={{
                                      backgroundColor: "var(--card)",
                                      border: "1px solid var(--line)",
                                    }}
                                  >
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      <FileText
                                        className="h-3 w-3 shrink-0"
                                        style={{ color: readableAccent }}
                                        aria-hidden="true"
                                      />
                                      <span
                                        className="shrink-0 text-[9.5px] font-bold"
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
                                      className="shrink-0 text-[10px]"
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
                            className="mt-2 flex items-center justify-between gap-2 pt-2"
                            style={{ borderTop: "1px solid var(--line)" }}
                          >
                            {isFiltered ? (
                              <span
                                className="truncate text-[10.5px] font-semibold"
                                style={{ color: "var(--muted)" }}
                              >
                                Milestone:{" "}
                                <span style={{ color: "var(--text)" }}>
                                  {category.milestoneTitle}
                                </span>
                              </span>
                            ) : (
                              <div className="flex min-w-0 flex-wrap items-center gap-1">
                                {category.lessons.map((lesson) => (
                                  <span
                                    key={lesson.id}
                                    className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold"
                                    style={{
                                      backgroundColor: "var(--card)",
                                      color: "var(--muted)",
                                      border: "1px solid var(--line)",
                                    }}
                                  >
                                    {lesson.code}
                                  </span>
                                ))}
                              </div>
                            )}

                            <span
                              className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold transition-transform duration-150 group-hover:translate-x-0.5"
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
        className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <span
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium"
          style={{ color: "var(--muted)" }}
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
          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold no-underline hover:underline"
          style={{ color: "var(--label)" }}
        >
          <span>Explore Full Classes</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
