import { prisma } from "@/lib/prisma";
import { BRAND_EMAILS, PRIMARY_TELEGRAM_URL } from "@/lib/brand";
import {
  normalizeContactKind,
  type PublicContactChannel,
} from "@/lib/contact-channels";

export type { ContactChannelKind, PublicContactChannel } from "@/lib/contact-channels";

export interface PublicTelegramCommunity {
  id: string;
  name: string;
  slug: string;
  handle: string;
  inviteUrl: string;
  description: string;
  category: string;
  memberLabel: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface PublicManagedEvent {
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
  sortOrder: number;
}

export interface PublicManagedCourse {
  id: string;
  title: string;
  slug: string;
  code: string;
  category: string;
  level: string;
  duration: string;
  format: string;
  summary: string;
  outcomes: string[];
  imageUrl: string;
  targetUrl: string;
  telegramUrl: string | null;
  isFeatured: boolean;
  productKind: "COURSE" | "MENTORSHIP";
  isPaid: boolean;
  priceUsdCents: number;
  priceKes: number | null;
  billingInterval: "ONE_TIME" | "MONTHLY" | "QUARTERLY";
  sortOrder: number;
}

export interface PublicSystemSetting {
  dashboardHeadline: string;
  dashboardSubheadline: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string | null;
  admissionsOpen: boolean;
  primaryTelegramUrl: string;
  supportContact: string;
}

export const DEFAULT_SYSTEM_SETTING: PublicSystemSetting = {
  dashboardHeadline: "Your Structured Trading Hub & Community Gateway",
  dashboardSubheadline:
    "Start here before picking your trading path — explore academy updates, join official Telegram communities, and launch into classes, events, or guided cohorts.",
  announcementEnabled: true,
  announcementText:
    "Q1 2027 Global Prop-Firm Incubation Cohorts & Hybrid Risk Telemetry Workshops are now open.",
  announcementLink: "/events",
  admissionsOpen: true,
  primaryTelegramUrl: PRIMARY_TELEGRAM_URL,
  supportContact: BRAND_EMAILS.support,
};

export const EVENT_IMAGE_PRESETS = [
  {
    label: "Global Workshop Session",
    value: "/images/events/session-workshop.jpg",
  },
  {
    label: "After-Session Q&A",
    value: "/images/events/after-session-qa.jpg",
  },
  {
    label: "Networking Mixer",
    value: "/images/events/networking-mixer.jpg",
  },
  {
    label: "Growing Community Summit",
    value: "/images/events/growing-community.jpg",
  },
  {
    label: "Youth Chart Lab Laptops",
    value: "/images/events/kenyan-youth-laptops.jpg",
  },
  {
    label: "Live Chart Desk",
    value: "/images/events/live-chart-desk.jpg",
  },
  {
    label: "Convention Hall Keynote",
    value: "/images/events/nairobi-hall-session.jpg",
  },
  {
    label: "Speaker Q&A Mic",
    value: "/images/events/speaker-qa-mic.jpg",
  },
] as const;

export const COURSE_IMAGE_PRESETS = [
  {
    label: "Foundations Chart Study",
    value: "/images/programs/foundations-chart-study.jpg",
  },
  {
    label: "Price Action Lab",
    value: "/images/programs/price-action-lab.jpg",
  },
  {
    label: "Prop-Firm Evaluation Lab",
    value: "/images/programs/prop-firm-evaluation-lab.jpg",
  },
  {
    label: "Risk Management Journal",
    value: "/images/programs/risk-management-journal.jpg",
  },
  {
    label: "Cohort Classroom",
    value: "/images/programs/cohort-classroom.jpg",
  },
  {
    label: "Mentorship Roundtable",
    value: "/images/programs/mentorship-roundtable.jpg",
  },
  {
    label: "Trader Coaching Review",
    value: "/images/programs/trader-coaching-review.jpg",
  },
] as const;

function parseOutcomes(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Fetches all client-facing admin-managed data in a single parallel round-trip
 * so the Client Dashboard landing view renders immediately without waterfalls.
 */
export async function getClientHubContent(): Promise<{
  communities: PublicTelegramCommunity[];
  events: PublicManagedEvent[];
  courses: PublicManagedCourse[];
  contactChannels: PublicContactChannel[];
  settings: PublicSystemSetting;
}> {
  try {
    const [communities, events, courses, contactRows, settingRow] = await Promise.all([
      prisma.telegramCommunity.findMany({
        where: { isActive: true },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          handle: true,
          inviteUrl: true,
          description: true,
          category: true,
          memberLabel: true,
          isPrimary: true,
          sortOrder: true,
        },
      }),
      prisma.managedEvent.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          badge: true,
          schedule: true,
          venue: true,
          attendance: true,
          summary: true,
          imageUrl: true,
          galleryImages: true,
          telegramUrl: true,
          registrationUrl: true,
          isFeatured: true,
          sortOrder: true,
        },
      }),
      prisma.managedCourse.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          slug: true,
          code: true,
          category: true,
          level: true,
          duration: true,
          format: true,
          summary: true,
          outcomes: true,
          imageUrl: true,
          targetUrl: true,
          telegramUrl: true,
          isFeatured: true,
          productKind: true,
          isPaid: true,
          priceUsdCents: true,
          priceKes: true,
          billingInterval: true,
          sortOrder: true,
        },
      }),
      prisma.contactChannel.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          kind: true,
          platform: true,
          label: true,
          value: true,
          handle: true,
          sortOrder: true,
        },
      }),
      prisma.systemSetting.findUnique({
        where: { key: "global" },
      }),
    ]);

    return {
      communities,
      events,
      courses: courses.map((course) => ({
        ...course,
        productKind: course.productKind === "MENTORSHIP" ? "MENTORSHIP" : "COURSE",
        billingInterval:
          course.billingInterval === "MONTHLY" || course.billingInterval === "QUARTERLY"
            ? course.billingInterval
            : "ONE_TIME",
        outcomes: parseOutcomes(course.outcomes),
      })),
      contactChannels: contactRows.map((row) => ({
        ...row,
        kind: normalizeContactKind(row.kind),
      })),
      settings: settingRow
        ? {
            dashboardHeadline: settingRow.dashboardHeadline,
            dashboardSubheadline: settingRow.dashboardSubheadline,
            announcementEnabled: settingRow.announcementEnabled,
            announcementText: settingRow.announcementText,
            announcementLink: settingRow.announcementLink,
            admissionsOpen: settingRow.admissionsOpen,
            primaryTelegramUrl: settingRow.primaryTelegramUrl,
            supportContact: settingRow.supportContact,
          }
        : DEFAULT_SYSTEM_SETTING,
    };
  } catch (error) {
    console.error("[academy-content] Failed loading managed content:", error);
    return {
      communities: [],
      events: [],
      courses: [],
      contactChannels: [],
      settings: DEFAULT_SYSTEM_SETTING,
    };
  }
}

export async function getActiveContactChannels(): Promise<
  PublicContactChannel[]
> {
  try {
    const rows = await prisma.contactChannel.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        kind: true,
        platform: true,
        label: true,
        value: true,
        handle: true,
        sortOrder: true,
      },
    });

    return rows.map((row) => ({
      ...row,
      kind: normalizeContactKind(row.kind),
    }));
  } catch {
    return [];
  }
}

export async function getActiveTelegramCommunities(): Promise<
  PublicTelegramCommunity[]
> {
  try {
    return await prisma.telegramCommunity.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        handle: true,
        inviteUrl: true,
        description: true,
        category: true,
        memberLabel: true,
        isPrimary: true,
        sortOrder: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getPublishedManagedEvents(): Promise<
  PublicManagedEvent[]
> {
  try {
    return await prisma.managedEvent.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        badge: true,
        schedule: true,
        venue: true,
        attendance: true,
        summary: true,
        imageUrl: true,
        galleryImages: true,
        telegramUrl: true,
        registrationUrl: true,
        isFeatured: true,
        sortOrder: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getPublishedManagedCourses(): Promise<
  PublicManagedCourse[]
> {
  try {
    const courses = await prisma.managedCourse.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        code: true,
        category: true,
        level: true,
        duration: true,
        format: true,
        summary: true,
        outcomes: true,
        imageUrl: true,
        targetUrl: true,
        telegramUrl: true,
        isFeatured: true,
        productKind: true,
        isPaid: true,
        priceUsdCents: true,
        priceKes: true,
        billingInterval: true,
        sortOrder: true,
      },
    });

    return courses.map((course) => ({
      ...course,
      productKind: course.productKind === "MENTORSHIP" ? "MENTORSHIP" : "COURSE",
      billingInterval:
        course.billingInterval === "MONTHLY" || course.billingInterval === "QUARTERLY"
          ? course.billingInterval
          : "ONE_TIME",
      outcomes: parseOutcomes(course.outcomes),
    }));
  } catch {
    return [];
  }
}
