"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bookmark,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Layers,
  LayoutDashboard,
  Lock,
  MapPin,
  Megaphone,
  Printer,
  Send,
  Share2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import {
  ADVANCED_MODULE_PRICE_USD,
  COURSE_STUDY_RESOURCES,
  FULL_COURSE_CATEGORIES,
  type CourseCategoryId,
} from "@/content/classes";
import type {
  PublicContactChannel,
  PublicManagedCourse,
  PublicManagedEvent,
  PublicSystemSetting,
  PublicTelegramCommunity,
} from "@/lib/academy-content";
import { EventImageGallery } from "@/components/event-image-gallery";
import { PublicContactSocialsStrip } from "@/components/contact-socials-section";
import { BillingReceiptsPanel } from "@/components/dashboard/billing-receipts-panel";
import {
  PortalShell,
  type PortalNavGroup,
} from "@/components/portal/portal-shell";

interface ClientDashboardHubProps {
  brandName: string;
  displayName: string;
  email: string;
  isAdmin: boolean;
  revokedOldestSession: boolean;
  courseStarted: boolean;
  completedLessons: number;
  totalLessons: number;
  coursePercent: number;
  completedLessonIds?: readonly string[];
  courseCompletedAt?: string | null;
  initialSection?: string;
  communities: readonly PublicTelegramCommunity[];
  contactChannels?: readonly PublicContactChannel[];
  events: readonly PublicManagedEvent[];
  courses: readonly PublicManagedCourse[];
  settings: PublicSystemSetting;
}

type StudentSection =
  | "overview"
  | "courses"
  | "resources"
  | "certificate"
  | "billing"
  | "events"
  | "telegram"
  | "contacts"
  | "classes-link"
  | "events-link"
  | "programs-link"
  | "admin-link"
  | `mod-${CourseCategoryId}`;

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

export function ClientDashboardHub({
  brandName,
  displayName,
  email,
  isAdmin,
  revokedOldestSession,
  courseStarted,
  completedLessons,
  totalLessons,
  coursePercent,
  completedLessonIds = [],
  courseCompletedAt = null,
  initialSection,
  communities,
  contactChannels = [],
  events,
  courses,
  settings,
}: ClientDashboardHubProps) {
  const validInitialSection: StudentSection =
    initialSection === "resources" ||
    initialSection === "certificate" ||
    initialSection === "billing" ||
    initialSection === "courses" ||
    initialSection === "events" ||
    initialSection === "telegram" ||
    initialSection === "contacts"
      ? initialSection
      : "overview";
  const [activeSection, setActiveSection] =
    useState<StudentSection>(validInitialSection);
  const [communityFilter, setCommunityFilter] = useState<string>("All");
  const [resourceFilter, setResourceFilter] = useState<string>("All");
  const completedIdSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );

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

  const navGroups: PortalNavGroup<StudentSection>[] = [
    {
      group: "Learning",
      items: [
        {
          id: "overview",
          label: "Student Overview",
          description:
            "Academy overview, learning progress, and quick community actions",
          icon: LayoutDashboard,
        },
        {
          id: "courses",
          label: "Courses & Paths",
          description:
            "All 8 course modules (free core & $2 USD advanced), notes, and tracks",
          icon: BookOpen,
          badge: FULL_COURSE_CATEGORIES.length + courses.length,
        },
        {
          id: "resources",
          label: "Trading Notes & Charts",
          description:
            "Study notes, FX session maps, drawdown tables & research paper digests",
          icon: FileText,
          badge: COURSE_STUDY_RESOURCES.length,
        },
        {
          id: "certificate",
          label: "Progress & Certificate",
          description:
            "Track module mastery, performance & download your Award Certificate",
          icon: Award,
          badgeLabel: coursePercent >= 100 ? "Earned" : `${coursePercent}%`,
        },
        {
          id: "billing",
          label: "Billing & Receipts",
          description:
            "View unlocked paid courses, mentorship plans, and verified receipts",
          icon: CreditCard,
        },
        {
          id: "events",
          label: "Events & Meetups",
          description:
            "Upcoming global hybrid summits, live clinics, and workshops",
          icon: Calendar,
          badge: events.length,
        },
      ],
    },
    {
      group: "Course Modules (Free Core)",
      items: FULL_COURSE_CATEGORIES.filter((cat) => !cat.isPaid).map((cat) => {
        const done = cat.lessons.filter((l) => completedIdSet.has(l.id)).length;
        return {
          id: `mod-${cat.id}` as StudentSection,
          label: `${cat.moduleNumber}. ${cat.shortTitle}`,
          description: cat.briefSummary,
          icon: MODULE_ICONS[cat.id],
          badgeLabel: `${done}/${cat.lessons.length}`,
          href: `/classes/crash-course/${cat.id}`,
        };
      }),
    },
    {
      group: `Advanced Modules ($${ADVANCED_MODULE_PRICE_USD} USD)`,
      items: FULL_COURSE_CATEGORIES.filter((cat) => cat.isPaid).map((cat) => ({
        id: `mod-${cat.id}` as StudentSection,
        label: `${cat.moduleNumber}. ${cat.shortTitle}`,
        description: cat.briefSummary,
        icon: MODULE_ICONS[cat.id],
        badgeLabel: `$${cat.priceUsd}`,
        href: `/classes/crash-course/${cat.id}`,
      })),
    },
    {
      group: "Community & Support",
      items: [
        {
          id: "telegram",
          label: "Telegram Links",
          description:
            "Join verified trading community channels managed by the academy",
          icon: Send,
          badge: communities.length,
        },
        {
          id: "contacts",
          label: "Socials & Contacts",
          description:
            "Official social profiles, support emails, and academy channels",
          icon: Share2,
          badge: contactChannels.length,
        },
      ],
    },
    {
      group: "Academy Shortcuts",
      items: [
        {
          id: "classes-link",
          label: "Classes Studio",
          description: "Open full Crash Course modules and live webinars",
          icon: GraduationCap,
          href: "/classes",
        },
        {
          id: "events-link",
          label: "Events Portfolio",
          description: "Browse the full events archive and formats",
          icon: ExternalLink,
          href: "/events",
        },
        {
          id: "programs-link",
          label: "Flagship Programs",
          description: "Explore structured multi-week academy programs",
          icon: Compass,
          href: "/programs",
        },
        ...(isAdmin
          ? [
              {
                id: "admin-link" as StudentSection,
                label: "Admin Console",
                description: "Switch to management console",
                icon: Shield,
                href: "/admin",
              },
            ]
          : []),
      ],
    },
  ];

  const fallbackMeta = {
    id: "overview" as StudentSection,
    label: "Student Overview",
    description:
      "Academy overview, learning progress, and quick community actions",
    icon: LayoutDashboard,
  };

  function renderTelegramSection() {
    return (
      <section aria-labelledby="dashboard-telegram-heading">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Trading Communities on Telegram
            </p>
            <h2
              id="dashboard-telegram-heading"
              className="font-editorial mt-1.5 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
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
                    className="font-editorial mt-3 mb-0.5 text-[16px] font-semibold"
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
    );
  }

  function renderCoursesSection() {
    const coreModules = FULL_COURSE_CATEGORIES.filter((c) => !c.isPaid);
    const advancedModules = FULL_COURSE_CATEGORIES.filter((c) => c.isPaid);

    const renderModuleRow = (cat: (typeof FULL_COURSE_CATEGORIES)[number]) => {
      const Icon = MODULE_ICONS[cat.id];
      const done = cat.lessons.filter((l) => completedIdSet.has(l.id)).length;
      const pct = Math.round((done / cat.lessons.length) * 100);

      return (
        <div
          key={cat.id}
          className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-4">
            <span
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `${cat.accentColor}1A`,
                color: cat.accentColor,
              }}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-[11px] font-bold tracking-[0.12em] uppercase"
                  style={{ color: "var(--muted)" }}
                >
                  Module {cat.moduleNumber} · {cat.categoryGroup}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: cat.isPaid
                      ? "rgba(168, 85, 247, 0.16)"
                      : "rgba(60, 215, 157, 0.14)",
                    color: cat.isPaid ? "#C084FC" : "var(--label)",
                  }}
                >
                  {cat.isPaid ? `$${cat.priceUsd}.00 USD` : "Free Core"}
                </span>
              </div>
              <h4
                className="font-editorial mt-1 mb-1 text-[17px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                <Link
                  href={`/classes/crash-course/${cat.id}`}
                  className="text-inherit no-underline hover:underline"
                >
                  {cat.title}
                </Link>
              </h4>
              <p
                className="m-0 max-w-[66ch] text-[13.5px] leading-[1.55]"
                style={{ color: "var(--muted)" }}
              >
                {cat.briefSummary}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[12px]" style={{ color: "var(--muted)" }}>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  ~{cat.estimatedMinutes}m · {cat.lessons.length} lessons
                </span>
                <span className="font-semibold" style={{ color: pct === 100 ? "#10B981" : "var(--label)" }}>
                  {done}/{cat.lessons.length} completed ({pct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 pl-14 sm:pl-0">
            <Link
              href={`/classes/crash-course/${cat.id}`}
              className={
                cat.isPaid
                  ? "btn-secondary h-9.5 px-4 text-[13px] no-underline whitespace-nowrap"
                  : "btn-primary h-9.5 px-4 text-[13px] no-underline whitespace-nowrap"
              }
            >
              <span>
                {done === cat.lessons.length
                  ? "Review"
                  : done > 0
                    ? "Continue"
                    : cat.isPaid
                      ? `Unlock ($${cat.priceUsd} USD)`
                      : "Start Module"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-10">
        {/* Clean Open Quick-Links Strip (no heavy card boxes) */}
        <section
          aria-label="Core academy paths"
          className="flex flex-wrap items-center gap-x-8 gap-y-4 border-b pb-5"
          style={{ borderColor: "var(--line)" }}
        >
          {[
            {
              title: "Crash Course Progress",
              meta: `${completedLessons}/${totalLessons} lessons (${coursePercent}%)`,
              href: "/classes/crash-course",
              icon: Bookmark,
            },
            {
              title: "Live & Replay Webinars",
              meta: "Interactive Q&A sessions",
              href: "/classes/webinars",
              icon: Calendar,
            },
            {
              title: "Flagship Programs",
              meta: "3 Guided Tracks",
              href: "/programs",
              icon: GraduationCap,
            },
          ].map(({ title, meta, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-3 no-underline"
            >
              <Icon
                className="h-4.5 w-4.5 shrink-0"
                style={{ color: "var(--label)" }}
                aria-hidden="true"
              />
              <div>
                <p
                  className="m-0 text-[14px] font-bold transition-colors group-hover:text-[var(--label)]"
                  style={{ color: "var(--text)" }}
                >
                  {title}
                </p>
                <p className="m-0 text-[12px]" style={{ color: "var(--muted)" }}>
                  {meta}
                </p>
              </div>
            </Link>
          ))}
        </section>

        {/* Full Free Core Course Modules (Open Divided List) */}
        <section aria-labelledby="portal-core-modules-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
            <div>
              <p
                className="m-0 text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Free Core Curriculum · 5 Modules · 15 Lessons
              </p>
              <h2
                id="portal-core-modules-heading"
                className="font-editorial mt-1 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Core Trading Crash Course
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection("certificate")}
              className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold hover:underline"
              style={{ color: "var(--label)" }}
            >
              View Certificate Status →
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {coreModules.map(renderModuleRow)}
          </div>
        </section>

        {/* Advanced Paid Modules ($2 USD / Module) */}
        <section aria-labelledby="portal-advanced-modules-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
            <div>
              <p
                className="m-0 text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: "#C084FC" }}
              >
                Optional Deep-Dives · ${ADVANCED_MODULE_PRICE_USD}.00 USD Per Module
              </p>
              <h2
                id="portal-advanced-modules-heading"
                className="font-editorial mt-1 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Advanced Research &amp; Backtest Modules
              </h2>
            </div>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {advancedModules.map(renderModuleRow)}
          </div>
        </section>

        {/* Admin-Added Courses & Learning Tracks (Simplified Open Grid) */}
        <section aria-labelledby="managed-courses-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--line)" }}>
            <div>
              <p
                className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Courses &amp; Specializations
              </p>
              <h3
                id="managed-courses-heading"
                className="font-editorial mt-1 mb-0 text-[21px] font-semibold"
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
              Open Classes Hub
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <p className="mt-4 text-[13.5px]" style={{ color: "var(--muted)" }}>
              Start with any core module above while new specialization courses are being prepared.
            </p>
          ) : (
            <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-[165px] w-full overflow-hidden rounded-2xl">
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
                            "linear-gradient(to top, rgba(6,11,28,0.86) 0%, rgba(6,11,28,0.18) 60%, transparent 100%)",
                        }}
                      />
                      <span
                        className="absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[10.5px] font-bold uppercase text-[#F1F5FF]"
                        style={{
                          backgroundColor: "rgba(6, 11, 28, 0.8)",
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

                    <p
                      className="mt-4 mb-0 text-[10.5px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      {course.category}
                    </p>
                    <h4
                      className="font-editorial mt-1 mb-1.5 text-[18px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {course.title}
                    </h4>
                    <p
                      className="m-0 text-[13.5px] leading-[1.6]"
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

                  <div className="mt-4 flex flex-wrap gap-2 pt-2">
                    {course.targetUrl.startsWith("https://") ? (
                      <a
                        href={course.targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary h-9 px-4 text-[12.5px] no-underline"
                      >
                        <span>Start Course</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <Link
                        href={course.targetUrl}
                        className="btn-primary h-9 px-4 text-[12.5px] no-underline"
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
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  function renderEventsSection() {
    return (
      <section aria-labelledby="managed-events-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p
              className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--status)" }}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Upcoming Community Events
            </p>
            <h2
              id="managed-events-heading"
              className="font-editorial mt-1 mb-0 text-[21px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              Live Workshops &amp; Meetups Published by Admin
            </h2>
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
            No upcoming events posted yet. Join the Events Telegram channel to
            get notified first.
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
                      className="font-editorial mt-1 mb-1.5 text-[17px] font-semibold"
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
    );
  }

  return (
    <PortalShell<StudentSection>
      portalIcon={GraduationCap}
      portalLabel="Student Portal"
      navAriaLabel="Student portal navigation"
      openSidebarLabel="Open student sidebar"
      navGroups={navGroups}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      fallbackMeta={fallbackMeta}
      user={{
        name: displayName,
        email,
        roleLabel: isAdmin ? "Admin" : "Student",
      }}
      headerActions={
        <>
          <span
            className="hidden items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold md:inline-flex"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.12)",
              color: "#34D399",
              border: "1px solid rgba(52, 211, 153, 0.28)",
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {settings.admissionsOpen ? "Community Active" : "Portal Active"}
            &nbsp;&bull;&nbsp;{coursePercent}% Complete
          </span>

          <Link
            href="/classes"
            className="btn-secondary h-9 px-3 text-[12px] no-underline"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {courseStarted ? "Resume Course" : "Start Course"}
            </span>
          </Link>
        </>
      }
    >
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

      {/* Admin-Controlled Live Announcement Strip (clean borderless bar) */}
      {settings.announcementEnabled && settings.announcementText ? (
        <div
          className="mb-7 flex flex-col justify-between gap-2 border-b pb-3.5 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="flex items-start gap-2.5 text-[13.5px] font-medium sm:items-center">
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
                className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold no-underline hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Open Update</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={settings.announcementLink}
                className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold no-underline hover:underline"
                style={{ color: "var(--label)" }}
              >
                <span>Explore Now</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )
          ) : null}
        </div>
      ) : null}

      {/* ====================================================================
          SECTION 1: STUDENT OVERVIEW
      ==================================================================== */}
      {activeSection === "overview" ? (
        <div className="space-y-10">
          {/* Open Welcome Hero (no heavy outer/nested card boxes) */}
          <section
            aria-label="Student dashboard landing overview"
            className="border-b pb-8"
            style={{ borderColor: "var(--line)" }}
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p
                  className="m-0 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Welcome, {displayName}
                </p>

                <h2
                  className="font-editorial mt-3 mb-0 font-semibold tracking-[-0.02em]"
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
                    onClick={() => setActiveSection("courses")}
                    className="btn-primary h-11 px-5 text-[14px]"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>Explore Courses &amp; Modules</span>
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
                      <span>Join Main Telegram</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Right Open Progress & Stats Summary */}
              <div className="space-y-5 lg:col-span-5 lg:border-l lg:pl-8" style={{ borderColor: "var(--line)" }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-bold tracking-[0.12em] uppercase"
                      style={{ color: "var(--label)" }}
                    >
                      Core Course Progress
                    </span>
                    <span
                      className="text-[13px] font-extrabold tabular-nums"
                      style={{ color: "var(--text)" }}
                    >
                      {coursePercent}% ({completedLessons}/{totalLessons})
                    </span>
                  </div>
                  <div
                    className="mt-2.5 h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--input)" }}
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
                    className="mt-2 mb-0 text-[12.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {courseStarted
                      ? "Your modules and study record are synced across devices."
                      : "5 free core modules + 3 advanced ($2 USD) modules ready in your sidebar."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveSection("courses")}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left"
                  >
                    <p
                      className="font-editorial m-0 text-[24px] font-semibold"
                      style={{ color: "var(--label)" }}
                    >
                      {FULL_COURSE_CATEGORIES.length + courses.length}
                    </p>
                    <p
                      className="mt-0.5 mb-0 text-[12.5px] font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      Available Modules &amp; Tracks
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("events")}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left"
                  >
                    <p
                      className="font-editorial m-0 text-[24px] font-semibold"
                      style={{ color: "var(--status)" }}
                    >
                      {events.length}
                    </p>
                    <p
                      className="mt-0.5 mb-0 text-[12.5px] font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      Upcoming Live Events
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Clean 3-Column Quick Access (no bordered card boxes) */}
          <section aria-labelledby="quick-paths-heading">
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Quick Access
            </p>
            <h2
              id="quick-paths-heading"
              className="font-editorial mt-1.5 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
              style={{ color: "var(--text)" }}
            >
              Choose Your Direction in {brandName}
            </h2>

            <div className="mt-6 grid gap-8 md:grid-cols-3">
              <div className="border-t pt-4" style={{ borderColor: "var(--label)" }}>
                <Bookmark
                  className="h-5 w-5"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
                <h3
                  className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Courses &amp; Advanced Modules
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  Access all 5 free core modules, 3 optional $2 USD research
                  modules, and {courses.length} specialization tracks.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection("courses")}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-bold hover:underline"
                  style={{ color: "var(--label)" }}
                >
                  Explore Course Paths
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="border-t pt-4" style={{ borderColor: "var(--status)" }}>
                <Calendar
                  className="h-5 w-5"
                  style={{ color: "var(--status)" }}
                  aria-hidden="true"
                />
                <h3
                  className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Global Events &amp; Summits
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  Browse {events.length} active events, live UTC/EST risk-desk
                  AMAs, and our verified 2021–2026 historical archive.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection("events")}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-bold hover:underline"
                  style={{ color: "var(--status)" }}
                >
                  Explore Events
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="border-t pt-4" style={{ borderColor: "#34D399" }}>
                <Send
                  className="h-5 w-5 text-[#34D399]"
                  aria-hidden="true"
                />
                <h3
                  className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Telegram Communities
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  Join {communities.length} verified community channels for
                  study groups, event alerts, and peer accountability.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection("telegram")}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-bold text-[#34D399] hover:underline"
                >
                  View Telegram Links
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {renderTelegramSection()}
        </div>
      ) : null}

      {/* ====================================================================
          SECTION 2: COURSES & PATHS
      ==================================================================== */}
      {activeSection === "courses" ? renderCoursesSection() : null}

      {/* ====================================================================
          SECTION 2B: RESOURCES (TRADING NOTES, CHARTS & RESEARCH DIGEST)
      ==================================================================== */}
      {activeSection === "resources" ? (
        <section aria-labelledby="portal-resources-heading" className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p
                className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Student Study Library
              </p>
              <h2
                id="portal-resources-heading"
                className="font-editorial mt-1.5 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Trading Notes, Charts &amp; Research Papers
              </h2>
              <p
                className="mt-1 mb-0 text-[13.5px]"
                style={{ color: "var(--muted)" }}
              >
                Reference materials unlocked inside your portal to finalize your
                reading and prep every trading session.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                "All",
                "Trading Notes",
                "Charts & Tables",
                "Research Papers",
                "Checklists",
              ].map((cat) => {
                const active = resourceFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setResourceFilter(cat)}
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
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {COURSE_STUDY_RESOURCES.filter(
              (res) => resourceFilter === "All" || res.category === resourceFilter,
            ).map((res) => (
              <article
                key={res.id}
                className="glass-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.1em] uppercase"
                      style={{
                        backgroundColor: "rgba(16, 185, 129, 0.14)",
                        color: "var(--label)",
                      }}
                    >
                      {res.category}
                    </span>
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: "var(--muted)" }}
                    >
                      {res.code}
                    </span>
                  </div>
                  <h3
                    className="font-editorial mt-3 mb-1.5 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {res.title}
                  </h3>
                  <p
                    className="m-0 text-[13px] leading-[1.55]"
                    style={{ color: "var(--muted)" }}
                  >
                    {res.summary}
                  </p>
                  <ul
                    className="mt-4 mb-0 list-none space-y-1.5 rounded-xl p-3.5 text-[12.5px]"
                    style={{
                      backgroundColor: "var(--input)",
                      border: "1px solid var(--line)",
                      color: "var(--text)",
                    }}
                  >
                    {res.keyLines.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--label)" }}
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Link
                    href={`/classes/crash-course/${res.moduleId}`}
                    className="btn-secondary h-9 px-4 text-[12.5px] no-underline"
                  >
                    <span>Open Related Module</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn-secondary h-9 px-3 text-[12.5px]"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* ====================================================================
          SECTION 2C: PROGRESS, PERFORMANCE & AWARD CERTIFICATE
      ==================================================================== */}
      {activeSection === "certificate" ? (
        <section aria-labelledby="portal-certificate-heading" className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p
                className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: "var(--label)" }}
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Performance &amp; Graduation
              </p>
              <h2
                id="portal-certificate-heading"
                className="font-editorial mt-1.5 mb-0 text-[22px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--text)" }}
              >
                Course Progress &amp; Award Certificate
              </h2>
            </div>
            {coursePercent >= 100 ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary h-10 px-5 text-[13px]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save Certificate PDF</span>
              </button>
            ) : null}
          </div>

          {/* Award Certificate Card */}
          <div
            className="glass-card relative overflow-hidden p-7 text-center sm:p-10"
            style={{
              borderColor:
                coursePercent >= 100
                  ? "rgba(16, 185, 129, 0.55)"
                  : "var(--line-strong)",
              background:
                coursePercent >= 100
                  ? "linear-gradient(145deg, rgba(16, 185, 129, 0.12), rgba(14, 165, 233, 0.08))"
                  : undefined,
            }}
          >
            <div className="mx-auto max-w-[640px]">
              <div
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor:
                    coursePercent >= 100
                      ? "rgba(16, 185, 129, 0.2)"
                      : "var(--input)",
                  color: coursePercent >= 100 ? "#10B981" : "var(--muted)",
                }}
              >
                {coursePercent >= 100 ? (
                  <Award className="h-7 w-7" aria-hidden="true" />
                ) : (
                  <Lock className="h-6 w-6" aria-hidden="true" />
                )}
              </div>

              <p
                className="mt-4 mb-0 text-[11px] font-bold tracking-[0.22em] uppercase"
                style={{ color: "var(--label)" }}
              >
                {brandName}™ · Official Certificate of Completion
              </p>

              <h3
                className="font-editorial mt-3 mb-2 text-[26px] font-semibold tracking-[-0.02em] sm:text-[32px]"
                style={{ color: "var(--text)" }}
              >
                {displayName}
              </h3>

              <p
                className="m-0 text-[14px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                {coursePercent >= 100
                  ? "has successfully completed all 5 Free Core Modules of the Trading Industry Crash Course (Intro to Trading, Prop Firm & Brokerage Selection, Importance of Funded Accounts, Trading Mechanics & Risk, and Trading Tools)."
                  : `Complete all ${totalLessons} free core lessons (${completedLessons}/${totalLessons} finished · ${coursePercent}%) to unlock and print your official THE TRADER'S GUILD™ Award Certificate.`}
              </p>

              <div
                className="mx-auto mt-6 grid max-w-[460px] grid-cols-2 gap-3 rounded-2xl p-4 text-left text-[12.5px]"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                }}
              >
                <div>
                  <span className="block text-[10.5px] uppercase" style={{ color: "var(--muted)" }}>
                    Status
                  </span>
                  <strong style={{ color: coursePercent >= 100 ? "#10B981" : "var(--text)" }}>
                    {coursePercent >= 100 ? "Awarded" : `${coursePercent}% Complete`}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10.5px] uppercase" style={{ color: "var(--muted)" }}>
                    Certificate ID
                  </span>
                  <strong style={{ color: "var(--text)" }}>
                    {coursePercent >= 100
                      ? `TG-${(courseCompletedAt || new Date().toISOString()).slice(0, 10).replaceAll("-", "")}`
                      : "Pending 100%"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Module-by-Module Performance Breakdown */}
          <div className="grid gap-4 md:grid-cols-2">
            {FULL_COURSE_CATEGORIES.map((cat) => {
              const done = cat.lessons.filter((l) =>
                completedIdSet.has(l.id),
              ).length;
              const pct = Math.round((done / cat.lessons.length) * 100);
              return (
                <article
                  key={cat.id}
                  className="glass-card flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-bold tracking-[0.12em] uppercase"
                        style={{ color: "var(--label)" }}
                      >
                        Module {cat.moduleNumber} · {cat.categoryGroup}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                        style={{
                          backgroundColor: cat.isPaid
                            ? "rgba(168, 85, 247, 0.16)"
                            : "rgba(16, 185, 129, 0.14)",
                          color: cat.isPaid ? "#C084FC" : "var(--label)",
                        }}
                      >
                        {cat.isPaid ? `$${cat.priceUsd} USD` : "Free"}
                      </span>
                    </div>
                    <h4
                      className="font-editorial mt-2 mb-1 text-[16px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {cat.title}
                    </h4>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[12px]">
                        <span style={{ color: "var(--muted)" }}>
                          {done}/{cat.lessons.length} lessons completed
                        </span>
                        <span className="font-bold" style={{ color: "var(--label)" }}>
                          {pct}%
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: "var(--input)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            background: "linear-gradient(90deg, var(--p1), var(--p2))",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/classes/crash-course/${cat.id}`}
                    className="btn-secondary mt-4 h-9 w-full text-[12.5px] no-underline"
                  >
                    <span>
                      {done === cat.lessons.length
                        ? "Review Module"
                        : done > 0
                          ? "Continue Reading"
                          : cat.isPaid
                            ? `Open ($${cat.priceUsd} USD Module)`
                            : "Start Reading"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* ====================================================================
          SECTION: BILLING & RECEIPTS
      ==================================================================== */}
      {activeSection === "billing" ? <BillingReceiptsPanel /> : null}

      {/* ====================================================================
          SECTION 3: EVENTS & MEETUPS
      ==================================================================== */}
      {activeSection === "events" ? renderEventsSection() : null}

      {/* ====================================================================
          SECTION 4: TELEGRAM LINKS
      ==================================================================== */}
      {activeSection === "telegram" ? renderTelegramSection() : null}

      {/* ====================================================================
          SECTION 5: SOCIALS & CONTACTS
      ==================================================================== */}
      {activeSection === "contacts" ? (
        contactChannels.length > 0 ? (
          <PublicContactSocialsStrip
            channels={contactChannels}
            sectionId="dashboard-contacts"
          />
        ) : (
          <div
            className="glass-card p-6 text-[13.5px]"
            style={{ color: "var(--muted)" }}
          >
            No contact or social channels are published yet. Check back soon.
          </div>
        )
      ) : null}

      <p
        className="mt-10 mb-0 text-[12.5px]"
        style={{ color: "var(--muted)" }}
      >
        Educational platform only — {brandName} does not provide trade signals
        or financial advice. Trading carries a high risk of loss.
      </p>
    </PortalShell>
  );
}
