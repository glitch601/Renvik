"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Lock,
  PlayCircle,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react";
import { dispatchNavigationStart } from "@/components/system-loader";
import {
  CRASH_COURSE_META,
  type AcademyWebinar,
} from "@/content/classes";
import type { CourseProgressSnapshot } from "@/lib/class-cookies";
import { writeReturnToCookie } from "@/lib/client-cookies";

interface WebinarsStudioClientProps {
  webinars: readonly AcademyWebinar[];
  isSignedIn: boolean;
  initialProgress: CourseProgressSnapshot | null;
}

export function WebinarsStudioClient({
  webinars,
  isSignedIn,
  initialProgress,
}: WebinarsStudioClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "live" | "replay">("all");
  const [progress, setProgress] = useState<CourseProgressSnapshot | null>(
    initialProgress,
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showLockModal, setShowLockModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(""), 3600);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const filtered = useMemo(() => {
    if (filter === "all") return webinars;
    return webinars.filter((w) => w.status === filter);
  }, [webinars, filter]);

  function handleRedirectToAuth(mode: "signin" | "signup") {
    // Direct students to their Student Portal (/dashboard) after auth
    writeReturnToCookie("/dashboard");
    dispatchNavigationStart();
    router.push(`/auth${mode === "signin" ? "#signin" : "#signup"}`);
  }

  async function handleToggleSeat(webinarId: string) {
    if (!isSignedIn) {
      setShowLockModal(true);
      return;
    }

    const reserved = Boolean(progress?.webinarIds.includes(webinarId));
    const action = reserved ? "cancel" : "reserve";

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
      if (action === "reserve") set.add(webinarId);
      else set.delete(webinarId);
      return { ...base, webinarIds: Array.from(set), cachedAt: Date.now() };
    });

    setSavingId(webinarId);
    try {
      const res = await fetch("/api/classes/webinars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webinarId, action }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        progress?: CourseProgressSnapshot;
      } | null;

      if (res.ok && data?.ok && data.progress) {
        setProgress(data.progress);
        setToastMessage(
          action === "reserve"
            ? "Webinar seat reserved and saved to your study record."
            : "Webinar reservation removed.",
        );
        if (action === "reserve") setExpandedId(webinarId);
      } else if (res.status === 401) {
        setShowLockModal(true);
      }
    } catch {
      setToastMessage("Could not sync reservation. Please retry.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section aria-label="Webinar sessions">
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-[360px] items-center gap-2.5 rounded-2xl px-4 py-3 text-[13px] font-medium shadow-xl"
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

      {/* Minimal Filter Row */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `All (${webinars.length})` },
            {
              id: "live",
              label: `Upcoming Live (${webinars.filter((w) => w.status === "live").length})`,
            },
            {
              id: "replay",
              label: `Replays (${webinars.filter((w) => w.status === "replay").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={
              filter === tab.id
                ? "btn-primary h-9 px-4 text-[13px]"
                : "btn-secondary h-9 px-4 text-[13px]"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((webinar) => {
          const isReserved = Boolean(
            isSignedIn && progress?.webinarIds.includes(webinar.id),
          );
          const seatsAdjusted = webinar.seatsTaken + (isReserved ? 1 : 0);
          const seatPercent = Math.min(
            100,
            Math.round((seatsAdjusted / webinar.seatsTotal) * 100),
          );
          const isExpanded = expandedId === webinar.id;

          return (
            <article
              key={webinar.id}
              className="glass-card flex flex-col overflow-hidden transition-colors hover:border-[var(--label)]"
            >
              <div className="relative h-[190px] w-full overflow-hidden">
                <Image
                  src={webinar.imageUrl}
                  alt={webinar.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,11,28,0.12) 0%, rgba(6,11,28,0.84) 100%)",
                  }}
                />
                <span
                  className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.06em] uppercase"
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

                <div className="absolute right-3 bottom-3 left-3">
                  <p className="m-0 text-[11px] font-semibold text-sky-300">
                    {webinar.categoryTag}
                  </p>
                  <p className="mt-0.5 mb-0 flex items-center gap-1.5 text-[11.5px] text-slate-200">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {webinar.dateLabel} · {webinar.timeEat}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2
                  className="font-editorial m-0 text-[17px] font-semibold leading-[1.35]"
                  style={{ color: "var(--text)" }}
                >
                  {webinar.title}
                </h2>
                <p
                  className="mt-1.5 mb-0 text-[12.5px] font-medium"
                  style={{ color: "var(--label)" }}
                >
                  {webinar.hostName}{" "}
                  <span style={{ color: "var(--muted)" }}>
                    · {webinar.hostRole}
                  </span>
                </p>
                <p
                  className="mt-2.5 mb-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  {webinar.briefIntro}
                </p>

                <div className="mt-4">
                  <div
                    className="flex items-center justify-between text-[11.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {seatsAdjusted}/{webinar.seatsTotal} enrolled
                    </span>
                    <span>{webinar.durationLabel}</span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--input)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${seatPercent}%`,
                        background: "linear-gradient(90deg, var(--p1), var(--p2))",
                      }}
                    />
                  </div>
                </div>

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

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  {isSignedIn ? (
                    <>
                      <button
                        type="button"
                        disabled={savingId === webinar.id}
                        onClick={() => void handleToggleSeat(webinar.id)}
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
                                ? "Saved"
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
                          setExpandedId(isExpanded ? null : webinar.id)
                        }
                        className="btn-secondary h-9 px-3 text-[12.5px]"
                      >
                        {isExpanded ? "Hide" : "Agenda"}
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
                      <span>Sign in to reserve</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {showLockModal && !isSignedIn ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="webinar-lock-title"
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
            className="glass-card relative w-full max-w-[440px] p-6 text-center sm:p-8"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
          >
            <button
              type="button"
              onClick={() => setShowLockModal(false)}
              aria-label="Close sign in dialog"
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border bg-transparent"
              style={{ borderColor: "var(--line)", color: "var(--muted)" }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h2
              id="webinar-lock-title"
              className="font-editorial m-0 text-[21px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              Sign in to reserve your seat
            </h2>
            <p
              className="mt-2 mb-6 text-[13.5px] leading-[1.6]"
              style={{ color: "var(--muted)" }}
            >
              Create a free account or sign in to unlock full session agendas,
              live room briefings, and replay bookmarks.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleRedirectToAuth("signup")}
                className="btn-primary h-10 w-full text-[13.5px]"
              >
                Create Free Account
              </button>
              <button
                type="button"
                onClick={() => handleRedirectToAuth("signin")}
                className="btn-secondary h-10 w-full text-[13.5px]"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
