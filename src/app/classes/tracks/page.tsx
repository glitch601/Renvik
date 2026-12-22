import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, Send } from "lucide-react";
import { auth } from "@/lib/auth";
import { getPublishedManagedCourses } from "@/lib/academy-content";
import { getUserUnlockedItems } from "@/lib/payments/catalog";
import { BRAND_NAME, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { TermsGateModal } from "@/components/terms-gate-modal";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";

export const metadata: Metadata = {
  title: "Specialized Tracks",
  description: `Additional study cohorts and specialized trading tracks at ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default async function TracksPage() {
  const [session, managedCourses] = await Promise.all([
    auth().catch(() => null),
    getPublishedManagedCourses(),
  ]);

  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";
  const unlocked = session?.user?.id
    ? await getUserUnlockedItems(session.user.id)
    : {
        moduleIds: new Set<string>(),
        courseIds: new Set<string>(),
        mentorshipIds: new Set<string>(),
      };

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
            { label: "Specialized Tracks" },
          ]}
          backHref="/classes"
          backLabel="All classes"
          title="Specialized Tracks & Cohorts"
          description="Additional tracks and guided study cohorts published by our education team."
        />

        {managedCourses.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {managedCourses.map((course) => (
              <article
                key={course.id}
                className="glass-card flex flex-col overflow-hidden"
              >
                <div className="relative h-[180px] w-full overflow-hidden">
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
                        "linear-gradient(to top, rgba(6,11,28,0.88) 0%, rgba(6,11,28,0.18) 60%, transparent 100%)",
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
                    <h2
                      className="font-editorial mt-1 mb-1.5 text-[17px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {course.title}
                    </h2>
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
                    {(() => {
                      const isMentorship = course.productKind === "MENTORSHIP";
                      const isUnlocked =
                        isAdmin ||
                        (isMentorship
                          ? unlocked.mentorshipIds.has(course.id)
                          : unlocked.courseIds.has(course.id));
                      const priceUsd = (course.priceUsdCents / 100).toFixed(
                        course.priceUsdCents % 100 === 0 ? 0 : 2,
                      );
                      const checkoutType = isMentorship
                        ? "MENTORSHIP"
                        : "MANAGED_COURSE";
                      const intervalLabel =
                        course.billingInterval === "MONTHLY"
                          ? "/mo"
                          : course.billingInterval === "QUARTERLY"
                            ? "/qtr"
                            : "";

                      if (course.isPaid && course.priceUsdCents > 0 && !isUnlocked) {
                        return (
                          <Link
                            href={
                              isSignedIn
                                ? `/checkout?type=${checkoutType}&id=${encodeURIComponent(course.id)}`
                                : "/auth#signup"
                            }
                            className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
                          >
                            <span>
                              {isSignedIn
                                ? `${isMentorship ? "Join Mentorship" : "Unlock"} ($${priceUsd}${intervalLabel})`
                                : `Sign Up ($${priceUsd}${intervalLabel})`}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        );
                      }

                      return (
                        <Link
                          href={isSignedIn ? course.targetUrl : "/auth#signup"}
                          className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
                        >
                          <span>
                            {isSignedIn
                              ? course.isPaid
                                ? "Open Unlocked"
                                : "Open Track"
                              : "Enroll Free"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      );
                    })()}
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
        ) : (
          <div className="glass-card p-10 text-center">
            <h2
              className="font-editorial m-0 text-[19px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              No specialized tracks published yet
            </h2>
            <p
              className="mx-auto mt-2 mb-6 max-w-[46ch] text-[14px]"
              style={{ color: "var(--muted)" }}
            >
              Start with our 5-module Basic Trading Crash Course or browse live
              webinars in the meantime.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/classes/crash-course"
                className="btn-primary h-10 px-5 text-[13.5px] no-underline"
              >
                Open Crash Course
              </Link>
              <Link
                href="/classes/webinars"
                className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
              >
                Browse Webinars
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
