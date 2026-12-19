import { prisma } from "@/lib/prisma";
import {
  ALL_LESSON_IDS,
  CRASH_COURSE_SLUG,
} from "@/content/classes";
import {
  readCourseProgressCacheCookie,
  type CourseProgressSnapshot,
  type LessonProgressRecord,
} from "@/lib/class-cookies";

export function createEmptyProgressSnapshot(
  userId: string,
  courseSlug = CRASH_COURSE_SLUG,
): CourseProgressSnapshot {
  return {
    userId,
    courseSlug,
    startedAt: null,
    lastLessonId: null,
    lastAccessedAt: null,
    completedAt: null,
    lessons: {},
    webinarIds: [],
    cachedAt: Date.now(),
  };
}

/**
 * Loads the authenticated user's crash course progress & webinar RSVPs.
 * Fast path: returns verified HMAC-signed cookie snapshot (zero DB latency) when fresh.
 * Fallback: queries PostgreSQL via Prisma as authoritative record store.
 */
export async function getUserCourseProgress(
  userId: string,
  options?: { bypassCookieCache?: boolean },
): Promise<{ snapshot: CourseProgressSnapshot; source: "cookie" | "db" | "empty" }> {
  if (!options?.bypassCookieCache) {
    const cached = await readCourseProgressCacheCookie(
      userId,
      CRASH_COURSE_SLUG,
    );
    if (cached) {
      return { snapshot: cached, source: "cookie" };
    }
  }

  try {
    const [enrollment, lessonRows, webinarRows] = await Promise.all([
      prisma.courseEnrollment.findUnique({
        where: {
          userId_courseSlug: {
            userId,
            courseSlug: CRASH_COURSE_SLUG,
          },
        },
      }),
      prisma.lessonProgress.findMany({
        where: {
          userId,
          courseSlug: CRASH_COURSE_SLUG,
        },
      }),
      prisma.webinarRegistration.findMany({
        where: { userId },
        select: { webinarId: true },
      }),
    ]);

    const lessons: Record<string, LessonProgressRecord> = {};
    for (const row of lessonRows) {
      if (!ALL_LESSON_IDS.has(row.lessonId)) continue;
      lessons[row.lessonId] = {
        lessonId: row.lessonId,
        status: row.status === "completed" ? "completed" : "in_progress",
        startedAt: row.startedAt.toISOString(),
        completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      };
    }

    const snapshot: CourseProgressSnapshot = {
      userId,
      courseSlug: CRASH_COURSE_SLUG,
      startedAt: enrollment?.startedAt ? enrollment.startedAt.toISOString() : null,
      lastLessonId: enrollment?.lastLessonId ?? null,
      lastAccessedAt: enrollment?.lastAccessedAt
        ? enrollment.lastAccessedAt.toISOString()
        : null,
      completedAt: enrollment?.completedAt
        ? enrollment.completedAt.toISOString()
        : null,
      lessons,
      webinarIds: webinarRows.map((w) => w.webinarId),
      cachedAt: Date.now(),
    };

    return { snapshot, source: "db" };
  } catch (error) {
    console.error("[course-progress] Failed to load progress from DB:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return {
      snapshot: createEmptyProgressSnapshot(userId),
      source: "empty",
    };
  }
}
