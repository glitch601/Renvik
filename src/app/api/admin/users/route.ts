import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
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
  });

  return NextResponse.json({
    ok: true,
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role === "ADMIN" ? "ADMIN" : "USER",
      emailVerified: u.emailVerified?.toISOString() ?? null,
      termsVersion: u.termsVersion,
      createdAt: u.createdAt.toISOString(),
      enrollmentsCount: u._count.courseEnrollments,
      lessonProgressCount: u._count.lessonProgress,
      webinarsCount: u._count.webinarRegistrations,
      activeSessionsCount: u._count.deviceSessions,
    })),
  });
}
