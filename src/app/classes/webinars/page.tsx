import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import { WebinarsStudioClient } from "@/components/classes/webinars-studio-client";
import { getFullWebinars, getPublicWebinars } from "@/content/classes";
import { getUserCourseProgress } from "@/lib/course-progress";

export const metadata: Metadata = {
  title: "Live & Replay Webinars",
  description: `Reserve seats for live UTC trading webinars and watch on-demand studio replays at ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default async function WebinarsPage() {
  const session = await auth().catch(() => null);
  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);
  const isAdmin = session?.user?.role === "ADMIN";

  const progressResult = userId ? await getUserCourseProgress(userId) : null;
  const webinars = isSignedIn ? getFullWebinars() : getPublicWebinars();

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      {session?.user?.requiresTermsAcceptance ? (
        <TermsGateModal termsVersion={CURRENT_TERMS_VERSION} />
      ) : null}

      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PageBreadcrumbHeader
          breadcrumbs={[
            { label: "Classes", href: "/classes" },
            { label: "Webinars" },
          ]}
          backHref="/classes"
          backLabel="All classes"
          title="Live & Replay Webinars"
          description={
            isSignedIn
              ? "Reserve seats for upcoming live sessions or save on-demand studio replays to your study record."
              : "Browse upcoming session topics below. Sign in to unlock full agendas and reserve seats."
          }
          actions={
            !isSignedIn ? (
              <Link
                href="/auth#signin"
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                Sign in to reserve
              </Link>
            ) : undefined
          }
        />

        <WebinarsStudioClient
          webinars={webinars}
          isSignedIn={isSignedIn}
          initialProgress={progressResult?.snapshot ?? null}
        />
      </main>
    </div>
  );
}
