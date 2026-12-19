import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ALL_WEBINAR_IDS } from "@/content/classes";
import { writeCourseProgressCacheCookie } from "@/lib/class-cookies";
import { getUserCourseProgress } from "@/lib/course-progress";

const webinarActionSchema = z.strictObject({
  webinarId: z.string().min(2).max(64),
  action: z.enum(["reserve", "cancel"]),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Please sign in to reserve a webinar seat." },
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

  const parsed = webinarActionSchema.safeParse(body);
  if (!parsed.success || !ALL_WEBINAR_IDS.has(parsed.data.webinarId)) {
    return NextResponse.json(
      { ok: false, message: "Invalid webinar selection." },
      { status: 400 },
    );
  }

  const { webinarId, action } = parsed.data;
  const userId = session.user.id;

  try {
    if (action === "reserve") {
      await prisma.webinarRegistration.upsert({
        where: {
          userId_webinarId: { userId, webinarId },
        },
        create: {
          userId,
          webinarId,
        },
        update: {},
      });
    } else {
      await prisma.webinarRegistration.deleteMany({
        where: { userId, webinarId },
      });
    }

    const { snapshot } = await getUserCourseProgress(userId, {
      bypassCookieCache: true,
    });
    await writeCourseProgressCacheCookie(snapshot);

    return NextResponse.json(
      { ok: true, progress: snapshot },
      { status: 200 },
    );
  } catch (error) {
    console.error("[api/classes/webinars] Error updating webinar RSVP:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Could not update your webinar reservation right now.",
      },
      { status: 500 },
    );
  }
}
