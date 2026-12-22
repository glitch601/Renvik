import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { ModulePageClient } from "@/components/classes/module-page-client";
import {
  FULL_COURSE_CATEGORIES,
  getFullWebinars,
  getPublicCourseCategories,
  getPublicWebinars,
  type FullCourseCategory,
  type PublicCourseCategory,
} from "@/content/classes";
import { getUserCourseProgress } from "@/lib/course-progress";
import { getUserUnlockedItems } from "@/lib/payments/catalog";

export const dynamic = "force-dynamic";

interface ModulePageProps {
  params: Promise<{ moduleId: string }>;
  searchParams: Promise<{ lesson?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: ModulePageProps): Promise<Metadata> {
  const { moduleId } = await params;
  const cat = FULL_COURSE_CATEGORIES.find((c) => c.id === moduleId);
  if (!cat) return { title: "Module Not Found" };
  return {
    title: `${cat.shortTitle} — Crash Course`,
    description: `${cat.briefSummary} Educational curriculum at ${BRAND_NAME}.`,
  };
}

export default async function CrashCourseModulePage({
  params,
  searchParams,
}: ModulePageProps) {
  const [{ moduleId }, resolvedSearch, session] = await Promise.all([
    params,
    searchParams,
    auth().catch(() => null),
  ]);

  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);
  const isAdmin = session?.user?.role === "ADMIN";
  const learnerName = session?.user?.name || session?.user?.email || null;
  const learnerEmail = session?.user?.email || null;

  const unlocked = userId
    ? await getUserUnlockedItems(userId)
    : { moduleIds: new Set<string>(), courseIds: new Set<string>(), mentorshipIds: new Set<string>() };
  const unlockedModuleIds = isAdmin
    ? FULL_COURSE_CATEGORIES.filter((c) => c.isPaid).map((c) => c.id)
    : Array.from(unlocked.moduleIds);
  const unlockedModuleSet = new Set(unlockedModuleIds);

  // Server-side paywall: never serialize paid full lesson content unless the user
  // holds an active CourseEntitlement (or is an ADMIN).
  const publicCats = getPublicCourseCategories();
  const categories: readonly (FullCourseCategory | PublicCourseCategory)[] = isSignedIn
    ? FULL_COURSE_CATEGORIES.map((cat) => {
        if (!cat.isPaid || unlockedModuleSet.has(cat.id)) {
          return cat;
        }
        return publicCats.find((p) => p.id === cat.id) ?? cat;
      })
    : publicCats;

  const matched = categories.find((c) => c.id === moduleId);
  if (!matched) {
    notFound();
  }

  const progressResult = userId ? await getUserCourseProgress(userId) : null;
  const webinars = isSignedIn ? getFullWebinars() : getPublicWebinars();

  const rawLesson = Array.isArray(resolvedSearch.lesson)
    ? resolvedSearch.lesson[0]
    : resolvedSearch.lesson;
  const validLesson =
    rawLesson && matched.lessons.some((l) => l.id === rawLesson)
      ? rawLesson
      : null;

  return (
    <>
      {session?.user?.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <ModulePageClient
        categories={categories}
        activeModuleId={matched.id}
        initialLessonId={validLesson}
        webinars={webinars}
        isSignedIn={isSignedIn}
        isAdmin={isAdmin}
        unlockedModuleIds={unlockedModuleIds}
        learnerName={learnerName}
        learnerEmail={learnerEmail}
        initialProgress={progressResult?.snapshot ?? null}
        progressSource={progressResult?.source ?? "guest"}
      />
    </>
  );
}
