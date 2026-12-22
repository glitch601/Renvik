"use client";

import { useEffect } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  FileSpreadsheet,
  Video,
  X,
} from "lucide-react";
import type {
  AcademyWebinar,
  FullCourseCategory,
  PublicCourseCategory,
} from "@/content/classes";
import type { CourseProgressSnapshot } from "@/lib/class-cookies";

interface StudyRecordModalProps {
  learnerName: string;
  categories: readonly (FullCourseCategory | PublicCourseCategory)[];
  webinars: readonly AcademyWebinar[];
  progress: CourseProgressSnapshot;
  onClose: () => void;
  onOpenLesson: (lessonId: string) => void;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export function StudyRecordModal({
  learnerName,
  categories,
  webinars,
  progress,
  onClose,
  onOpenLesson,
}: StudyRecordModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const allLessons = categories.flatMap((c) =>
    c.lessons.map((l) => ({ lesson: l, category: c })),
  );
  const completedCount = allLessons.filter(
    ({ lesson }) => progress.lessons[lesson.id]?.status === "completed",
  ).length;
  const startedCount = Object.keys(progress.lessons).length;
  const percent =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;

  const reservedWebinars = webinars.filter((w) =>
    progress.webinarIds.includes(w.id),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-record-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{
        backgroundColor: "rgba(3, 7, 18, 0.72)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="glass-card flex max-h-[90dvh] w-full max-w-[760px] flex-col overflow-hidden"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
      >
        <div
          className="flex items-start justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div>
            <p
              className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              Official Learning Transcript &amp; Record
            </p>
            <h2
              id="study-record-title"
              className="font-editorial mt-1.5 mb-0 text-[20px] font-semibold tracking-[-0.02em]"
              style={{ color: "var(--text)" }}
            >
              {learnerName} — Crash Course Study Log
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study record"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-transparent cursor-pointer"
            style={{ borderColor: "var(--line)", color: "var(--muted)" }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-6">
          {/* Summary metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Completion",
                value: `${percent}%`,
                sub: `${completedCount}/${allLessons.length} lessons`,
              },
              {
                label: "Started On",
                value: progress.startedAt ? formatDate(progress.startedAt).split(",")[0] : "Not started",
                sub: progress.startedAt ? "Tracked record" : "Click Start Course",
              },
              {
                label: "Lessons Active",
                value: String(startedCount),
                sub: "Opened or done",
              },
              {
                label: "Webinars Saved",
                value: String(reservedWebinars.length),
                sub: "Studio sessions",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-3.5"
                style={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--line)",
                }}
              >
                <p
                  className="m-0 text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{ color: "var(--muted)" }}
                >
                  {item.label}
                </p>
                <p
                  className="font-editorial mt-1 mb-0 text-[19px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {item.value}
                </p>
                <p
                  className="mt-0.5 mb-0 text-[11.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  {item.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Milestones earned */}
          <div>
            <h3
              className="font-editorial m-0 mb-3 flex items-center gap-1.5 text-[14.5px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              <Award className="h-4 w-4" style={{ color: "var(--status)" }} aria-hidden="true" />
              Module Milestones
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {categories.map((cat) => {
                const doneInCat = cat.lessons.filter(
                  (l) => progress.lessons[l.id]?.status === "completed",
                ).length;
                const earned = doneInCat === cat.lessons.length;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                    style={{
                      backgroundColor: earned
                        ? "rgba(16, 185, 129, 0.10)"
                        : "var(--card)",
                      border: `1px solid ${earned ? "rgba(16, 185, 129, 0.35)" : "var(--line)"}`,
                    }}
                  >
                    <div className="min-w-0">
                      <p
                        className="m-0 truncate text-[13px] font-semibold"
                        style={{ color: "var(--text)" }}
                      >
                        {cat.milestoneTitle}
                      </p>
                      <p
                        className="m-0 text-[11.5px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {cat.shortTitle} · {doneInCat}/{cat.lessons.length} complete
                      </p>
                    </div>
                    {earned ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        style={{ color: "#10B981" }}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--muted)" }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lesson-by-lesson audit table */}
          <div>
            <h3
              className="font-editorial m-0 mb-3 flex items-center gap-1.5 text-[14.5px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              <Calendar className="h-4 w-4" style={{ color: "var(--label)" }} aria-hidden="true" />
              Lesson-by-Lesson Record
            </h3>
            <div
              className="divide-y rounded-2xl overflow-hidden"
              style={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              {allLessons.map(({ lesson, category }) => {
                const rec = progress.lessons[lesson.id];
                const isDone = rec?.status === "completed";
                const isStarted = rec?.status === "in_progress";
                return (
                  <div
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] font-semibold uppercase"
                          style={{ color: "var(--label)" }}
                        >
                          {lesson.code}
                        </span>
                        <span
                          className="text-[11.5px]"
                          style={{ color: "var(--muted)" }}
                        >
                          {category.shortTitle}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLesson(lesson.id);
                        }}
                        className="mt-0.5 border-0 bg-transparent p-0 text-left text-[13.5px] font-semibold cursor-pointer hover:underline"
                        style={{ color: "var(--text)" }}
                      >
                        {lesson.title}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-[12px]">
                      {isDone ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold"
                          style={{
                            backgroundColor: "rgba(16, 185, 129, 0.14)",
                            color: "#10B981",
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Done · {formatDate(rec?.completedAt)}
                        </span>
                      ) : isStarted ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold"
                          style={{
                            backgroundColor: "rgba(56, 189, 248, 0.14)",
                            color: "var(--label)",
                          }}
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          In Progress
                        </span>
                      ) : (
                        <span style={{ color: "var(--muted)" }}>
                          Not started
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reserved webinars */}
          {reservedWebinars.length > 0 ? (
            <div>
              <h3
                className="font-editorial m-0 mb-2.5 flex items-center gap-1.5 text-[14.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                <Video className="h-4 w-4" style={{ color: "var(--label)" }} aria-hidden="true" />
                Saved Webinar Studio Seats
              </h3>
              <ul className="m-0 space-y-2 pl-0 list-none">
                {reservedWebinars.map((w) => (
                  <li
                    key={w.id}
                    className="rounded-xl px-4 py-2.5 text-[13.5px]"
                    style={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--line)",
                      color: "var(--text)",
                    }}
                  >
                    <span className="font-semibold">{w.title}</span>{" "}
                    <span style={{ color: "var(--muted)" }}>
                      · {w.dateLabel} ({w.timeEat})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
