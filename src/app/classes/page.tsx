import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Send,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getPublishedManagedCourses } from "@/lib/academy-content";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { ClassesHub } from "@/components/classes/classes-hub";
import {
  FULL_COURSE_CATEGORIES,
  getFullWebinars,
  getPublicCourseCategories,
  getPublicWebinars,
  type CourseCategoryId,
} from "@/content/classes";
import { readClassPrefsCookie } from "@/lib/class-cookies";
import { getUserCourseProgress } from "@/lib/course-progress";

export const metadata: Metadata = {
  title: "Classes & Webinars",
  description: `Basic trading industry crash course covering trading basics, prop firms, funded accounts, mechanics, and tools plus live webinars at ${BRAND_NAME}. Educational only.`,
};

export const dynamic = "force-dynamic";

interface ClassesPageProps {
  searchParams: Promise<{
    module?: string | string[];
    lesson?: string | string[];
  }>;
}

export default async function ClassesPage({ searchParams }: ClassesPageProps) {
  const [session, initialPrefs, resolvedSearchParams, managedCourses] =
    await Promise.all([
      auth().catch(() => null),
      readClassPrefsCookie(),
      searchParams,
      getPublishedManagedCourses(),
    ]);

  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);
  const isAdmin = session?.user?.role === "ADMIN";
  const learnerName = session?.user?.name || session?.user?.email || null;

  const progressResult = userId
    ? await getUserCourseProgress(userId)
    : null;

  // Strict server-side access gating:
  // Signed-out visitors only receive read-only brief intros; full course unlocks after login.
  const categories = isSignedIn
    ? FULL_COURSE_CATEGORIES
    : getPublicCourseCategories();

  const webinars = isSignedIn ? getFullWebinars() : getPublicWebinars();

  // Optional deep-link into an in-page module (?module=...&lesson=...)
  const rawModule = Array.isArray(resolvedSearchParams.module)
    ? resolvedSearchParams.module[0]
    : resolvedSearchParams.module;
  const rawLesson = Array.isArray(resolvedSearchParams.lesson)
    ? resolvedSearchParams.lesson[0]
    : resolvedSearchParams.lesson;

  const matchedCategory = rawModule
    ? categories.find((c) => c.id === rawModule) ?? null
    : null;
  const initialModuleId: CourseCategoryId | null = matchedCategory
    ? matchedCategory.id
    : null;
  const initialLessonId: string | null =
    matchedCategory && rawLesson
      ? matchedCategory.lessons.find((l) => l.id === rawLesson)?.id ??
        matchedCategory.lessons[0]?.id ??
        null
      : matchedCategory
        ? matchedCategory.lessons[0]?.id ?? null
        : null;

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      {session?.user?.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <ClassesHub
        brandName={BRAND_NAME}
        isSignedIn={isSignedIn}
        learnerName={learnerName}
        categories={categories}
        webinars={webinars}
        initialProgress={progressResult?.snapshot ?? null}
        initialPrefs={initialPrefs}
        progressSource={progressResult?.source ?? "guest"}
        initialModuleId={initialModuleId}
        initialLessonId={initialLessonId}
      />

      {managedCourses.length > 0 ? (
        <section
          id="additional-courses"
          aria-labelledby="additional-courses-heading"
          className="w-full px-4 pb-12 sm:px-6 lg:px-8 xl:px-10"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--label)" }}
              >
                Admin-Published Tracks &amp; Specializations
              </p>
              <h2
                id="additional-courses-heading"
                className="font-heading mt-1 mb-0 text-[22px] font-extrabold sm:text-[26px]"
                style={{ color: "var(--text)" }}
              >
                Additional Courses &amp; Study Cohorts
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {managedCourses.map((course) => (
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
                      background: "linear-gradient(90deg, var(--p1), var(--p2))",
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
                    <h3
                      className="font-heading mt-1 mb-1.5 text-[17px] font-bold"
                      style={{ color: "var(--text)" }}
                    >
                      {course.title}
                    </h3>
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
                    <Link
                      href={isSignedIn ? course.targetUrl : "/auth#signup"}
                      className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
                    >
                      <span>{isSignedIn ? "Open Track" : "Enroll Free"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {course.telegramUrl ? (
                      <a
                        href={course.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary h-9 px-3 text-[12.5px] no-underline"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Telegram</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
