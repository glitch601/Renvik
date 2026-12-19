"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Info,
  MapPin,
  Megaphone,
  Send,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  PublicContactChannel,
  PublicManagedCourse,
  PublicManagedEvent,
  PublicSystemSetting,
  PublicTelegramCommunity,
} from "@/lib/academy-content";
import { EventImageGallery } from "@/components/event-image-gallery";
import { PublicContactSocialsStrip } from "@/components/contact-socials-section";

interface ClientDashboardHubProps {
  brandName: string;
  displayName: string;
  isAdmin: boolean;
  revokedOldestSession: boolean;
  courseStarted: boolean;
  completedLessons: number;
  totalLessons: number;
  coursePercent: number;
  communities: readonly PublicTelegramCommunity[];
  contactChannels?: readonly PublicContactChannel[];
  events: readonly PublicManagedEvent[];
  courses: readonly PublicManagedCourse[];
  settings: PublicSystemSetting;
}

type DashboardStage = "landing" | "paths";

export function ClientDashboardHub({
  brandName,
  displayName,
  isAdmin,
  revokedOldestSession,
  courseStarted,
  completedLessons,
  totalLessons,
  coursePercent,
  communities,
  contactChannels = [],
  events,
  courses,
  settings,
}: ClientDashboardHubProps) {
  // Landing page appears immediately first before the user chooses their trading path
  const [stage, setStage] = useState<DashboardStage>("landing");
  const [communityFilter, setCommunityFilter] = useState<string>("All");
  const [selectedPathFocus, setSelectedPathFocus] = useState<
    "all" | "courses" | "events" | "programs"
  >("all");

  const communityCategories = useMemo(() => {
    const unique = Array.from(new Set(communities.map((c) => c.category)));
    return ["All", ...unique];
  }, [communities]);

  const filteredCommunities = useMemo(() => {
    if (communityFilter === "All") return communities;
    return communities.filter((c) => c.category === communityFilter);
  }, [communities, communityFilter]);

  const primaryCommunity =
    communities.find((c) => c.isPrimary) ?? communities[0] ?? null;

  const primaryTelegramHref =
    primaryCommunity?.inviteUrl || settings.primaryTelegramUrl;

  function openPathExplorer(
    focus: "all" | "courses" | "events" | "programs" = "all",
  ) {
    setSelectedPathFocus(focus);
    setStage("paths");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
      {/* Security notice when 6-device cap rotated oldest session */}
      {revokedOldestSession ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-[13.5px]"
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--line)",
            color: "var(--status)",
          }}
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="m-0">
            You reached the 6 active devices limit for this account. Your oldest
            device session was automatically signed out for security.
          </p>
        </div>
      ) : null}

      {/* Admin-Controlled Live Announcement Banner */}
      {settings.announcementEnabled && settings.announcementText ? (
        <div
          className="mb-5 flex flex-col justify-between gap-2.5 rounded-2xl px-4 py-3 sm:flex-row sm:items-center"
          style={{
            backgroundColor: "rgba(14, 165, 233, 0.12)",
            border: "1px solid rgba(56, 189, 248, 0.34)",
          }}
        >
          <div className="flex items-start gap-2.5 text-[13px] font-medium sm:items-center">
            <Megaphone
              className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
              style={{ color: "var(--label)" }}
              aria-hidden="true"
            />
            <span style={{ color: "var(--text)" }}>
              {settings.announcementText}
            </span>
          </div>
          {settings.announcementLink ? (
            settings.announcementLink.startsWith("https://") ? (
              <a
                href={settings.announcementLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-bold no-underline hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Open Update</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={settings.announcementLink}
                className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-bold no-underline hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Explore Now</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )
          ) : null}
        </div>
      ) : null}

      {/* Top Welcome Bar + Stage Toggle */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Client Dashboard &bull; {brandName}
            </span>
            {settings.admissionsOpen ? (
              <span
                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                style={{
                  backgroundColor: "rgba(16, 185, 129, 0.14)",
                  color: "#34D399",
                }}
              >
                Community Active
              </span>
            ) : null}
          </div>
          <h1
            className="font-heading mt-1 mb-0 text-[24px] font-extrabold tracking-[-0.02em] sm:text-[28px]"
            style={{ color: "var(--text)" }}
          >
            Welcome, {displayName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Fast Stage Switcher: Landing Overview First vs. Choose Trading Paths */}
          <div
            className="inline-flex rounded-xl p-1"
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--line)",
            }}
            role="tablist"
            aria-label="Dashboard views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={stage === "landing"}
              onClick={() => setStage("landing")}
              className="cursor-pointer rounded-lg border-0 px-3 py-1.5 text-[12.5px] font-semibold transition-all"
              style={{
                background:
                  stage === "landing"
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "transparent",
                color: stage === "landing" ? "#FFFFFF" : "var(--muted)",
              }}
            >
              Landing Home
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={stage === "paths"}
              onClick={() => setStage("paths")}
              className="cursor-pointer rounded-lg border-0 px-3 py-1.5 text-[12.5px] font-semibold transition-all"
              style={{
                background:
                  stage === "paths"
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "transparent",
                color: stage === "paths" ? "#FFFFFF" : "var(--muted)",
              }}
            >
              Choose Your Path
            </button>
          </div>

          {isAdmin ? (
            <Link
              href="/admin"
              className="btn-secondary h-9 px-3.5 text-[12.5px] no-underline"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Console
            </Link>
          ) : null}
        </div>
      </div>

      {/* ====================================================================
          STAGE 1: FAST CLIENT LANDING PAGE (APPEARS FIRST BEFORE PATHS)
      ==================================================================== */}
      {stage === "landing" ? (
        <div className="mt-6 space-y-8">
          {/* Hero Welcome Gateway */}
          <section
            aria-label="Client dashboard landing overview"
            className="glass-card relative overflow-hidden p-6 sm:p-8 lg:p-10"
            style={{
              backgroundImage:
                "radial-gradient(520px 300px at 92% 14%, var(--glow), transparent 70%)",
            }}
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.14em] uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Step 1 · Academy Overview &amp; Community Gateway
                </span>

                <h2
                  className="font-heading mt-3.5 mb-0 font-extrabold tracking-[-0.03em]"
                  style={{
                    color: "var(--text)",
                    fontSize: "clamp(24px, 3vw, 38px)",
                    lineHeight: 1.12,
                  }}
                >
                  {settings.dashboardHeadline}
                </h2>

                <p
                  className="mt-3 mb-0 max-w-[62ch] text-[14.5px] leading-[1.68]"
                  style={{ color: "var(--muted)" }}
                >
                  {settings.dashboardSubheadline}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openPathExplorer("all")}
                    className="btn-primary h-11 px-5 text-[14px]"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>Choose Your Trading Path</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {primaryTelegramHref ? (
                    <a
                      href={primaryTelegramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary h-11 px-5 text-[14px] no-underline"
                    >
                      <Send
                        className="h-4 w-4"
                        style={{ color: "var(--label)" }}
                        aria-hidden="true"
                      />
                      <span>Join Main Telegram Community</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}

                  <Link
                    href="/classes"
                    className="btn-secondary h-11 px-5 text-[14px] no-underline"
                  >
                    {courseStarted ? "Resume Crash Course" : "Start Crash Course"}
                  </Link>
                </div>
              </div>

              {/* Right Quick Status & Journey Card */}
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
                <div
                  className="rounded-2xl p-4 sm:col-span-2"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      Crash Course Progress
                    </span>
                    <span
                      className="text-[12.5px] font-extrabold"
                      style={{ color: "var(--text)" }}
                    >
                      {coursePercent}% ({completedLessons}/{totalLessons})
                    </span>
                  </div>
                  <div
                    className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "rgba(120, 150, 210, 0.16)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(coursePercent, courseStarted ? 6 : 0)}%`,
                        background:
                          "linear-gradient(90deg, var(--p1), var(--p2))",
                      }}
                    />
                  </div>
                  <p
                    className="mt-2 mb-0 text-[12px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {courseStarted
                      ? "Your modules and study record are synced across devices."
                      : "5 foundational modules unlocked — start anytime from your path hub."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openPathExplorer("courses")}
                  className="cursor-pointer rounded-2xl p-4 text-left transition-colors hover:border-[var(--label)]"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p
                    className="font-heading m-0 text-[22px] font-extrabold"
                    style={{ color: "var(--label)" }}
                  >
                    {courses.length + 1} Tracks
                  </p>
                  <p
                    className="mt-1 mb-0 text-[12px] font-semibold"
                    style={{ color: "var(--muted)" }}
                  >
                    Crash Course + Admin Courses
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openPathExplorer("events")}
                  className="cursor-pointer rounded-2xl p-4 text-left transition-colors hover:border-[var(--label)]"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p
                    className="font-heading m-0 text-[22px] font-extrabold"
                    style={{ color: "var(--status)" }}
                  >
                    {events.length} Live
                  </p>
                  <p
                    className="mt-1 mb-0 text-[12px] font-semibold"
                    style={{ color: "var(--muted)" }}
                  >
                    Upcoming Events &amp; Clinics
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* Official Telegram Trading Communities (Admin-Controlled) */}
          <section aria-labelledby="dashboard-telegram-heading">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p
                  className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Trading Communities on Telegram
                </p>
                <h2
                  id="dashboard-telegram-heading"
                  className="font-heading mt-1.5 mb-0 text-[22px] font-extrabold tracking-[-0.02em]"
                  style={{ color: "var(--text)" }}
                >
                  Connect With Verified Community Channels
                </h2>
                <p
                  className="mt-1 mb-0 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  Managed directly by the academy admin for new events, study
                  cohorts, and course announcements.
                </p>
              </div>

              {communityCategories.length > 2 ? (
                <div className="flex flex-wrap gap-1.5">
                  {communityCategories.map((cat) => {
                    const active = communityFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCommunityFilter(cat)}
                        className="cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors"
                        style={{
                          background: active
                            ? "linear-gradient(90deg, var(--p1), var(--p2))"
                            : "var(--card)",
                          color: active ? "#FFFFFF" : "var(--muted)",
                          border: active
                            ? "1px solid transparent"
                            : "1px solid var(--line)",
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {filteredCommunities.length === 0 ? (
              <div
                className="glass-card mt-4 p-6 text-[13.5px]"
                style={{ color: "var(--muted)" }}
              >
                No Telegram communities are published yet. Check back soon for
                official community links.
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {filteredCommunities.map((community) => (
                  <article
                    key={community.id}
                    className="glass-card flex flex-col justify-between p-5 transition-colors hover:border-[var(--label)]"
                    style={
                      community.isPrimary
                        ? {
                            borderColor: "rgba(56, 189, 248, 0.45)",
                          }
                        : undefined
                    }
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                          style={{
                            backgroundColor: "rgba(14, 165, 233, 0.14)",
                            color: "var(--label)",
                          }}
                        >
                          {community.category}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold"
                          style={{ color: "var(--muted)" }}
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {community.memberLabel}
                        </span>
                      </div>

                      <h3
                        className="font-heading mt-3 mb-0.5 text-[16px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {community.name}
                      </h3>
                      <p
                        className="m-0 text-[12px] font-semibold"
                        style={{ color: "var(--label)" }}
                      >
                        {community.handle}
                      </p>
                      <p
                        className="mt-2 mb-0 text-[13px] leading-[1.55]"
                        style={{ color: "var(--muted)" }}
                      >
                        {community.description}
                      </p>
                    </div>

                    <a
                      href={community.inviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        community.isPrimary
                          ? "btn-primary mt-4 h-9 w-full text-[12.5px] no-underline"
                          : "btn-secondary mt-4 h-9 w-full text-[12.5px] no-underline"
                      }
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Join on Telegram</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Fast Preview of Paths Before Choosing */}
          <section aria-labelledby="quick-paths-heading">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p
                  className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  Step 2 · Choose Your Direction
                </p>
                <h2
                  id="quick-paths-heading"
                  className="font-heading mt-1.5 mb-0 text-[22px] font-extrabold tracking-[-0.02em]"
                  style={{ color: "var(--text)" }}
                >
                  Ready to Choose a Path in the Trading Community?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openPathExplorer("all")}
                className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13.5px] font-semibold hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Open Full Path Selector</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="glass-card flex flex-col justify-between p-5">
                <div>
                  <Bookmark
                    className="h-5 w-5"
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                  <h3
                    className="font-heading mt-3 mb-1.5 text-[17px] font-bold"
                    style={{ color: "var(--text)" }}
                  >
                    Classes &amp; New Courses
                  </h3>
                  <p
                    className="m-0 text-[13.5px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    Start the 5-module Trading Industry Crash Course plus{" "}
                    {courses.length} admin-published specialization courses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPathExplorer("courses")}
                  className="btn-secondary mt-4 h-9 w-full text-[13px]"
                >
                  Explore Course Paths
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="glass-card flex flex-col justify-between p-5">
                <div>
                  <Calendar
                    className="h-5 w-5"
                    style={{ color: "var(--status)" }}
                    aria-hidden="true"
                  />
                  <h3
                    className="font-heading mt-3 mb-1.5 text-[17px] font-bold"
                    style={{ color: "var(--text)" }}
                  >
                    Events &amp; Nairobi Workshops
                  </h3>
                  <p
                    className="m-0 text-[13.5px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    Browse {events.length} active events, live Q&amp;A clinics,
                    and regional community networking sessions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPathExplorer("events")}
                  className="btn-secondary mt-4 h-9 w-full text-[13px]"
                >
                  Explore Events Path
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="glass-card flex flex-col justify-between p-5">
                <div>
                  <GraduationCap
                    className="h-5 w-5 text-[#34D399]"
                    aria-hidden="true"
                  />
                  <h3
                    className="font-heading mt-3 mb-1.5 text-[17px] font-bold"
                    style={{ color: "var(--text)" }}
                  >
                    Structured Multi-Week Programs
                  </h3>
                  <p
                    className="m-0 text-[13.5px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    Follow guided 4–12 week tracks for market structure,
                    journaling, and prop-firm evaluation readiness.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPathExplorer("programs")}
                  className="btn-secondary mt-4 h-9 w-full text-[13px]"
                >
                  Explore Programs Path
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* ====================================================================
           STAGE 2: CHOOSE YOUR PATH IN THE TRADING COMMUNITY
        ==================================================================== */
        <div className="mt-6 space-y-8">
          {/* Path Filter Bar */}
          <div className="glass-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Trading Community Paths
              </p>
              <h2
                className="font-heading mt-1 mb-0 text-[20px] font-extrabold"
                style={{ color: "var(--text)" }}
              >
                Select the Path You Want to Pursue
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All Paths" },
                  { id: "courses", label: "Courses & Classes" },
                  { id: "events", label: "Upcoming Events" },
                  { id: "programs", label: "Guided Programs" },
                ] as const
              ).map((item) => {
                const active = selectedPathFocus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPathFocus(item.id)}
                    className="cursor-pointer rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-all"
                    style={{
                      background: active
                        ? "linear-gradient(90deg, var(--p1), var(--p2))"
                        : "var(--input)",
                      color: active ? "#FFFFFF" : "var(--muted)",
                      border: active
                        ? "1px solid transparent"
                        : "1px solid var(--line)",
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Academy Destinations */}
          {selectedPathFocus === "all" || selectedPathFocus === "programs" ? (
            <section
              aria-label="Core academy paths"
              className="grid gap-5 md:grid-cols-3"
            >
              {[
                {
                  title: "Classes & Crash Course",
                  description: courseStarted
                    ? `Trading Industry Crash Course: ${completedLessons}/${totalLessons} lessons complete (${coursePercent}%). Resume modules & live webinars.`
                    : "Start the 5-module Trading Industry Crash Course (Basics, Prop Firms, Funded Accounts, Mechanics & Tools) and Webinar Studio.",
                  href: "/classes",
                  icon: Bookmark,
                  badge: courseStarted
                    ? `${coursePercent}% Complete`
                    : "Unlocked · Start Now",
                },
                {
                  title: "Events Portfolio",
                  description:
                    "Upcoming trading events in Nairobi, regional meetups, and live online Q&A workshops.",
                  href: "/events",
                  icon: Calendar,
                  badge: `${events.length} Upcoming`,
                },
                {
                  title: "Flagship Programs",
                  description:
                    "Guided multi-week tracks focused on journaling, position sizing, and prop-firm readiness.",
                  href: "/programs",
                  icon: GraduationCap,
                  badge: "3 Guided Tracks",
                },
              ].map(({ title, description, href, icon: Icon, badge }) => (
                <Link
                  key={title}
                  href={href}
                  className="glass-card block p-6 no-underline transition-colors hover:border-[var(--label)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon
                      className="h-5 w-5"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: "rgba(56, 189, 248, 0.14)",
                        color: "var(--label)",
                      }}
                    >
                      {badge}
                    </span>
                  </div>
                  <h3
                    className="font-heading mt-4 mb-1.5 text-[18px] font-bold"
                    style={{ color: "var(--text)" }}
                  >
                    {title}
                  </h3>
                  <p
                    className="m-0 text-[14px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    {description}
                  </p>
                </Link>
              ))}
            </section>
          ) : null}

          {/* Admin-Added Courses & Learning Tracks */}
          {selectedPathFocus === "all" || selectedPathFocus === "courses" ? (
            <section aria-labelledby="managed-courses-heading">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--label)" }}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Courses &amp; Specializations
                  </p>
                  <h3
                    id="managed-courses-heading"
                    className="font-heading mt-1 mb-0 text-[21px] font-extrabold"
                    style={{ color: "var(--text)" }}
                  >
                    Additional Academy Courses Published by Admin
                  </h3>
                </div>
                <Link
                  href="/classes"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold no-underline hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  Open Classes Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {courses.length === 0 ? (
                <div
                  className="glass-card mt-4 p-6 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  Start with the{" "}
                  <Link
                    href="/classes"
                    className="font-semibold"
                    style={{ color: "var(--label)" }}
                  >
                    Trading Industry Crash Course
                  </Link>{" "}
                  while new specialization courses are being prepared.
                </div>
              ) : (
                <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => (
                    <article
                      key={course.id}
                      className="glass-card flex flex-col overflow-hidden"
                    >
                      <div className="relative h-[170px] w-full overflow-hidden">
                        <Image
                          src={course.imageUrl}
                          alt={course.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 380px"
                          className="object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(6,11,28,0.88) 0%, rgba(6,11,28,0.2) 60%, transparent 100%)",
                          }}
                        />
                        <span
                          className="absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[10.5px] font-bold uppercase text-[#F1F5FF]"
                          style={{
                            backgroundColor: "rgba(6, 11, 28, 0.8)",
                            border: "1px solid rgba(120, 150, 210, 0.3)",
                          }}
                        >
                          {course.code}
                        </span>
                        <span
                          className="absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[10.5px] font-bold text-[#F1F5FF]"
                          style={{
                            background:
                              "linear-gradient(90deg, var(--p1), var(--p2))",
                          }}
                        >
                          {course.level}
                        </span>
                        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-[11.5px] font-medium text-[#E2E8F0]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                            {course.duration}
                          </span>
                          <span>{course.format}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p
                            className="m-0 text-[10.5px] font-bold tracking-[0.12em] uppercase"
                            style={{ color: "var(--label)" }}
                          >
                            {course.category}
                          </p>
                          <h4
                            className="font-heading mt-1 mb-1.5 text-[17px] font-bold"
                            style={{ color: "var(--text)" }}
                          >
                            {course.title}
                          </h4>
                          <p
                            className="m-0 text-[13px] leading-[1.55]"
                            style={{ color: "var(--muted)" }}
                          >
                            {course.summary}
                          </p>

                          {course.outcomes.length > 0 ? (
                            <ul className="mt-3 mb-0 list-none space-y-1.5 p-0">
                              {course.outcomes.slice(0, 3).map((outcome) => (
                                <li
                                  key={outcome}
                                  className="flex items-start gap-2 text-[12.5px]"
                                  style={{ color: "var(--text)" }}
                                >
                                  <CheckCircle2
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                    style={{ color: "var(--label)" }}
                                  />
                                  <span>{outcome}</span>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>

                        <div
                          className="mt-4 flex flex-wrap gap-2 pt-4"
                          style={{ borderTop: "1px solid var(--line)" }}
                        >
                          {course.targetUrl.startsWith("https://") ? (
                            <a
                              href={course.targetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
                            >
                              <span>Start Course</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <Link
                              href={course.targetUrl}
                              className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
                            >
                              <span>Open Course</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          {course.telegramUrl ? (
                            <a
                              href={course.telegramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary h-9 px-3 text-[12.5px] no-underline"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Study Group</span>
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* Admin-Added Upcoming Events */}
          {selectedPathFocus === "all" || selectedPathFocus === "events" ? (
            <section aria-labelledby="managed-events-heading">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p
                    className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--status)" }}
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Upcoming Community Events
                  </p>
                  <h3
                    id="managed-events-heading"
                    className="font-heading mt-1 mb-0 text-[21px] font-extrabold"
                    style={{ color: "var(--text)" }}
                  >
                    Live Workshops &amp; Meetups Published by Admin
                  </h3>
                </div>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold no-underline hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  Full Events Portfolio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {events.length === 0 ? (
                <div
                  className="glass-card mt-4 p-6 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  No upcoming events posted yet. Join the Events Telegram
                  channel to get notified first.
                </div>
              ) : (
                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  {events.map((ev) => (
                    <article
                      key={ev.id}
                      className="glass-card flex flex-col overflow-hidden sm:flex-row"
                    >
                      <EventImageGallery
                        title={ev.title}
                        badge={ev.badge}
                        coverUrl={ev.imageUrl}
                        galleryImages={ev.galleryImages}
                        className="relative min-h-[180px] w-full shrink-0 sm:w-[40%]"
                        sizes="(max-width: 640px) 100vw, 240px"
                      />

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p
                            className="m-0 text-[11px] font-bold uppercase"
                            style={{ color: "var(--label)" }}
                          >
                            {ev.category} &bull; {ev.attendance}
                          </p>
                          <h4
                            className="font-heading mt-1 mb-1.5 text-[17px] font-bold"
                            style={{ color: "var(--text)" }}
                          >
                            {ev.title}
                          </h4>
                          <p
                            className="m-0 flex items-center gap-1.5 text-[12.5px] font-medium"
                            style={{ color: "var(--text)" }}
                          >
                            <Clock
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--status)" }}
                            />
                            <span>{ev.schedule}</span>
                          </p>
                          <p
                            className="mt-1 mb-0 flex items-center gap-1.5 text-[12.5px]"
                            style={{ color: "var(--muted)" }}
                          >
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--label)" }}
                            />
                            <span>{ev.venue}</span>
                          </p>
                          <p
                            className="mt-2.5 mb-0 text-[13px] leading-[1.55]"
                            style={{ color: "var(--muted)" }}
                          >
                            {ev.summary}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {ev.registrationUrl ? (
                            ev.registrationUrl.startsWith("https://") ? (
                              <a
                                href={ev.registrationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary h-9 px-3.5 text-[12.5px] no-underline"
                              >
                                Reserve Seat
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              <Link
                                href={ev.registrationUrl}
                                className="btn-primary h-9 px-3.5 text-[12.5px] no-underline"
                              >
                                View Event
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            )
                          ) : null}
                          {ev.telegramUrl ? (
                            <a
                              href={ev.telegramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary h-9 px-3.5 text-[12.5px] no-underline"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Telegram Alerts
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}
        </div>
      )}

      {contactChannels.length > 0 ? (
        <div className="mt-10">
          <PublicContactSocialsStrip
            channels={contactChannels}
            sectionId="dashboard-contacts"
          />
        </div>
      ) : null}

      <p
        className="mt-10 text-[12.5px]"
        style={{ color: "var(--muted)" }}
      >
        Educational platform only — {brandName} does not provide trade signals
        or financial advice. Trading carries a high risk of loss.
      </p>
    </main>
  );
}
