import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { FREE_CORE_LESSON_IDS } from "@/content/classes";
import { getClientHubContent } from "@/lib/academy-content";
import { getUserCourseProgress } from "@/lib/course-progress";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { ClientDashboardHub } from "@/components/dashboard/client-dashboard-hub";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ section?: string | string[] }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth#signin");
  }

  // Administrators use the dedicated Management & Maintenance Portal,
  // not the student trading paths / client landing dashboard.
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }

  const resolvedSearch = searchParams ? await searchParams : {};
  const rawSection = Array.isArray(resolvedSearch.section)
    ? resolvedSearch.section[0]
    : resolvedSearch.section;

  const displayName = session.user.name || session.user.email || "Learner";
  const email = session.user.email || "";
  const isAdmin = false;

  // Parallel server fetch so the Client Dashboard landing screen renders immediately
  const [{ snapshot: courseProgress }, hubContent] = await Promise.all([
    getUserCourseProgress(session.user.id),
    getClientHubContent(),
  ]);

  const completedLessonIds = Object.values(courseProgress.lessons)
    .filter((item) => item.status === "completed")
    .map((item) => item.lessonId);
  const completedCoreLessons = completedLessonIds.filter((id) =>
    FREE_CORE_LESSON_IDS.has(id),
  ).length;
  const totalCoreLessons = FREE_CORE_LESSON_IDS.size;
  const coursePercent =
    totalCoreLessons > 0
      ? Math.round((completedCoreLessons / totalCoreLessons) * 100)
      : 0;

  return (
    <>
      {session.user.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <ClientDashboardHub
        brandName={BRAND_NAME}
        displayName={displayName}
        email={email}
        isAdmin={isAdmin}
        revokedOldestSession={Boolean(session.revokedOldestSession)}
        courseStarted={Boolean(courseProgress.startedAt)}
        completedLessons={completedCoreLessons}
        totalLessons={totalCoreLessons}
        coursePercent={coursePercent}
        completedLessonIds={completedLessonIds}
        courseCompletedAt={courseProgress.completedAt}
        initialSection={rawSection}
        communities={hubContent.communities}
        contactChannels={hubContent.contactChannels}
        events={hubContent.events}
        courses={hubContent.courses}
        settings={hubContent.settings}
      />
    </>
  );
}
