"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Activity,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  Database,
  ExternalLink,
  Images,
  LayoutDashboard,
  MonitorSmartphone,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Wrench,
  X,
} from "lucide-react";
import {
  COURSE_IMAGE_PRESETS,
  EVENT_IMAGE_PRESETS,
} from "@/lib/academy-content";
import { buildEventPhotoList, isUploadedMediaUrl } from "@/lib/media-upload";
import { EventMediaManager } from "@/components/admin/event-media-manager";
import {
  ContactChannelsManager,
  type AdminContactChannel,
} from "@/components/admin/contact-channels-manager";
import { PaymentSettingsManager } from "@/components/admin/payment-settings-manager";
import {
  PortalShell,
  type PortalNavGroup,
} from "@/components/portal/portal-shell";

export interface AdminTelegramCommunity {
  id: string;
  name: string;
  slug: string;
  handle: string;
  inviteUrl: string;
  description: string;
  category: string;
  memberLabel: string;
  isPrimary: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface AdminManagedEvent {
  id: string;
  title: string;
  slug: string;
  category: string;
  badge: string;
  schedule: string;
  venue: string;
  attendance: string;
  summary: string;
  imageUrl: string;
  galleryImages: string[];
  telegramUrl: string | null;
  registrationUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface AdminManagedCourse {
  id: string;
  title: string;
  slug: string;
  code: string;
  category: string;
  level: string;
  duration: string;
  format: string;
  summary: string;
  outcomes: string;
  imageUrl: string;
  targetUrl: string;
  telegramUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  productKind: string;
  isPaid: boolean;
  priceUsdCents: number;
  priceKes: number | null;
  billingInterval: string;
  sortOrder: number;
}

export interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  role: "USER" | "ADMIN";
  emailVerified: string | null;
  termsVersion: string | null;
  createdAt: string;
  enrollmentsCount: number;
  lessonProgressCount: number;
  webinarsCount: number;
  activeSessionsCount: number;
}

export interface AdminInteractionsData {
  enrollments: {
    id: string;
    userName: string;
    userEmail: string;
    courseSlug: string;
    lastLessonId: string | null;
    lastAccessedAt: string;
    completedAt: string | null;
  }[];
  lessons: {
    id: string;
    userName: string;
    userEmail: string;
    courseSlug: string;
    lessonId: string;
    status: string;
    updatedAt: string;
  }[];
  webinars: {
    id: string;
    userName: string;
    userEmail: string;
    webinarId: string;
    registeredAt: string;
  }[];
  sessions: {
    id: string;
    userName: string;
    userEmail: string;
    userRole: string;
    userAgent: string;
    createdAt: string;
    lastActiveAt: string;
  }[];
}

export interface AdminSystemSettings {
  dashboardHeadline: string;
  dashboardSubheadline: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  admissionsOpen: boolean;
  primaryTelegramUrl: string;
  supportContact: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  verifiedUsers: number;
  adminUsers: number;
  activeDeviceSessions: number;
  revokedDeviceSessions: number;
  expiredOtpCount: number;
  totalEnrollments: number;
  completedLessons: number;
  webinarRegistrations: number;
  activeCommunities: number;
  totalCommunities: number;
  activeContacts: number;
  totalContacts: number;
  publishedEvents: number;
  totalEvents: number;
  publishedCourses: number;
  totalCourses: number;
  completedPayments?: number;
  awaitingVerificationPayments?: number;
  totalRevenueUsdCents?: number;
  dbLatencyMs: number;
}

interface AdminConsoleProps {
  brandName: string;
  admin: { id: string; name: string | null; email: string };
  initialStats: AdminOverviewStats;
  initialCommunities: AdminTelegramCommunity[];
  initialContactChannels: AdminContactChannel[];
  initialEvents: AdminManagedEvent[];
  initialCourses: AdminManagedCourse[];
  initialUsers: AdminUserRow[];
  initialInteractions: AdminInteractionsData;
  initialSettings: AdminSystemSettings;
}

type AdminSection =
  | "overview"
  | "interactions"
  | "events"
  | "courses"
  | "payments"
  | "contacts"
  | "telegram"
  | "users"
  | "maintenance";

type InteractionSubTab = "sessions" | "lessons" | "enrollments" | "webinars";

const EMPTY_TELEGRAM_FORM = {
  name: "",
  handle: "@",
  inviteUrl: "https://t.me/",
  description: "",
  category: "General Community",
  memberLabel: "Active Community",
  isPrimary: false,
  isActive: true,
  sortOrder: 10,
};

const EMPTY_EVENT_FORM = {
  title: "",
  category: "Global Hybrid Summit",
  badge: "Upcoming Event",
  schedule: "",
  venue: "",
  attendance: "Open Registration",
  summary: "",
  imageUrl: EVENT_IMAGE_PRESETS[0].value as string,
  galleryImages: [] as string[],
  telegramUrl: "",
  registrationUrl: "/events",
  isFeatured: true,
  isPublished: true,
  sortOrder: 10,
};

const EMPTY_COURSE_FORM = {
  title: "",
  code: "TRK-201",
  category: "Specialization",
  level: "Beginner",
  duration: "4 Weeks",
  format: "Online + Live Q&A",
  summary: "",
  outcomes: "",
  imageUrl: COURSE_IMAGE_PRESETS[0].value as string,
  targetUrl: "/classes",
  telegramUrl: "",
  isFeatured: false,
  isPublished: true,
  productKind: "COURSE" as "COURSE" | "MENTORSHIP",
  isPaid: false,
  priceUsd: "0",
  priceKes: "",
  billingInterval: "ONE_TIME" as "ONE_TIME" | "MONTHLY" | "QUARTERLY",
  sortOrder: 10,
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "Pending";
  try {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

function formatDateShort(iso: string | null): string {
  if (!iso) return "Pending";
  try {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

function summarizeUserAgent(ua: string): string {
  if (!ua || ua === "Unknown Device") return "Unknown Device";
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/")
      ? "Chrome"
      : ua.includes("Firefox/")
        ? "Firefox"
        : ua.includes("Safari/")
          ? "Safari"
          : "Browser";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("Android")
      ? "Android"
      : ua.includes("iPhone") || ua.includes("iPad")
        ? "iOS"
        : ua.includes("Mac OS")
          ? "macOS"
          : ua.includes("Linux")
            ? "Linux"
            : "Device";
  return `${browser} · ${os}`;
}

export function AdminConsole({
  brandName,
  admin,
  initialStats,
  initialCommunities,
  initialContactChannels,
  initialEvents,
  initialCourses,
  initialUsers,
  initialInteractions,
  initialSettings,
}: AdminConsoleProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [interactionTab, setInteractionTab] =
    useState<InteractionSubTab>("sessions");

  const [stats, setStats] = useState<AdminOverviewStats>(initialStats);
  const [communities, setCommunities] =
    useState<AdminTelegramCommunity[]>(initialCommunities);
  const [contactChannels, setContactChannels] = useState<AdminContactChannel[]>(
    initialContactChannels,
  );
  const [events, setEvents] = useState<AdminManagedEvent[]>(initialEvents);
  const [courses, setCourses] = useState<AdminManagedCourse[]>(initialCourses);
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [interactions, setInteractions] =
    useState<AdminInteractionsData>(initialInteractions);
  const [settings, setSettings] = useState<AdminSystemSettings>(initialSettings);

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Forms
  const [editingTelegramId, setEditingTelegramId] = useState<string | null>(null);
  const [telegramForm, setTelegramForm] = useState(EMPTY_TELEGRAM_FORM);

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const eventFormRef = useRef<HTMLFormElement | null>(null);

  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE_FORM);

  const [userQuery, setUserQuery] = useState("");

  function showNotice(type: "success" | "error", text: string) {
    setNotice({ type, text });
  }

  function selectSection(section: AdminSection) {
    setActiveSection(section);
  }

  async function refreshAll() {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Failed to sync live system data.");
        return;
      }
      setStats(data.stats);
      setCommunities(data.communities);
      setContactChannels(data.contactChannels ?? []);
      setEvents(data.events);
      setCourses(data.courses);
      setUsers(data.users);
      setInteractions(data.interactions);
      setSettings(data.settings);
    } catch {
      showNotice("error", "Unable to reach the management API.");
    } finally {
      setIsRefreshing(false);
    }
  }

  // ---- Maintenance Actions ----
  async function runMaintenanceAction(
    payload:
      | { action: "cleanup_otps" }
      | { action: "cleanup_revoked_sessions" }
      | { action: "revoke_session"; sessionId: string },
  ) {
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Maintenance task failed.");
        return;
      }
      await refreshAll();
      showNotice("success", data.message || "Maintenance action completed.");
    } catch {
      showNotice("error", "Network error while running maintenance action.");
    } finally {
      setIsSaving(false);
    }
  }

  // ---- Telegram Community CRUD ----
  async function handleTelegramSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const url = editingTelegramId
        ? `/api/admin/telegram/${editingTelegramId}`
        : "/api/admin/telegram";
      const method = editingTelegramId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...telegramForm,
          sortOrder: Number(telegramForm.sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not save Telegram link.");
        return;
      }

      setTelegramForm(EMPTY_TELEGRAM_FORM);
      setEditingTelegramId(null);
      await refreshAll();
      showNotice(
        "success",
        editingTelegramId
          ? "Telegram community link updated."
          : "Telegram community link created and published.",
      );
    } catch {
      showNotice("error", "Network error while saving Telegram link.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleTelegramActive(item: AdminTelegramCommunity) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/telegram/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not update visibility.");
        return;
      }
      await refreshAll();
      showNotice(
        "success",
        `${item.name} is now ${!item.isActive ? "active" : "hidden"}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTelegram(item: AdminTelegramCommunity) {
    if (!window.confirm(`Delete Telegram community "${item.name}"?`)) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/telegram/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not delete community.");
        return;
      }
      if (editingTelegramId === item.id) {
        setEditingTelegramId(null);
        setTelegramForm(EMPTY_TELEGRAM_FORM);
      }
      await refreshAll();
      showNotice("success", `Removed "${item.name}".`);
    } finally {
      setIsSaving(false);
    }
  }

  // ---- Events Page Customization CRUD ----
  async function handleEventSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const url = editingEventId
        ? `/api/admin/events/${editingEventId}`
        : "/api/admin/events";
      const method = editingEventId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventForm,
          telegramUrl: eventForm.telegramUrl.trim() || null,
          registrationUrl: eventForm.registrationUrl.trim() || null,
          sortOrder: Number(eventForm.sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not save event.");
        return;
      }

      setEventForm(EMPTY_EVENT_FORM);
      setEditingEventId(null);
      await refreshAll();
      showNotice(
        "success",
        editingEventId
          ? "Event updated on the public Events page & client portal."
          : "New event added to the Events page.",
      );
    } catch {
      showNotice("error", "Network error while saving event.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleEventField(
    item: AdminManagedEvent,
    field: "isPublished" | "isFeatured",
  ) {
    setIsSaving(true);
    try {
      const nextValue = !item[field];
      const res = await fetch(`/api/admin/events/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not update event.");
        return;
      }
      await refreshAll();
      showNotice(
        "success",
        field === "isPublished"
          ? `"${item.title}" is now ${nextValue ? "published" : "draft"}.`
          : `"${item.title}" ${nextValue ? "marked featured" : "removed from featured"}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteEvent(item: AdminManagedEvent) {
    if (!window.confirm(`Delete event "${item.title}"?`)) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/events/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not delete event.");
        return;
      }
      if (editingEventId === item.id) {
        setEditingEventId(null);
        setEventForm(EMPTY_EVENT_FORM);
      }
      await refreshAll();
      showNotice("success", `Deleted event "${item.title}".`);
    } finally {
      setIsSaving(false);
    }
  }

  // ---- Courses CRUD ----
  async function handleCourseSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const url = editingCourseId
        ? `/api/admin/courses/${editingCourseId}`
        : "/api/admin/courses";
      const method = editingCourseId ? "PATCH" : "POST";

      const parsedUsd = Math.round((Number(courseForm.priceUsd) || 0) * 100);
      const parsedKes = courseForm.priceKes.trim()
        ? Math.round(Number(courseForm.priceKes) || 0)
        : null;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseForm.title,
          code: courseForm.code,
          category: courseForm.category,
          level: courseForm.level,
          duration: courseForm.duration,
          format: courseForm.format,
          summary: courseForm.summary,
          outcomes: courseForm.outcomes,
          imageUrl: courseForm.imageUrl,
          targetUrl: courseForm.targetUrl,
          telegramUrl: courseForm.telegramUrl.trim() || null,
          isFeatured: courseForm.isFeatured,
          isPublished: courseForm.isPublished,
          productKind: courseForm.productKind,
          isPaid: courseForm.isPaid,
          priceUsdCents: courseForm.isPaid ? Math.max(0, parsedUsd) : 0,
          priceKes: courseForm.isPaid && parsedKes && parsedKes > 0 ? parsedKes : null,
          billingInterval: courseForm.billingInterval,
          sortOrder: Number(courseForm.sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not save course.");
        return;
      }

      setCourseForm(EMPTY_COURSE_FORM);
      setEditingCourseId(null);
      await refreshAll();
      showNotice(
        "success",
        editingCourseId
          ? "Course catalog entry updated."
          : "New course published to student catalog.",
      );
    } catch {
      showNotice("error", "Network error while saving course.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleCoursePublish(item: AdminManagedCourse) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not update course.");
        return;
      }
      await refreshAll();
      showNotice(
        "success",
        `"${item.title}" is now ${!item.isPublished ? "published" : "hidden"}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCourse(item: AdminManagedCourse) {
    if (!window.confirm(`Delete course "${item.title}"?`)) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not delete course.");
        return;
      }
      if (editingCourseId === item.id) {
        setEditingCourseId(null);
        setCourseForm(EMPTY_COURSE_FORM);
      }
      await refreshAll();
      showNotice("success", `Deleted course "${item.title}".`);
    } finally {
      setIsSaving(false);
    }
  }

  // ---- Users & Access ----
  async function handleToggleUserRole(user: AdminUserRow) {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (
      !window.confirm(
        `Change ${user.email} role from ${user.role} to ${nextRole}?`,
      )
    ) {
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not update user role.");
        return;
      }
      await refreshAll();
      showNotice("success", `Updated ${user.email} to ${nextRole}.`);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRevokeUserSessions(user: AdminUserRow) {
    if (
      !window.confirm(
        `Revoke all active device sessions for ${user.email}? They will be signed out immediately.`,
      )
    ) {
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revokeSessions: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not revoke user sessions.");
        return;
      }
      await refreshAll();
      showNotice(
        "success",
        `Revoked ${data.revokedCount ?? 0} active session(s) for ${user.email}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ---- System Config ----
  async function handleSettingsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          announcementLink: settings.announcementLink.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showNotice("error", data.message || "Could not save configuration.");
        return;
      }
      await refreshAll();
      showNotice("success", "System configuration saved and applied live.");
    } catch {
      showNotice("error", "Network error while saving settings.");
    } finally {
      setIsSaving(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        (u.name || "").toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, userQuery]);

  const verifiedPercent =
    stats.totalUsers > 0
      ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100)
      : 0;

  const navGroups: PortalNavGroup<AdminSection>[] = [
    {
      group: "Operations",
      items: [
        {
          id: "overview",
          label: "System Overview",
          description: "Live KPIs, database telemetry, and account snapshot",
          icon: LayoutDashboard,
        },
        {
          id: "interactions",
          label: "Interactions & Activity",
          description:
            "Monitor active sessions, enrollments, lessons, and webinar RSVPs",
          icon: Activity,
          badge: stats.activeDeviceSessions,
        },
        {
          id: "events",
          label: "Events Page",
          description:
            "Customize the Events page by adding, editing, or publishing events",
          icon: Calendar,
          badge: stats.publishedEvents,
        },
        {
          id: "courses",
          label: "Courses Catalog",
          description:
            "Manage additional courses and study tracks published for clients",
          icon: BookOpen,
          badge: stats.publishedCourses,
        },
        {
          id: "payments",
          label: "Payments & Security",
          description:
            "Configure Stripe, PayPal, Paystack, M-Pesa, PesaLink, secrets & security checks",
          icon: CreditCard,
          badge:
            (stats.awaitingVerificationPayments ?? 0) > 0
              ? stats.awaitingVerificationPayments
              : undefined,
        },
        {
          id: "contacts",
          label: "Socials & Contacts",
          description:
            "Add and manage official social links, emails, and phone numbers",
          icon: Share2,
          badge: stats.activeContacts,
        },
        {
          id: "telegram",
          label: "Telegram Links",
          description:
            "Control trading community invite URLs, handles, and visibility",
          icon: Send,
          badge: stats.activeCommunities,
        },
      ],
    },
    {
      group: "Access & Maintenance",
      items: [
        {
          id: "users",
          label: "Users & Access",
          description:
            "Manage registered accounts, roles, and device session security",
          icon: Users,
          badge: stats.totalUsers,
        },
        {
          id: "maintenance",
          label: "Maintenance & Config",
          description:
            "Database cleanup tasks, system banners, and client portal configuration",
          icon: Wrench,
        },
      ],
    },
  ];

  const fallbackNavMeta = {
    id: "overview" as AdminSection,
    label: "System Overview",
    description: "Live KPIs, database telemetry, and account snapshot",
    icon: LayoutDashboard,
  };

  return (
    <PortalShell<AdminSection>
      portalIcon={Shield}
      portalLabel="Management Console"
      navAriaLabel="Admin management navigation"
      openSidebarLabel="Open management sidebar"
      navGroups={navGroups}
      activeSection={activeSection}
      onSelectSection={selectSection}
      fallbackMeta={fallbackNavMeta}
      user={{
        name: admin.name || "Administrator",
        email: admin.email,
        roleLabel: "Admin",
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
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            DB Online &bull; {stats.dbLatencyMs}ms
          </span>

          {activeSection === "events" ? (
            <a
              href="/events"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary h-9 px-3 text-[12px] no-underline"
            >
              <span>Open Public Events</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}

          <button
            type="button"
            onClick={refreshAll}
            disabled={isRefreshing}
            className="btn-secondary h-9 px-3 text-[12px]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </>
      }
    >
          {/* Status Notification Toast */}
          {notice ? (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[13px] font-medium"
              style={{
                backgroundColor:
                  notice.type === "success"
                    ? "rgba(16, 185, 129, 0.12)"
                    : "rgba(244, 63, 94, 0.12)",
                border:
                  notice.type === "success"
                    ? "1px solid rgba(52, 211, 153, 0.35)"
                    : "1px solid rgba(244, 63, 94, 0.35)",
                color: notice.type === "success" ? "#34D399" : "#FB7185",
              }}
            >
              <span className="flex items-center gap-2">
                {notice.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                {notice.text}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="cursor-pointer border-0 bg-transparent p-1 text-current"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {/* =================================================================
              SECTION 1: SYSTEM OVERVIEW
          ================================================================= */}
          {activeSection === "overview" ? (
            <div className="space-y-6">
              <section
                aria-label="Core telemetry"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                {[
                  {
                    label: "Registered Accounts",
                    value: String(stats.totalUsers),
                    detail: `${stats.verifiedUsers} verified (${verifiedPercent}%) · ${stats.adminUsers} admin`,
                    accent: "var(--label)",
                  },
                  {
                    label: "Live Active Sessions",
                    value: String(stats.activeDeviceSessions),
                    detail: `${stats.revokedDeviceSessions} revoked log(s) stored`,
                    accent: "#34D399",
                  },
                  {
                    label: "Platform Interactions",
                    value: String(
                      stats.totalEnrollments +
                        stats.completedLessons +
                        stats.webinarRegistrations,
                    ),
                    detail: `${stats.totalEnrollments} enrollments · ${stats.completedLessons} lessons · ${stats.webinarRegistrations} RSVPs`,
                    accent: "var(--status)",
                  },
                  {
                    label: "Managed Content",
                    value: String(
                      stats.publishedEvents +
                        stats.publishedCourses +
                        stats.activeContacts,
                    ),
                    detail: `${stats.publishedEvents} events · ${stats.publishedCourses} courses · ${stats.activeContacts} socials/contacts`,
                    accent: "var(--label)",
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="glass-card p-5">
                    <p
                      className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
                      style={{ color: "var(--muted)" }}
                    >
                      {kpi.label}
                    </p>
                    <p
                      className="font-editorial mt-2 mb-0 text-[30px] font-semibold tracking-[-0.02em]"
                      style={{ color: kpi.accent }}
                    >
                      {kpi.value}
                    </p>
                    <p
                      className="mt-1.5 mb-0 text-[12px] leading-[1.45]"
                      style={{ color: "var(--muted)" }}
                    >
                      {kpi.detail}
                    </p>
                  </div>
                ))}
              </section>

              {/* Quick Management Shortcuts */}
              <section className="grid gap-4 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => selectSection("events")}
                  className="glass-card cursor-pointer p-5 text-left transition-colors hover:border-[var(--label)]"
                >
                  <Calendar
                    className="h-5 w-5"
                    style={{ color: "var(--status)" }}
                  />
                  <h2
                    className="font-editorial mt-3 mb-1 text-[16px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Customize Events Page
                  </h2>
                  <p
                    className="m-0 text-[13px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    Add new global hybrid summits, UTC/EST broadcasts,
                    schedules, and event Telegram links.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectSection("contacts")}
                  className="glass-card cursor-pointer p-5 text-left transition-colors hover:border-[var(--label)]"
                >
                  <Share2
                    className="h-5 w-5"
                    style={{ color: "var(--label)" }}
                  />
                  <h2
                    className="font-editorial mt-3 mb-1 text-[16px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Socials, Emails &amp; Phones
                  </h2>
                  <p
                    className="m-0 text-[13px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    Add official social media profiles, support emails, and
                    phone numbers displayed across the site.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectSection("maintenance")}
                  className="glass-card cursor-pointer p-5 text-left transition-colors hover:border-[var(--label)]"
                >
                  <Wrench className="h-5 w-5 text-[#34D399]" />
                  <h2
                    className="font-editorial mt-3 mb-1 text-[16px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    System Maintenance
                  </h2>
                  <p
                    className="m-0 text-[13px] leading-[1.5]"
                    style={{ color: "var(--muted)" }}
                  >
                    Run database cleanups, toggle announcements, and control
                    {` ${brandName} `}system settings.
                  </p>
                </button>
              </section>

              {/* Recent Accounts + Active Sessions Side-by-Side */}
              <div className="grid gap-6 xl:grid-cols-12">
                <section className="glass-card overflow-hidden p-5 xl:col-span-7">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2
                      className="font-editorial m-0 text-[16.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Recent Registered Accounts
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectSection("users")}
                      className="btn-secondary h-8 px-3 text-[12px]"
                    >
                      Manage All ({stats.totalUsers})
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[12.5px]">
                      <thead>
                        <tr
                          style={{
                            borderBottom: "1px solid var(--line)",
                            color: "var(--muted)",
                          }}
                        >
                          <th className="py-2 pr-3 font-semibold">Account</th>
                          <th className="py-2 pr-3 font-semibold">Role</th>
                          <th className="py-2 pr-3 font-semibold">Status</th>
                          <th className="py-2 font-semibold">Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.slice(0, 6).map((u) => (
                          <tr
                            key={u.id}
                            style={{ borderBottom: "1px solid var(--line)" }}
                          >
                            <td className="py-2.5 pr-3">
                              <div
                                className="font-semibold"
                                style={{ color: "var(--text)" }}
                              >
                                {u.name || "Unnamed User"}
                              </div>
                              <div
                                className="text-[11.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {u.email}
                              </div>
                            </td>
                            <td className="py-2.5 pr-3">
                              <span
                                className="rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                                style={{
                                  backgroundColor:
                                    u.role === "ADMIN"
                                      ? "rgba(14, 165, 233, 0.16)"
                                      : "var(--input)",
                                  color:
                                    u.role === "ADMIN"
                                      ? "var(--label)"
                                      : "var(--muted)",
                                }}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td
                              className="py-2.5 pr-3"
                              style={{
                                color: u.emailVerified
                                  ? "#34D399"
                                  : "var(--status)",
                              }}
                            >
                              {u.emailVerified ? "Verified" : "Pending"}
                            </td>
                            <td
                              className="py-2.5"
                              style={{ color: "var(--muted)" }}
                            >
                              {formatDateShort(u.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="glass-card p-5 xl:col-span-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2
                      className="font-editorial m-0 text-[16.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      System Health &amp; Cleanup Status
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectSection("maintenance")}
                      className="btn-secondary h-8 px-3 text-[12px]"
                    >
                      Open Maintenance
                    </button>
                  </div>
                  <div className="space-y-3 text-[13px]">
                    <div
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        PostgreSQL Response
                      </span>
                      <span className="font-bold text-[#34D399]">
                        Healthy ({stats.dbLatencyMs}ms)
                      </span>
                    </div>
                    <div
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Client Admissions Status
                      </span>
                      <span
                        className="font-bold"
                        style={{
                          color: settings.admissionsOpen
                            ? "#34D399"
                            : "var(--status)",
                        }}
                      >
                        {settings.admissionsOpen ? "Open" : "Paused"}
                      </span>
                    </div>
                    <div
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Expired / Consumed OTPs
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {stats.expiredOtpCount} record(s)
                      </span>
                    </div>
                    <div
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Revoked Session Logs
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        {stats.revokedDeviceSessions} record(s)
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* =================================================================
              SECTION 2: INTERACTIONS & ACTIVITY MONITOR
          ================================================================= */}
          {activeSection === "interactions" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    {
                      id: "sessions",
                      label: "Active Device Sessions",
                      count: interactions.sessions.length,
                    },
                    {
                      id: "lessons",
                      label: "Lesson Activity",
                      count: interactions.lessons.length,
                    },
                    {
                      id: "enrollments",
                      label: "Course Enrollments",
                      count: interactions.enrollments.length,
                    },
                    {
                      id: "webinars",
                      label: "Webinar RSVPs",
                      count: interactions.webinars.length,
                    },
                  ] as const
                ).map((sub) => {
                  const active = interactionTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setInteractionTab(sub.id)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-all"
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
                      <span>{sub.label}</span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          backgroundColor: active
                            ? "rgba(255,255,255,0.22)"
                            : "var(--input)",
                          color: active ? "#FFFFFF" : "var(--label)",
                        }}
                      >
                        {sub.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {interactionTab === "sessions" ? (
                <section className="glass-card overflow-hidden p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2
                        className="font-editorial m-0 text-[17px] font-semibold"
                        style={{ color: "var(--text)" }}
                      >
                        Live Authenticated Device Sessions
                      </h2>
                      <p
                        className="mt-0.5 mb-0 text-[12.5px]"
                        style={{ color: "var(--muted)" }}
                      >
                        Inspect active logins and revoke any session immediately
                      </p>
                    </div>
                  </div>
                  {interactions.sessions.length === 0 ? (
                    <p
                      className="m-0 text-[13px]"
                      style={{ color: "var(--muted)" }}
                    >
                      No active device sessions recorded.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr
                            style={{
                              borderBottom: "1px solid var(--line)",
                              color: "var(--muted)",
                            }}
                          >
                            <th className="py-2.5 pr-4 font-semibold">User</th>
                            <th className="py-2.5 pr-4 font-semibold">Device</th>
                            <th className="py-2.5 pr-4 font-semibold">
                              Last Active
                            </th>
                            <th className="py-2.5 font-semibold">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {interactions.sessions.map((s) => (
                            <tr
                              key={s.id}
                              style={{ borderBottom: "1px solid var(--line)" }}
                            >
                              <td className="py-3 pr-4">
                                <div
                                  className="font-semibold"
                                  style={{ color: "var(--text)" }}
                                >
                                  {s.userName}
                                </div>
                                <div
                                  className="text-[12px]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {s.userEmail} &bull; {s.userRole}
                                </div>
                              </td>
                              <td
                                className="py-3 pr-4 text-[12.5px]"
                                style={{ color: "var(--text)" }}
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <MonitorSmartphone
                                    className="h-3.5 w-3.5"
                                    style={{ color: "var(--label)" }}
                                  />
                                  {summarizeUserAgent(s.userAgent)}
                                </span>
                              </td>
                              <td
                                className="py-3 pr-4 text-[12.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {formatDateTime(s.lastActiveAt)}
                              </td>
                              <td className="py-3">
                                <button
                                  type="button"
                                  disabled={isSaving}
                                  onClick={() =>
                                    runMaintenanceAction({
                                      action: "revoke_session",
                                      sessionId: s.id,
                                    })
                                  }
                                  className="btn-secondary h-8 px-3 text-[12px]"
                                  style={{ color: "#FB7185" }}
                                >
                                  Revoke
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ) : null}

              {interactionTab === "lessons" ? (
                <section className="glass-card overflow-hidden p-5">
                  <h2
                    className="font-editorial mt-0 mb-3 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Recent Student Lesson Activity
                  </h2>
                  {interactions.lessons.length === 0 ? (
                    <p
                      className="m-0 text-[13px]"
                      style={{ color: "var(--muted)" }}
                    >
                      No lesson interactions recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr
                            style={{
                              borderBottom: "1px solid var(--line)",
                              color: "var(--muted)",
                            }}
                          >
                            <th className="py-2.5 pr-4 font-semibold">Student</th>
                            <th className="py-2.5 pr-4 font-semibold">
                              Course / Lesson
                            </th>
                            <th className="py-2.5 pr-4 font-semibold">Status</th>
                            <th className="py-2.5 font-semibold">Updated</th>
                          </tr>
                        </thead>
                        <tbody>
                          {interactions.lessons.map((l) => (
                            <tr
                              key={l.id}
                              style={{ borderBottom: "1px solid var(--line)" }}
                            >
                              <td className="py-3 pr-4">
                                <div
                                  className="font-semibold"
                                  style={{ color: "var(--text)" }}
                                >
                                  {l.userName}
                                </div>
                                <div
                                  className="text-[12px]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {l.userEmail}
                                </div>
                              </td>
                              <td
                                className="py-3 pr-4 text-[12.5px]"
                                style={{ color: "var(--text)" }}
                              >
                                {l.courseSlug} &rarr; {l.lessonId}
                              </td>
                              <td className="py-3 pr-4">
                                <span
                                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                                  style={{
                                    backgroundColor:
                                      l.status === "completed"
                                        ? "rgba(16, 185, 129, 0.14)"
                                        : "rgba(14, 165, 233, 0.14)",
                                    color:
                                      l.status === "completed"
                                        ? "#34D399"
                                        : "var(--label)",
                                  }}
                                >
                                  {l.status}
                                </span>
                              </td>
                              <td
                                className="py-3 text-[12.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {formatDateTime(l.updatedAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ) : null}

              {interactionTab === "enrollments" ? (
                <section className="glass-card overflow-hidden p-5">
                  <h2
                    className="font-editorial mt-0 mb-3 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Recent Course Enrollments
                  </h2>
                  {interactions.enrollments.length === 0 ? (
                    <p
                      className="m-0 text-[13px]"
                      style={{ color: "var(--muted)" }}
                    >
                      No course enrollments recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr
                            style={{
                              borderBottom: "1px solid var(--line)",
                              color: "var(--muted)",
                            }}
                          >
                            <th className="py-2.5 pr-4 font-semibold">Student</th>
                            <th className="py-2.5 pr-4 font-semibold">Course</th>
                            <th className="py-2.5 pr-4 font-semibold">
                              Last Lesson
                            </th>
                            <th className="py-2.5 font-semibold">Last Active</th>
                          </tr>
                        </thead>
                        <tbody>
                          {interactions.enrollments.map((en) => (
                            <tr
                              key={en.id}
                              style={{ borderBottom: "1px solid var(--line)" }}
                            >
                              <td className="py-3 pr-4">
                                <div
                                  className="font-semibold"
                                  style={{ color: "var(--text)" }}
                                >
                                  {en.userName}
                                </div>
                                <div
                                  className="text-[12px]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {en.userEmail}
                                </div>
                              </td>
                              <td
                                className="py-3 pr-4 font-medium"
                                style={{ color: "var(--label)" }}
                              >
                                {en.courseSlug}
                              </td>
                              <td
                                className="py-3 pr-4 text-[12.5px]"
                                style={{ color: "var(--text)" }}
                              >
                                {en.lastLessonId || "Started"}
                              </td>
                              <td
                                className="py-3 text-[12.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {formatDateTime(en.lastAccessedAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ) : null}

              {interactionTab === "webinars" ? (
                <section className="glass-card overflow-hidden p-5">
                  <h2
                    className="font-editorial mt-0 mb-3 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Recent Webinar Registrations
                  </h2>
                  {interactions.webinars.length === 0 ? (
                    <p
                      className="m-0 text-[13px]"
                      style={{ color: "var(--muted)" }}
                    >
                      No webinar RSVPs recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr
                            style={{
                              borderBottom: "1px solid var(--line)",
                              color: "var(--muted)",
                            }}
                          >
                            <th className="py-2.5 pr-4 font-semibold">Student</th>
                            <th className="py-2.5 pr-4 font-semibold">
                              Webinar ID
                            </th>
                            <th className="py-2.5 font-semibold">
                              Registered At
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {interactions.webinars.map((w) => (
                            <tr
                              key={w.id}
                              style={{ borderBottom: "1px solid var(--line)" }}
                            >
                              <td className="py-3 pr-4">
                                <div
                                  className="font-semibold"
                                  style={{ color: "var(--text)" }}
                                >
                                  {w.userName}
                                </div>
                                <div
                                  className="text-[12px]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {w.userEmail}
                                </div>
                              </td>
                              <td
                                className="py-3 pr-4 font-semibold"
                                style={{ color: "var(--label)" }}
                              >
                                {w.webinarId}
                              </td>
                              <td
                                className="py-3 text-[12.5px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {formatDateTime(w.registeredAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ) : null}
            </div>
          ) : null}

          {/* =================================================================
              SECTION 3: EVENTS PAGE CUSTOMIZER
          ================================================================= */}
          {activeSection === "events" ? (
            <div className="grid gap-6 xl:grid-cols-12">
              <form
                ref={eventFormRef}
                onSubmit={handleEventSubmit}
                className="glass-card space-y-3.5 p-5 xl:col-span-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2
                      className="font-editorial m-0 text-[17.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {editingEventId ? "Edit Event" : "Add New Event"}
                    </h2>
                    <p
                      className="mt-0.5 mb-0 text-[12px]"
                      style={{ color: "var(--muted)" }}
                    >
                      Publishes directly to the public Events page &amp; student
                      portal
                    </p>
                  </div>
                  {editingEventId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(null);
                        setEventForm(EMPTY_EVENT_FORM);
                      }}
                      className="cursor-pointer border-0 bg-transparent text-[12px] font-semibold"
                      style={{ color: "var(--label)" }}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>

                {/* Live Cover & Multi-Image Gallery Manager */}
                <EventMediaManager
                  key={editingEventId ?? "new-event"}
                  title={eventForm.title}
                  badge={eventForm.badge}
                  category={eventForm.category}
                  imageUrl={eventForm.imageUrl}
                  galleryImages={eventForm.galleryImages}
                  disabled={isSaving}
                  onChange={({ imageUrl, galleryImages }) =>
                    setEventForm((prev) => ({
                      ...prev,
                      imageUrl,
                      galleryImages,
                    }))
                  }
                  onNotify={showNotice}
                />

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Global Prop-Firm Drawdown & AI Telemetry Clinic"
                    value={eventForm.title}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Category
                    </label>
                    <select
                      value={eventForm.category}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    >
                      <option value="Global Hybrid Summit">
                        Global Hybrid Summit
                      </option>
                      <option value="Online Live">Online Live</option>
                      <option value="Q&A & Networking">
                        Q&amp;A &amp; Networking
                      </option>
                      <option value="Prop-Firm & Desk Labs">
                        Prop-Firm &amp; Desk Labs
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Badge Label
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Upcoming Workshop"
                      value={eventForm.badge}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          badge: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Date &amp; Schedule
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Sat · 14:00 – 17:30 UTC (09:00 – 12:30 EST)"
                      value={eventForm.schedule}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          schedule: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Seats / Attendance
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="180 Seats · Free"
                      value={eventForm.attendance}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          attendance: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Venue / Platform
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="London / Dubai Hybrid Hub + Global UTC Stream"
                    value={eventForm.venue}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        venue: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Event Telegram Link
                    </label>
                    <input
                      type="url"
                      placeholder="https://t.me/thetradersgulid_events"
                      value={eventForm.telegramUrl}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          telegramUrl: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Registration / Action Link
                    </label>
                    <input
                      type="text"
                      placeholder="/events"
                      value={eventForm.registrationUrl}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          registrationUrl: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Event Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Workshop agenda, Q&A format, and risk-management focus..."
                    value={eventForm.summary}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        summary: e.target.value,
                      }))
                    }
                    className="field-input py-2"
                  />
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-[13px]">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={eventForm.isPublished}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          isPublished: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Published Live</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={eventForm.isFeatured}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Featured</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary h-10 w-full text-[13.5px]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {isSaving
                    ? "Saving..."
                    : editingEventId
                      ? "Save Event Changes"
                      : "Add Event to Events Page"}
                </button>
              </form>

              <div className="space-y-3.5 xl:col-span-7">
                <div className="flex items-center justify-between">
                  <h2
                    className="font-editorial m-0 text-[17.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Configured Events ({events.length})
                  </h2>
                </div>

                {events.length === 0 ? (
                  <div className="glass-card p-6 text-center text-[13.5px]">
                    No managed events yet. Add your first event on the left to
                    publish it to the Events page.
                  </div>
                ) : (
                  events.map((ev) => {
                    const eventPhotos = buildEventPhotoList(
                      ev.imageUrl,
                      ev.galleryImages,
                    );
                    const extraPhotos = eventPhotos.slice(1);
                    const startEditingEvent = () => {
                      setEditingEventId(ev.id);
                      setEventForm({
                        title: ev.title,
                        category: ev.category,
                        badge: ev.badge,
                        schedule: ev.schedule,
                        venue: ev.venue,
                        attendance: ev.attendance,
                        summary: ev.summary,
                        imageUrl: ev.imageUrl,
                        galleryImages: ev.galleryImages ?? [],
                        telegramUrl: ev.telegramUrl ?? "",
                        registrationUrl: ev.registrationUrl ?? "/events",
                        isFeatured: ev.isFeatured,
                        isPublished: ev.isPublished,
                        sortOrder: ev.sortOrder,
                      });
                      eventFormRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    };

                    return (
                    <article
                      key={ev.id}
                      className="glass-card flex flex-col gap-4 overflow-hidden p-4 sm:flex-row"
                    >
                      <div className="relative h-[120px] w-full shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-[150px]">
                        <Image
                          src={ev.imageUrl}
                          alt={ev.title}
                          fill
                          sizes="160px"
                          unoptimized={isUploadedMediaUrl(ev.imageUrl)}
                          className="object-cover"
                        />
                        {eventPhotos.length > 1 ? (
                          <span
                            className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#F1F5FF]"
                            style={{
                              backgroundColor: "rgba(6, 11, 28, 0.84)",
                              border: "1px solid rgba(56, 189, 248, 0.42)",
                            }}
                          >
                            <Images
                              className="h-3 w-3 text-[#38BDF8]"
                              aria-hidden="true"
                            />
                            {eventPhotos.length} photos
                          </span>
                        ) : null}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                              style={{
                                backgroundColor: "rgba(14, 165, 233, 0.14)",
                                color: "var(--label)",
                              }}
                            >
                              {ev.category}
                            </span>
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                              style={{
                                backgroundColor: ev.isPublished
                                  ? "rgba(16, 185, 129, 0.14)"
                                  : "var(--input)",
                                color: ev.isPublished
                                  ? "#34D399"
                                  : "var(--muted)",
                              }}
                            >
                              {ev.isPublished ? "Live" : "Draft"}
                            </span>
                            {ev.isFeatured ? (
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                                style={{
                                  backgroundColor: "rgba(251, 191, 36, 0.16)",
                                  color: "var(--status)",
                                }}
                              >
                                Featured
                              </span>
                            ) : null}
                          </div>
                          <h3
                            className="font-editorial mt-1.5 mb-0.5 text-[16px] font-semibold"
                            style={{ color: "var(--text)" }}
                          >
                            {ev.title}
                          </h3>
                          <p
                            className="m-0 text-[12px] font-medium"
                            style={{ color: "var(--label)" }}
                          >
                            {ev.schedule} &bull; {ev.venue} &bull;{" "}
                            {ev.attendance}
                          </p>
                          <p
                            className="mt-1.5 mb-0 text-[12.5px] leading-[1.5]"
                            style={{ color: "var(--muted)" }}
                          >
                            {ev.summary}
                          </p>

                          {extraPhotos.length > 0 ? (
                            <div className="mt-2.5 flex items-center gap-1.5">
                              {extraPhotos.slice(0, 5).map((photoUrl, idx) => (
                                <div
                                  key={`${ev.id}-extra-${idx}`}
                                  className="relative h-9 w-12 overflow-hidden rounded-md"
                                  style={{ border: "1px solid var(--line)" }}
                                >
                                  <Image
                                    src={photoUrl}
                                    alt=""
                                    fill
                                    sizes="48px"
                                    unoptimized={isUploadedMediaUrl(photoUrl)}
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                              {extraPhotos.length > 5 ? (
                                <span
                                  className="rounded-md px-2 py-1 text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: "var(--input)",
                                    color: "var(--muted)",
                                  }}
                                >
                                  +{extraPhotos.length - 5} more
                                </span>
                              ) : null}
                            </div>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleEventField(ev, "isPublished")
                            }
                            disabled={isSaving}
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                          >
                            {ev.isPublished ? "Set Draft" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleEventField(ev, "isFeatured")
                            }
                            disabled={isSaving}
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                          >
                            {ev.isFeatured ? "Unfeature" : "Feature"}
                          </button>
                          <button
                            type="button"
                            onClick={startEditingEvent}
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                            aria-label={`Manage photos for ${ev.title}`}
                          >
                            <Images className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Photos</span>
                          </button>
                          <button
                            type="button"
                            onClick={startEditingEvent}
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                            aria-label={`Edit ${ev.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev)}
                            disabled={isSaving}
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                            style={{ color: "#FB7185" }}
                            aria-label={`Delete ${ev.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

          {/* =================================================================
              SECTION 4: COURSES CATALOG MANAGER
          ================================================================= */}
          {activeSection === "courses" ? (
            <div className="grid gap-6 xl:grid-cols-12">
              <form
                onSubmit={handleCourseSubmit}
                className="glass-card space-y-3.5 p-5 xl:col-span-5"
              >
                <div className="flex items-center justify-between">
                  <h2
                    className="font-editorial m-0 text-[17.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {editingCourseId ? "Edit Course" : "Add Course to Catalog"}
                  </h2>
                  {editingCourseId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourseId(null);
                        setCourseForm(EMPTY_COURSE_FORM);
                      }}
                      className="cursor-pointer border-0 bg-transparent text-[12px] font-semibold"
                      style={{ color: "var(--label)" }}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Course Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NAS100 & NY Session Risk Mastery"
                    value={courseForm.title}
                    onChange={(e) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Code
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.code}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          code: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Level
                    </label>
                    <select
                      value={courseForm.level}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          level: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="All Levels">All Levels</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Duration
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.duration}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Category
                    </label>
                    <select
                      value={courseForm.category}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    >
                      <option value="Core Crash Course">
                        Core Crash Course
                      </option>
                      <option value="Specialization">Specialization</option>
                      <option value="Prop-Firm Prep">Prop-Firm Prep</option>
                      <option value="Live Mentorship">Live Mentorship</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Format
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.format}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          format: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Cover Image
                    </label>
                    <select
                      value={courseForm.imageUrl}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          imageUrl: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    >
                      {COURSE_IMAGE_PRESETS.map((preset) => (
                        <option key={preset.value} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Course Route / URL
                    </label>
                    <input
                      type="text"
                      required
                      value={courseForm.targetUrl}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          targetUrl: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Course Telegram Group (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://t.me/thetradersgulid_classes"
                    value={courseForm.telegramUrl}
                    onChange={(e) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        telegramUrl: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Summary
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={courseForm.summary}
                    onChange={(e) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        summary: e.target.value,
                      }))
                    }
                    className="field-input py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Key Learning Outcomes (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={courseForm.outcomes}
                    onChange={(e) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        outcomes: e.target.value,
                      }))
                    }
                    className="field-input py-2"
                  />
                </div>

                {/* Pricing & Premium Mentorship Tier */}
                <div
                  className="space-y-3 rounded-xl p-3.5"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[12px] font-bold" style={{ color: "var(--label)" }}>
                      Offering Type &amp; Pricing
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold">
                      <input
                        type="checkbox"
                        checked={courseForm.isPaid}
                        onChange={(e) =>
                          setCourseForm((prev) => ({
                            ...prev,
                            isPaid: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[var(--p2)]"
                      />
                      <span>Paid Offering</span>
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11.5px] font-semibold">
                        Product Kind
                      </label>
                      <select
                        value={courseForm.productKind}
                        onChange={(e) =>
                          setCourseForm((prev) => ({
                            ...prev,
                            productKind: e.target.value as "COURSE" | "MENTORSHIP",
                          }))
                        }
                        className="field-input field-input-compact"
                      >
                        <option value="COURSE">Course / Track</option>
                        <option value="MENTORSHIP">Premium Mentorship</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-semibold">
                        Billing Cycle
                      </label>
                      <select
                        value={courseForm.billingInterval}
                        onChange={(e) =>
                          setCourseForm((prev) => ({
                            ...prev,
                            billingInterval: e.target.value as
                              | "ONE_TIME"
                              | "MONTHLY"
                              | "QUARTERLY",
                          }))
                        }
                        className="field-input field-input-compact"
                      >
                        <option value="ONE_TIME">One-Time</option>
                        <option value="MONTHLY">Monthly</option>
                        <option value="QUARTERLY">Quarterly</option>
                      </select>
                    </div>
                  </div>

                  {courseForm.isPaid ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11.5px] font-semibold">
                          Price (USD)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={courseForm.priceUsd}
                          onChange={(e) =>
                            setCourseForm((prev) => ({
                              ...prev,
                              priceUsd: e.target.value,
                            }))
                          }
                          placeholder="e.g. 49.00"
                          className="field-input field-input-compact"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11.5px] font-semibold">
                          Fixed KES Override (Optional)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="1"
                          value={courseForm.priceKes}
                          onChange={(e) =>
                            setCourseForm((prev) => ({
                              ...prev,
                              priceKes: e.target.value,
                            }))
                          }
                          placeholder="Auto from FX rate"
                          className="field-input field-input-compact"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-[13px]">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={courseForm.isPublished}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          isPublished: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Published</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={courseForm.isFeatured}
                      onChange={(e) =>
                        setCourseForm((prev) => ({
                          ...prev,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Featured</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary h-10 w-full text-[13.5px]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {isSaving
                    ? "Saving..."
                    : editingCourseId
                      ? "Update Course"
                      : "Publish Course"}
                </button>
              </form>

              <div className="space-y-3.5 xl:col-span-7">
                <h2
                  className="font-editorial m-0 text-[17.5px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Published &amp; Draft Courses ({courses.length})
                </h2>

                {courses.map((course) => (
                  <article key={course.id} className="glass-card p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase"
                            style={{
                              backgroundColor: "var(--input)",
                              color: "var(--text)",
                              border: "1px solid var(--line)",
                            }}
                          >
                            {course.code}
                          </span>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                            style={{
                              backgroundColor: "rgba(14, 165, 233, 0.14)",
                              color: "var(--label)",
                            }}
                          >
                            {course.level} &bull; {course.duration}
                          </span>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                            style={{
                              backgroundColor: course.isPublished
                                ? "rgba(16, 185, 129, 0.14)"
                                : "var(--input)",
                              color: course.isPublished
                                ? "#34D399"
                                : "var(--muted)",
                            }}
                          >
                            {course.isPublished ? "Published" : "Draft"}
                          </span>
                          {course.isPaid && course.priceUsdCents > 0 ? (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                              style={{
                                backgroundColor: "rgba(168, 85, 247, 0.16)",
                                color: "#C084FC",
                              }}
                            >
                              {course.productKind === "MENTORSHIP" ? "Mentorship" : "Paid"} · $
                              {(course.priceUsdCents / 100).toFixed(
                                course.priceUsdCents % 100 === 0 ? 0 : 2,
                              )}
                              {course.billingInterval === "MONTHLY"
                                ? "/mo"
                                : course.billingInterval === "QUARTERLY"
                                  ? "/qtr"
                                  : ""}
                            </span>
                          ) : null}
                        </div>
                        <h3
                          className="font-editorial mt-2 mb-0.5 text-[16px] font-semibold"
                          style={{ color: "var(--text)" }}
                        >
                          {course.title}
                        </h3>
                        <p
                          className="m-0 text-[12px]"
                          style={{ color: "var(--label)" }}
                        >
                          {course.category} &bull; {course.format}
                        </p>
                        <p
                          className="mt-1.5 mb-0 text-[12.5px] leading-[1.5]"
                          style={{ color: "var(--muted)" }}
                        >
                          {course.summary}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCoursePublish(course)}
                          disabled={isSaving}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                        >
                          {course.isPublished ? "Hide" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourseId(course.id);
                            setCourseForm({
                              title: course.title,
                              code: course.code,
                              category: course.category,
                              level: course.level,
                              duration: course.duration,
                              format: course.format,
                              summary: course.summary,
                              outcomes: course.outcomes,
                              imageUrl: course.imageUrl,
                              targetUrl: course.targetUrl,
                              telegramUrl: course.telegramUrl ?? "",
                              isFeatured: course.isFeatured,
                              isPublished: course.isPublished,
                              productKind:
                                course.productKind === "MENTORSHIP"
                                  ? "MENTORSHIP"
                                  : "COURSE",
                              isPaid: Boolean(course.isPaid),
                              priceUsd: course.priceUsdCents
                                ? (course.priceUsdCents / 100).toFixed(2)
                                : "0",
                              priceKes:
                                typeof course.priceKes === "number" && course.priceKes > 0
                                  ? String(course.priceKes)
                                  : "",
                              billingInterval:
                                course.billingInterval === "MONTHLY" ||
                                course.billingInterval === "QUARTERLY"
                                  ? course.billingInterval
                                  : "ONE_TIME",
                              sortOrder: course.sortOrder,
                            });
                          }}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                          aria-label={`Edit ${course.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course)}
                          disabled={isSaving}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                          style={{ color: "#FB7185" }}
                          aria-label={`Delete ${course.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          {/* =================================================================
              SECTION 4B: PAYMENTS, SECRETS VAULT & SECURITY CHECKS
          ================================================================= */}
          {activeSection === "payments" ? (
            <PaymentSettingsManager onNotify={showNotice} />
          ) : null}

          {/* =================================================================
              SECTION 5: TELEGRAM COMMUNITIES LINKS
          ================================================================= */}
          {activeSection === "telegram" ? (
            <div className="grid gap-6 xl:grid-cols-12">
              <form
                onSubmit={handleTelegramSubmit}
                className="glass-card space-y-3.5 p-5 xl:col-span-5"
              >
                <div className="flex items-center justify-between">
                  <h2
                    className="font-editorial m-0 text-[17.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {editingTelegramId
                      ? "Edit Telegram Link"
                      : "Add Telegram Community Link"}
                  </h2>
                  {editingTelegramId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTelegramId(null);
                        setTelegramForm(EMPTY_TELEGRAM_FORM);
                      }}
                      className="cursor-pointer border-0 bg-transparent text-[12px] font-semibold"
                      style={{ color: "var(--label)" }}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Community Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. The Trader's Guild Main Community"
                    value={telegramForm.name}
                    onChange={(e) =>
                      setTelegramForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Handle
                    </label>
                    <input
                      type="text"
                      required
                      value={telegramForm.handle}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          handle: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Category
                    </label>
                    <select
                      value={telegramForm.category}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    >
                      <option value="General Community">
                        General Community
                      </option>
                      <option value="Events & Meetups">
                        Events &amp; Meetups
                      </option>
                      <option value="Courses & Study">Courses &amp; Study</option>
                      <option value="Prop-Firm Desk">Prop-Firm Desk</option>
                      <option value="Mentorship">Mentorship</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Invite URL (https://t.me/...)
                  </label>
                  <input
                    type="url"
                    required
                    value={telegramForm.inviteUrl}
                    onChange={(e) =>
                      setTelegramForm((prev) => ({
                        ...prev,
                        inviteUrl: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Member Badge
                    </label>
                    <input
                      type="text"
                      required
                      value={telegramForm.memberLabel}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          memberLabel: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={telegramForm.sortOrder}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          sortOrder: Number(e.target.value),
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={telegramForm.description}
                    onChange={(e) =>
                      setTelegramForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="field-input py-2"
                  />
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-[13px]">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={telegramForm.isActive}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Active on Client Portal</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={telegramForm.isPrimary}
                      onChange={(e) =>
                        setTelegramForm((prev) => ({
                          ...prev,
                          isPrimary: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Primary Channel</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary h-10 w-full text-[13.5px]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {isSaving
                    ? "Saving..."
                    : editingTelegramId
                      ? "Update Telegram Link"
                      : "Add Telegram Link"}
                </button>
              </form>

              <div className="space-y-3.5 xl:col-span-7">
                <h2
                  className="font-editorial m-0 text-[17.5px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Managed Telegram Channels ({communities.length})
                </h2>

                {communities.map((item) => (
                  <article key={item.id} className="glass-card p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                            style={{
                              backgroundColor: "rgba(14, 165, 233, 0.14)",
                              color: "var(--label)",
                            }}
                          >
                            {item.category}
                          </span>
                          {item.isPrimary ? (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                              style={{
                                backgroundColor: "rgba(251, 191, 36, 0.16)",
                                color: "var(--status)",
                              }}
                            >
                              Primary
                            </span>
                          ) : null}
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                            style={{
                              backgroundColor: item.isActive
                                ? "rgba(16, 185, 129, 0.14)"
                                : "var(--input)",
                              color: item.isActive ? "#34D399" : "var(--muted)",
                            }}
                          >
                            {item.isActive ? "Active" : "Hidden"}
                          </span>
                        </div>
                        <h3
                          className="font-editorial mt-2 mb-0.5 text-[16px] font-semibold"
                          style={{ color: "var(--text)" }}
                        >
                          {item.name}
                        </h3>
                        <a
                          href={item.inviteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[12px] font-semibold no-underline hover:underline"
                          style={{ color: "var(--label)" }}
                        >
                          <span>
                            {item.handle} &bull; {item.inviteUrl}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <p
                          className="mt-1.5 mb-0 text-[12.5px] leading-[1.5]"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTelegramActive(item)}
                          disabled={isSaving}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                        >
                          {item.isActive ? "Hide" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTelegramId(item.id);
                            setTelegramForm({
                              name: item.name,
                              handle: item.handle,
                              inviteUrl: item.inviteUrl,
                              description: item.description,
                              category: item.category,
                              memberLabel: item.memberLabel,
                              isPrimary: item.isPrimary,
                              isActive: item.isActive,
                              sortOrder: item.sortOrder,
                            });
                          }}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTelegram(item)}
                          disabled={isSaving}
                          className="btn-secondary h-8 px-2.5 text-[12px]"
                          style={{ color: "#FB7185" }}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          {/* =================================================================
              SECTION 5B: SOCIALS, EMAILS & PHONE NUMBERS
          ================================================================= */}
          {activeSection === "contacts" ? (
            <ContactChannelsManager
              items={contactChannels}
              onRefresh={refreshAll}
              onNotice={showNotice}
            />
          ) : null}

          {/* =================================================================
              SECTION 6: USERS & ACCESS CONTROL
          ================================================================= */}
          {activeSection === "users" ? (
            <section className="glass-card p-5">
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2
                    className="font-editorial m-0 text-[17.5px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Accounts &amp; Access Control ({filteredUsers.length})
                  </h2>
                  <p
                    className="mt-0.5 mb-0 text-[12.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    Manage role permissions and active session security
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--muted)" }}
                  />
                  <input
                    type="search"
                    placeholder="Search name, email, or role..."
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    className="field-input field-input-compact pr-3 pl-9"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr
                      style={{
                        borderBottom: "1px solid var(--line)",
                        color: "var(--muted)",
                      }}
                    >
                      <th className="py-2.5 pr-4 font-semibold">Account</th>
                      <th className="py-2.5 pr-4 font-semibold">Role</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 pr-4 font-semibold">Usage</th>
                      <th className="py-2.5 pr-4 font-semibold">Sessions</th>
                      <th className="py-2.5 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === admin.id;
                      return (
                        <tr
                          key={u.id}
                          style={{ borderBottom: "1px solid var(--line)" }}
                        >
                          <td className="py-3 pr-4">
                            <div
                              className="font-semibold"
                              style={{ color: "var(--text)" }}
                            >
                              {u.name || "Unnamed User"}{" "}
                              {isSelf ? (
                                <span
                                  className="ml-1 text-[11px] font-bold"
                                  style={{ color: "var(--label)" }}
                                >
                                  (You)
                                </span>
                              ) : null}
                            </div>
                            <div
                              className="text-[12px]"
                              style={{ color: "var(--muted)" }}
                            >
                              {u.email} &bull; {formatDateShort(u.createdAt)}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              style={{
                                backgroundColor:
                                  u.role === "ADMIN"
                                    ? "rgba(14, 165, 233, 0.16)"
                                    : "var(--input)",
                                color:
                                  u.role === "ADMIN"
                                    ? "var(--label)"
                                    : "var(--muted)",
                              }}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td
                            className="py-3 pr-4 text-[12.5px]"
                            style={{
                              color: u.emailVerified
                                ? "#34D399"
                                : "var(--status)",
                            }}
                          >
                            {u.emailVerified ? "Verified" : "Pending OTP"}
                          </td>
                          <td
                            className="py-3 pr-4 text-[12px]"
                            style={{ color: "var(--muted)" }}
                          >
                            {u.enrollmentsCount} courses &bull;{" "}
                            {u.lessonProgressCount} lessons &bull;{" "}
                            {u.webinarsCount} webinars
                          </td>
                          <td
                            className="py-3 pr-4 font-semibold"
                            style={{ color: "var(--text)" }}
                          >
                            {u.activeSessionsCount}
                          </td>
                          <td className="py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={isSaving || isSelf}
                                onClick={() => handleToggleUserRole(u)}
                                className="btn-secondary h-8 px-2.5 text-[12px]"
                              >
                                {u.role === "ADMIN"
                                  ? "Demote"
                                  : "Promote Admin"}
                              </button>
                              <button
                                type="button"
                                disabled={isSaving || u.activeSessionsCount === 0}
                                onClick={() => handleRevokeUserSessions(u)}
                                className="btn-secondary h-8 px-2.5 text-[12px]"
                              >
                                Revoke Sessions
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* =================================================================
              SECTION 7: MAINTENANCE & SYSTEM CONFIGURATION
          ================================================================= */}
          {activeSection === "maintenance" ? (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* System Maintenance Operations */}
              <section className="glass-card space-y-4 p-5 xl:col-span-5">
                <div className="flex items-center gap-2">
                  <Wrench
                    className="h-5 w-5"
                    style={{ color: "var(--status)" }}
                  />
                  <div>
                    <h2
                      className="font-editorial m-0 text-[17.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Database &amp; Security Maintenance
                    </h2>
                    <p
                      className="mt-0.5 mb-0 text-[12px]"
                      style={{ color: "var(--muted)" }}
                    >
                      Keep authentication tables lean and clean up stale logs
                    </p>
                  </div>
                </div>

                <div
                  className="space-y-3 rounded-2xl p-4"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p
                        className="m-0 text-[13.5px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        Expired &amp; Consumed OTP Tokens
                      </p>
                      <p
                        className="mt-0.5 mb-0 text-[12px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {stats.expiredOtpCount} stale record(s) eligible for
                        cleanup
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isSaving || stats.expiredOtpCount === 0}
                      onClick={() =>
                        runMaintenanceAction({ action: "cleanup_otps" })
                      }
                      className="btn-secondary h-9 shrink-0 px-3 text-[12px]"
                    >
                      Purge OTPs
                    </button>
                  </div>
                </div>

                <div
                  className="space-y-3 rounded-2xl p-4"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p
                        className="m-0 text-[13.5px] font-bold"
                        style={{ color: "var(--text)" }}
                      >
                        Revoked Device Session History
                      </p>
                      <p
                        className="mt-0.5 mb-0 text-[12px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {stats.revokedDeviceSessions} closed session row(s) in
                        database
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isSaving || stats.revokedDeviceSessions === 0}
                      onClick={() =>
                        runMaintenanceAction({
                          action: "cleanup_revoked_sessions",
                        })
                      }
                      className="btn-secondary h-9 shrink-0 px-3 text-[12px]"
                    >
                      Clean Logs
                    </button>
                  </div>
                </div>

                <div
                  className="rounded-2xl p-4 text-[12.5px]"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.08)",
                    border: "1px solid var(--line)",
                    color: "var(--muted)",
                  }}
                >
                  <p
                    className="m-0 font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    Environment Diagnostics
                  </p>
                  <p className="mt-1 mb-0">
                    Database ping: <strong>{stats.dbLatencyMs}ms</strong> &bull;
                    Active sessions:{" "}
                    <strong>{stats.activeDeviceSessions}</strong> &bull; Admin
                    accounts: <strong>{stats.adminUsers}</strong>
                  </p>
                </div>
              </section>

              {/* Client Portal Global Config */}
              <form
                onSubmit={handleSettingsSubmit}
                className="glass-card space-y-4 p-5 xl:col-span-7"
              >
                <div className="flex items-center gap-2">
                  <Sparkles
                    className="h-5 w-5"
                    style={{ color: "var(--label)" }}
                  />
                  <div>
                    <h2
                      className="font-editorial m-0 text-[17.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      Client Portal Copy &amp; Broadcast Settings
                    </h2>
                    <p
                      className="mt-0.5 mb-0 text-[12px]"
                      style={{ color: "var(--muted)" }}
                    >
                      Control what students see on their Client Dashboard
                      (admins stay strictly in this management portal)
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Client Dashboard Welcome Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.dashboardHeadline}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        dashboardHeadline: e.target.value,
                      }))
                    }
                    className="field-input field-input-compact"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold">
                    Client Dashboard Welcome Subheadline
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={settings.dashboardSubheadline}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        dashboardSubheadline: e.target.value,
                      }))
                    }
                    className="field-input py-2"
                  />
                </div>

                <div
                  className="space-y-3 rounded-2xl p-4"
                  style={{
                    backgroundColor: "var(--input)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold">
                    <input
                      type="checkbox"
                      checked={settings.announcementEnabled}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          announcementEnabled: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[var(--p2)]"
                    />
                    <span>Enable Live Client Announcement Banner</span>
                  </label>

                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Announcement Text
                    </label>
                    <input
                      type="text"
                      required
                      value={settings.announcementText}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          announcementText: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Announcement Link (Optional)
                    </label>
                    <input
                      type="text"
                      value={settings.announcementLink}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          announcementLink: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Primary Telegram URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={settings.primaryTelegramUrl}
                      placeholder="https://t.me/your_channel"
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          primaryTelegramUrl: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold">
                      Default Support Contact (Optional)
                    </label>
                    <input
                      type="text"
                      value={settings.supportContact}
                      placeholder="support@thetradersgulid.com"
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          supportContact: e.target.value,
                        }))
                      }
                      className="field-input field-input-compact"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold">
                  <input
                    type="checkbox"
                    checked={settings.admissionsOpen}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        admissionsOpen: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[var(--p2)]"
                  />
                  <span>Admissions Open Status Active</span>
                </label>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary h-10 px-6 text-[13.5px]"
                >
                  {isSaving ? "Saving Configuration..." : "Save Configuration"}
                </button>
              </form>
            </div>
          ) : null}
    </PortalShell>
  );
}
