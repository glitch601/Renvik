import crypto from "node:crypto";
import { cookies } from "next/headers";

const isProd = process.env.NODE_ENV === "production";

export const CLASS_PREFS_COOKIE = "ta_class_prefs";
export const COURSE_CACHE_COOKIE = "ta_course_cache";
export const RETURN_TO_COOKIE = "ta_return_to";

export interface ClassPrefsCookie {
  activeCategory: string;
  activeTab: "all" | "course" | "webinars";
  lastLessonId: string | null;
  webinarFilter: "all" | "live" | "replay";
}

export const DEFAULT_CLASS_PREFS: ClassPrefsCookie = {
  activeCategory: "all",
  activeTab: "all",
  lastLessonId: null,
  webinarFilter: "all",
};

export interface LessonProgressRecord {
  lessonId: string;
  status: "in_progress" | "completed";
  startedAt: string;
  completedAt: string | null;
}

export interface CourseProgressSnapshot {
  userId: string;
  courseSlug: string;
  startedAt: string | null;
  lastLessonId: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
  lessons: Record<string, LessonProgressRecord>;
  webinarIds: string[];
  cachedAt: number;
}

function getCookieSigningSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    "dev-only-class-cookie-secret-change-in-production"
  );
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getCookieSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

function verifySignedPayload(raw: string): string | null {
  const dotIndex = raw.lastIndexOf(".");
  if (dotIndex <= 0) return null;
  const encodedPayload = raw.slice(0, dotIndex);
  const providedSig = raw.slice(dotIndex + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signPayload(encodedPayload);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    return Buffer.from(encodedPayload, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

export function sanitizeReturnToPath(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  // Only allow safe internal relative paths (prevent open redirects)
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.length > 160
  ) {
    return null;
  }
  const allowedPrefixes = ["/classes", "/dashboard", "/events", "/programs"];
  if (!allowedPrefixes.some((prefix) => trimmed.startsWith(prefix))) {
    return null;
  }
  return trimmed;
}

export async function readClassPrefsCookie(): Promise<ClassPrefsCookie> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(CLASS_PREFS_COOKIE)?.value;
    if (!raw) return DEFAULT_CLASS_PREFS;

    const decoded = decodeURIComponent(raw);
    const parsed = JSON.parse(decoded) as Partial<ClassPrefsCookie>;

    const activeTab =
      parsed.activeTab === "course" || parsed.activeTab === "webinars"
        ? parsed.activeTab
        : "all";
    const webinarFilter =
      parsed.webinarFilter === "live" || parsed.webinarFilter === "replay"
        ? parsed.webinarFilter
        : "all";

    return {
      activeCategory:
        typeof parsed.activeCategory === "string" &&
        parsed.activeCategory.length <= 48
          ? parsed.activeCategory
          : "all",
      activeTab,
      lastLessonId:
        typeof parsed.lastLessonId === "string" &&
        parsed.lastLessonId.length <= 64
          ? parsed.lastLessonId
          : null,
      webinarFilter,
    };
  } catch {
    return DEFAULT_CLASS_PREFS;
  }
}

export async function readCourseProgressCacheCookie(
  expectedUserId: string,
  courseSlug: string,
): Promise<CourseProgressSnapshot | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COURSE_CACHE_COOKIE)?.value;
    if (!raw) return null;

    const verifiedJson = verifySignedPayload(raw);
    if (!verifiedJson) return null;

    const parsed = JSON.parse(verifiedJson) as CourseProgressSnapshot;
    if (
      parsed.userId !== expectedUserId ||
      parsed.courseSlug !== courseSlug ||
      typeof parsed.cachedAt !== "number"
    ) {
      return null;
    }

    // Cache valid for 5 minutes for instant SSR hydration without extra DB load
    const maxAgeMs = 5 * 60 * 1000;
    if (Date.now() - parsed.cachedAt > maxAgeMs) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function writeCourseProgressCacheCookie(
  snapshot: CourseProgressSnapshot,
): Promise<void> {
  try {
    const cookieStore = await cookies();
    const encoded = Buffer.from(JSON.stringify(snapshot), "utf8").toString(
      "base64url",
    );
    const signed = `${encoded}.${signPayload(encoded)}`;

    // Keep well under 4KB browser cookie limit
    if (signed.length > 3600) {
      return;
    }

    cookieStore.set(COURSE_CACHE_COOKIE, signed, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 5 * 60, // 5 minutes
    });
  } catch {
    // Setting cookies is only allowed in Route Handlers / Server Actions; safely ignore if called elsewhere.
  }
}

export async function clearCourseProgressCacheCookie(): Promise<void> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(COURSE_CACHE_COOKIE);
  } catch {
    // Ignore outside mutable cookie context
  }
}

export async function consumeReturnToCookie(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(RETURN_TO_COOKIE)?.value;
    const safePath = sanitizeReturnToPath(raw ? decodeURIComponent(raw) : null);
    if (raw) {
      cookieStore.delete(RETURN_TO_COOKIE);
    }
    return safePath;
  } catch {
    return null;
  }
}
