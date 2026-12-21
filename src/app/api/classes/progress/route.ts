import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ALL_LESSON_IDS,
  CRASH_COURSE_SLUG,
  FREE_CORE_LESSON_IDS,
} from "@/content/classes";
import { writeCourseProgressCacheCookie } from "@/lib/class-cookies";
import { getUserCourseProgress } from "@/lib/course-progress";

const progressActionSchema = z.strictObject({
  action: z.enum([
    "start_course",
    "start_lesson",
    "complete_lesson",
    "reopen_lesson",
  ]),
  lessonId: z.string().min(2).max(64).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Sign in to access course progress tracking." },
      { status: 401 },
    );
  }

  const { snapshot, source } = await getUserCourseProgress(session.user.id);
  if (source === "db") {
    await writeCourseProgressCacheCookie(snapshot);
  }

  return NextResponse.json(
    { ok: true, progress: snapshot, cacheSource: source },
    { status: 200 },
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Please sign in to start and track your course." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = progressActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid progress update request." },
      { status: 400 },
    );
  }

  const { action, lessonId } = parsed.data;
  const userId = session.user.id;

  if (action !== "start_course") {
    if (!lessonId || !ALL_LESSON_IDS.has(lessonId)) {
      return NextResponse.json(
        { ok: false, message: "Unknown lesson identifier." },
        { status: 400 },
      );
    }
  } else if (lessonId && !ALL_LESSON_IDS.has(lessonId)) {
    return NextResponse.json(
      { ok: false, message: "Unknown lesson identifier." },
      { status: 400 },
    );
  }

  const now = new Date();
  const targetLessonId = lessonId ?? "bas-101";

  try {
    // 1. Ensure course enrollment exists and update last accessed timestamp
    await prisma.courseEnrollment.upsert({
      where: {
        userId_courseSlug: {
          userId,
          courseSlug: CRASH_COURSE_SLUG,
        },
      },
      create: {
        userId,
        courseSlug: CRASH_COURSE_SLUG,
        startedAt: now,
        lastLessonId: targetLessonId,
        lastAccessedAt: now,
      },
      update: {
        lastLessonId: targetLessonId,
        lastAccessedAt: now,
      },
    });

    // 2. Apply lesson-level state transition
    if (action === "start_lesson" || action === "start_course") {
      const existing = await prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId,
            lessonId: targetLessonId,
          },
        },
        select: { id: true },
      });

      if (!existing) {
        await prisma.lessonProgress.create({
          data: {
            userId,
            courseSlug: CRASH_COURSE_SLUG,
            lessonId: targetLessonId,
            status: "in_progress",
            startedAt: now,
          },
        });
      }
    } else if (action === "complete_lesson" && lessonId) {
      await prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId,
            lessonId,
          },
        },
        create: {
          userId,
          courseSlug: CRASH_COURSE_SLUG,
          lessonId,
          status: "completed",
          startedAt: now,
          completedAt: now,
        },
        update: {
          status: "completed",
          completedAt: now,
        },
      });
    } else if (action === "reopen_lesson" && lessonId) {
      await prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId,
            lessonId,
          },
        },
        create: {
          userId,
          courseSlug: CRASH_COURSE_SLUG,
          lessonId,
          status: "in_progress",
          startedAt: now,
          completedAt: null,
        },
        update: {
          status: "in_progress",
          completedAt: null,
        },
      });
    }

    // 3. Recompute core course completion status (for certificate eligibility)
    const completedRows = await prisma.lessonProgress.findMany({
      where: {
        userId,
        courseSlug: CRASH_COURSE_SLUG,
        status: "completed",
      },
      select: { lessonId: true },
    });

    const coreDoneCount = completedRows.filter((r) =>
      FREE_CORE_LESSON_IDS.has(r.lessonId),
    ).length;
    const isAllCompleted = coreDoneCount >= FREE_CORE_LESSON_IDS.size;
    await prisma.courseEnrollment.update({
      where: {
        userId_courseSlug: {
          userId,
          courseSlug: CRASH_COURSE_SLUG,
        },
      },
      data: {
        completedAt: isAllCompleted ? now : null,
      },
    });

    // 4. Reload fresh snapshot and update fast cookie cache
    const { snapshot } = await getUserCourseProgress(userId, {
      bypassCookieCache: true,
    });
    await writeCourseProgressCacheCookie(snapshot);

    return NextResponse.json(
      { ok: true, progress: snapshot },
      { status: 200 },
    );
  } catch (error) {
    console.error("[api/classes/progress] Error saving progress:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Could not save your course progress right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
