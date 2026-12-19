import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { CRASH_COURSE_META } from "@/content/classes";
import { getClientHubContent } from "@/lib/academy-content";
import { getUserCourseProgress } from "@/lib/course-progress";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { ClientDashboardHub } from "@/components/dashboard/client-dashboard-hub";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth#signin");
  }

  // Administrators use the dedicated Management & Maintenance Portal,
  // not the student trading paths / client landing dashboard.
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }

  const displayName = session.user.name || session.user.email || "Learner";
  const isAdmin = false;

  // Parallel server fetch so the Client Dashboard landing screen renders immediately
  const [{ snapshot: courseProgress }, hubContent] = await Promise.all([
    getUserCourseProgress(session.user.id),
    getClientHubContent(),
  ]);

  const completedLessons = Object.values(courseProgress.lessons).filter(
    (item) => item.status === "completed",
  ).length;
  const coursePercent = Math.round(
    (completedLessons / CRASH_COURSE_META.totalLessons) * 100,
  );

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn isAdmin={isAdmin} />

      {session.user.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <ClientDashboardHub
        brandName={BRAND_NAME}
        displayName={displayName}
        isAdmin={isAdmin}
        revokedOldestSession={Boolean(session.revokedOldestSession)}
        courseStarted={Boolean(courseProgress.startedAt)}
        completedLessons={completedLessons}
        totalLessons={CRASH_COURSE_META.totalLessons}
        coursePercent={coursePercent}
        communities={hubContent.communities}
        contactChannels={hubContent.contactChannels}
        events={hubContent.events}
        courses={hubContent.courses}
        settings={hubContent.settings}
      />
    </div>
  );
}
