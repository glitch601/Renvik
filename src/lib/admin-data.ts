import { prisma } from "@/lib/prisma";
import { DEFAULT_SYSTEM_SETTING } from "@/lib/academy-content";
import { normalizeContactKind } from "@/lib/contact-channels";

export async function getAdminManagementSnapshot() {
  const startedAt = Date.now();

  const [
    totalUsers,
    verifiedUsers,
    adminUsers,
    activeDeviceSessions,
    revokedDeviceSessions,
    expiredOtpCount,
    totalEnrollments,
    completedLessons,
    webinarRegistrationsCount,
    communities,
    contactChannels,
    events,
    courses,
    users,
    recentEnrollments,
    recentLessons,
    recentWebinars,
    activeSessionsList,
    settingsRow,
    completedPaymentsCount,
    awaitingVerificationCount,
    revenueAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { emailVerified: { not: null } } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.userSession.count({ where: { revokedAt: null } }),
    prisma.userSession.count({ where: { revokedAt: { not: null } } }),
    prisma.otpToken.count({
      where: {
        OR: [{ expiresAt: { lt: new Date() } }, { consumedAt: { not: null } }],
      },
    }),
    prisma.courseEnrollment.count(),
    prisma.lessonProgress.count({ where: { status: "completed" } }),
    prisma.webinarRegistration.count(),
    prisma.telegramCommunity.findMany({
      orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.contactChannel.findMany({
      orderBy: [{ kind: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.managedEvent.findMany({
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.managedCourse.findMany({
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        termsVersion: true,
        createdAt: true,
        _count: {
          select: {
            courseEnrollments: true,
            lessonProgress: true,
            webinarRegistrations: true,
            deviceSessions: { where: { revokedAt: null } },
          },
        },
      },
    }),
    prisma.courseEnrollment.findMany({
      orderBy: { lastAccessedAt: "desc" },
      take: 25,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.lessonProgress.findMany({
      orderBy: { updatedAt: "desc" },
      take: 25,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.webinarRegistration.findMany({
      orderBy: { registeredAt: "desc" },
      take: 25,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.userSession.findMany({
      where: { revokedAt: null },
      orderBy: { lastActiveAt: "desc" },
      take: 30,
      include: {
        user: { select: { name: true, email: true, role: true } },
      },
    }),
    prisma.systemSetting.findUnique({ where: { key: "global" } }),
    prisma.paymentTransaction.count({ where: { status: "COMPLETED" } }).catch(() => 0),
    prisma.paymentTransaction.count({ where: { status: "AWAITING_VERIFICATION" } }).catch(() => 0),
    prisma.paymentTransaction
      .aggregate({
        where: { status: "COMPLETED" },
        _sum: { usdEquivalentCents: true },
      })
      .catch(() => ({ _sum: { usdEquivalentCents: 0 } })),
  ]);

  const dbLatencyMs = Math.max(1, Date.now() - startedAt);

  return {
    stats: {
      totalUsers,
      verifiedUsers,
      adminUsers,
      activeDeviceSessions,
      revokedDeviceSessions,
      expiredOtpCount,
      totalEnrollments,
      completedLessons,
      webinarRegistrations: webinarRegistrationsCount,
      activeCommunities: communities.filter((c) => c.isActive).length,
      totalCommunities: communities.length,
      activeContacts: contactChannels.filter((c) => c.isActive).length,
      totalContacts: contactChannels.length,
      publishedEvents: events.filter((e) => e.isPublished).length,
      totalEvents: events.length,
      publishedCourses: courses.filter((c) => c.isPublished).length,
      totalCourses: courses.length,
      completedPayments: completedPaymentsCount,
      awaitingVerificationPayments: awaitingVerificationCount,
      totalRevenueUsdCents: revenueAgg._sum.usdEquivalentCents ?? 0,
      dbLatencyMs,
    },
    communities,
    contactChannels: contactChannels.map((c) => ({
      id: c.id,
      kind: normalizeContactKind(c.kind),
      platform: c.platform,
      label: c.label,
      value: c.value,
      handle: c.handle,
      isActive: c.isActive,
      sortOrder: c.sortOrder,
    })),
    events,
    courses,
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: (u.role === "ADMIN" ? "ADMIN" : "USER") as "USER" | "ADMIN",
      emailVerified: u.emailVerified?.toISOString() ?? null,
      termsVersion: u.termsVersion,
      createdAt: u.createdAt.toISOString(),
      enrollmentsCount: u._count.courseEnrollments,
      lessonProgressCount: u._count.lessonProgress,
      webinarsCount: u._count.webinarRegistrations,
      activeSessionsCount: u._count.deviceSessions,
    })),
    interactions: {
      enrollments: recentEnrollments.map((row) => ({
        id: row.id,
        userName: row.user.name || row.user.email,
        userEmail: row.user.email,
        courseSlug: row.courseSlug,
        lastLessonId: row.lastLessonId,
        lastAccessedAt: row.lastAccessedAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
      })),
      lessons: recentLessons.map((row) => ({
        id: row.id,
        userName: row.user.name || row.user.email,
        userEmail: row.user.email,
        courseSlug: row.courseSlug,
        lessonId: row.lessonId,
        status: row.status,
        updatedAt: row.updatedAt.toISOString(),
      })),
      webinars: recentWebinars.map((row) => ({
        id: row.id,
        userName: row.user.name || row.user.email,
        userEmail: row.user.email,
        webinarId: row.webinarId,
        registeredAt: row.registeredAt.toISOString(),
      })),
      sessions: activeSessionsList.map((row) => ({
        id: row.id,
        userName: row.user.name || row.user.email,
        userEmail: row.user.email,
        userRole: row.user.role === "ADMIN" ? "ADMIN" : "USER",
        userAgent: row.userAgent || "Unknown Device",
        createdAt: row.createdAt.toISOString(),
        lastActiveAt: row.lastActiveAt.toISOString(),
      })),
    },
    settings: settingsRow
      ? {
          dashboardHeadline: settingsRow.dashboardHeadline,
          dashboardSubheadline: settingsRow.dashboardSubheadline,
          announcementEnabled: settingsRow.announcementEnabled,
          announcementText: settingsRow.announcementText,
          announcementLink: settingsRow.announcementLink ?? "",
          admissionsOpen: settingsRow.admissionsOpen,
          primaryTelegramUrl: settingsRow.primaryTelegramUrl,
          supportContact: settingsRow.supportContact,
        }
      : {
          ...DEFAULT_SYSTEM_SETTING,
          announcementLink: DEFAULT_SYSTEM_SETTING.announcementLink ?? "",
        },
  };
}
