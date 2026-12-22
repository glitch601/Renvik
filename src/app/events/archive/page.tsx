import type { Metadata } from "next";
import Image from "next/image";
import { CalendarCheck2, CheckCircle2, MapPin, Sparkles, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { PageBreadcrumbHeader } from "@/components/page-breadcrumb-header";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { PAST_ARCHIVE_EVENTS } from "@/content/landing";
import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
  REBRAND_YEAR,
} from "@/lib/brand";

export const metadata: Metadata = {
  title: "Past Events & Rebrand Archive",
  description: `Verified ${FOUNDING_YEAR}–2026 event archive documenting the ${LEGACY_BRAND_NAME} to ${BRAND_NAME} global rebrand.`,
};

export const dynamic = "force-dynamic";

export default async function EventArchivePage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />

      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PageBreadcrumbHeader
          breadcrumbs={[
            { label: "Events", href: "/events" },
            { label: "Past Archive" },
          ]}
          backHref="/events"
          backLabel="All events"
          title="Past Events & Rebrand Archive"
          description={`Documented summits and clinics from ${FOUNDING_YEAR} to 2026 — including our October ${REBRAND_YEAR} transition from ${LEGACY_BRAND_NAME} to ${BRAND_NAME}.`}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {PAST_ARCHIVE_EVENTS.map((pastEv) => (
            <article
              key={pastEv.id}
              id={pastEv.id}
              className="glass-card flex scroll-mt-24 flex-col overflow-hidden"
              style={
                pastEv.isRebrandMilestone
                  ? {
                      borderColor: "rgba(251, 191, 36, 0.48)",
                      backgroundImage:
                        "radial-gradient(360px 220px at 95% 8%, rgba(56, 189, 248, 0.14), transparent 72%)",
                    }
                  : undefined
              }
            >
              <div className="relative h-[220px] w-full overflow-hidden">
                <Image
                  src={pastEv.imageUrl}
                  alt={pastEv.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(6, 11, 28, 0.90) 0%, rgba(6, 11, 28, 0.22) 58%, transparent 100%)",
                  }}
                />
                <div className="absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-extrabold tracking-[0.08em] uppercase"
                    style={
                      pastEv.isRebrandMilestone
                        ? {
                            backgroundColor: "#FBBF24",
                            color: "#041522",
                          }
                        : {
                            backgroundColor: "rgba(14, 165, 233, 0.85)",
                            color: "#F1F5FF",
                          }
                    }
                  >
                    {pastEv.isRebrandMilestone ? (
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <CalendarCheck2 className="h-3 w-3" aria-hidden="true" />
                    )}
                    {pastEv.eraBadge}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-bold text-[#F1F5FF]"
                    style={{
                      backgroundColor: "rgba(6, 11, 28, 0.82)",
                      border: "1px solid rgba(148, 163, 184, 0.3)",
                    }}
                  >
                    {pastEv.dateLabel} &bull; Completed
                  </span>
                </div>

                <div className="absolute right-4 bottom-3.5 left-4 flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-[#E2E8F0]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#38BDF8]"
                      aria-hidden="true"
                    />
                    {pastEv.venue}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#FBBF24]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {pastEv.attendance}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <h2
                    className="font-editorial m-0 text-[18.5px] font-semibold leading-snug"
                    style={{ color: "var(--text)" }}
                  >
                    {pastEv.title}
                  </h2>
                  <p
                    className="mt-2.5 mb-0 text-[13.5px] leading-[1.62]"
                    style={{ color: "var(--muted)" }}
                  >
                    {pastEv.summary}
                  </p>

                  <ul className="mt-4 mb-0 list-none space-y-2 p-0">
                    {pastEv.techAndOutcomeHighlights.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-[12.5px] leading-[1.5]"
                        style={{ color: "var(--text)" }}
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <PortfolioFooter activePage="events" contactChannels={contactChannels} />
    </div>
  );
}
