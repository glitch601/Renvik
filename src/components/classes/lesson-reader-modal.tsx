"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  Lock,
  LockOpen,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CourseCategoryMeta,
  FullCourseLesson,
  PublicCourseLesson,
} from "@/content/classes";
import type { LessonProgressRecord } from "@/lib/class-cookies";

type AnyLesson = FullCourseLesson | PublicCourseLesson;

function isFullLesson(lesson: AnyLesson): lesson is FullCourseLesson {
  return "sections" in lesson && Array.isArray(lesson.sections);
}

interface LessonReaderModalProps {
  lesson: AnyLesson;
  category: CourseCategoryMeta;
  isSignedIn: boolean;
  record?: LessonProgressRecord;
  isSaving: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onNavigate: (direction: "prev" | "next") => void;
  onComplete: (lessonId: string) => void;
  onReopen: (lessonId: string) => void;
  onRequestAuth: (mode: "signin" | "signup") => void;
}

export function LessonReaderModal({
  lesson,
  category,
  isSignedIn,
  record,
  isSaving,
  hasPrev,
  hasNext,
  onClose,
  onNavigate,
  onComplete,
  onReopen,
  onRequestAuth,
}: LessonReaderModalProps) {
  const [revealedLessonId, setRevealedLessonId] = useState<string | null>(null);
  const revealAnswer = revealedLessonId === lesson.id;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isCompleted = record?.status === "completed";
  const full = isSignedIn && isFullLesson(lesson) ? lesson : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-modal-title"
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
        className="glass-card relative flex max-h-[90dvh] w-full max-w-[780px] flex-col overflow-hidden"
        style={{
          backgroundColor: "var(--bg)",
          borderColor: "var(--line)",
        }}
      >
        {/* Top bar */}
        <div
          className="flex items-start justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase"
                style={{
                  backgroundColor: "rgba(56, 189, 248, 0.14)",
                  color: "var(--label)",
                }}
              >
                {category.code} · {lesson.code}
              </span>
              <span
                className="inline-flex items-center gap-1 text-[12px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {lesson.durationMinutes} min read
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: isSignedIn
                    ? "rgba(16, 185, 129, 0.14)"
                    : "rgba(251, 191, 36, 0.14)",
                  color: isSignedIn ? "#10B981" : "var(--status)",
                }}
              >
                {isSignedIn ? (
                  <>
                    <LockOpen className="h-3 w-3" aria-hidden="true" />
                    Unlocked Lesson
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Read-Only Intro
                  </>
                )}
              </span>
            </div>
            <h2
              id="lesson-modal-title"
              className="font-editorial mt-2 mb-0 text-[20px] font-semibold tracking-[-0.02em] sm:text-[22px]"
              style={{ color: "var(--text)" }}
            >
              {lesson.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson panel"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-transparent cursor-pointer transition-colors hover:border-[var(--label)]"
            style={{ borderColor: "var(--line)", color: "var(--muted)" }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {/* Learning objective box */}
          <div
            className="rounded-2xl p-4"
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            <p
              className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase"
              style={{ color: "var(--label)" }}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Learning Objective
            </p>
            <p
              className="mt-1.5 mb-0 text-[14px] leading-[1.55]"
              style={{ color: "var(--text)" }}
            >
              {lesson.objective}
            </p>
          </div>

          {full ? (
            <div className="mt-6 space-y-6">
              {full.sections.map((section) => (
                <section key={section.heading} className="space-y-2.5">
                  <h3
                    className="font-editorial m-0 text-[16.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {section.heading}
                  </h3>
                  <p
                    className="m-0 text-[14.5px] leading-[1.68]"
                    style={{ color: "var(--muted)" }}
                  >
                    {section.body}
                  </p>
                  {section.bullets && section.bullets.length > 0 ? (
                    <ul className="mt-2.5 mb-0 space-y-2 pl-5">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="text-[14px] leading-[1.6]"
                          style={{ color: "var(--text)" }}
                        >
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              {/* Worked example / formula callout */}
              <div
                className="rounded-2xl p-4 sm:p-5"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(14,165,233,0.10), rgba(37,99,235,0.08))",
                  border: "1px solid rgba(56, 189, 248, 0.30)",
                }}
              >
                <p
                  className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  {full.practicalExample.label}
                </p>
                <h4
                  className="font-editorial mt-1.5 mb-1.5 text-[15.5px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {full.practicalExample.title}
                </h4>
                <p
                  className="m-0 text-[14px] leading-[1.65]"
                  style={{ color: "var(--text)" }}
                >
                  {full.practicalExample.content}
                </p>
              </div>

              {/* Key takeaways */}
              <div
                className="rounded-2xl p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--line)",
                }}
              >
                <p
                  className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: "#10B981" }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Key Takeaways for Your Study Record
                </p>
                <ul className="mt-2.5 mb-0 space-y-2 pl-0 list-none">
                  {full.keyTakeaways.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.55]"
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

              {/* Interactive Self-check */}
              <div
                className="rounded-2xl p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className="m-0 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                      style={{ color: "var(--status)" }}
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Quick Knowledge Check
                    </p>
                    <p
                      className="mt-1.5 mb-0 text-[14px] font-medium"
                      style={{ color: "var(--text)" }}
                    >
                      {full.selfCheckQuestion.prompt}
                    </p>
                  </div>
                </div>

                {revealAnswer ? (
                  <p
                    className="mt-3 mb-0 rounded-xl p-3 text-[13.5px] leading-[1.55]"
                    style={{
                      backgroundColor: "rgba(16, 185, 129, 0.10)",
                      border: "1px solid rgba(16, 185, 129, 0.28)",
                      color: "var(--text)",
                    }}
                  >
                    <strong style={{ color: "#10B981" }}>Answer: </strong>
                    {full.selfCheckQuestion.answer}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealedLessonId(lesson.id)}
                    className="btn-secondary mt-3 h-8 px-3.5 text-[12.5px]"
                  >
                    Reveal Answer
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Locked / Signed-out Read-only Preview */
            <div className="mt-6 space-y-5">
              <div>
                <p
                  className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: "var(--muted)" }}
                >
                  Topic Brief Intro (Read-Only)
                </p>
                <p
                  className="mt-2 mb-0 text-[15px] leading-[1.68]"
                  style={{ color: "var(--text)" }}
                >
                  {lesson.briefIntro}
                </p>
              </div>

              <div
                className="rounded-2xl p-5 text-center sm:p-6"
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
                  className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Sign In to Unlock Full Lesson &amp; Progress Tracking
                </h3>
                <p
                  className="mx-auto mt-0 mb-5 max-w-[460px] text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  Create a free student account or sign in to open this lock,
                  read the complete breakdown with worked examples, check your
                  knowledge, and track your learning milestones.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onRequestAuth("signup")}
                    className="btn-primary h-10 px-5 text-[13.5px]"
                  >
                    Create Free Account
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
        </div>

        {/* Footer controls */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7"
          style={{
            borderTop: "1px solid var(--line)",
            backgroundColor: "var(--card)",
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => onNavigate("prev")}
              className="btn-secondary h-9 px-3 text-[13px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => onNavigate("next")}
              className="btn-secondary h-9 px-3 text-[13px]"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {isSignedIn ? (
            <div className="flex flex-wrap items-center gap-2">
              {isCompleted ? (
                <>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold"
                    style={{
                      backgroundColor: "rgba(16, 185, 129, 0.14)",
                      color: "#10B981",
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Lesson Completed
                  </span>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onReopen(lesson.id)}
                    className="btn-secondary h-9 px-3 text-[12.5px]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark In Progress</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onComplete(lesson.id)}
                  className="btn-primary h-9 px-4 text-[13px]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSaving
                      ? "Saving..."
                      : hasNext
                        ? "Mark Complete & Continue"
                        : "Complete Final Lesson"}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>
              Read-only preview · Free account unlocks full course
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
