import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  GraduationCap,
  Handshake,
  Users,
} from "lucide-react";
import type { ProgramPortfolioItem } from "@/content/programs-portfolio";

export function ProgramsPortfolioGrid({
  items,
}: {
  items: readonly ProgramPortfolioItem[];
}) {
  const featured = items.slice(0, 3);

  return (
    <section
      id="programs-portfolio"
      className="scroll-mt-20 space-y-8"
      aria-labelledby="programs-portfolio-heading"
    >
      {/* Editorial Section Header — No Filters */}
      <div className="max-w-[70ch]">
        <p
          className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
          style={{ color: "var(--label)" }}
        >
          Featured Cohort Briefings &amp; Core Tracks
        </p>
        <h2
          id="programs-portfolio-heading"
          className="font-heading mt-2 mb-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em] sm:text-[34px]"
          style={{ color: "var(--text)" }}
        >
          Three Flagship Programs From First Chart to Prop-Firm Readiness
        </h2>
        <p
          className="m-0 text-[14.5px] leading-[1.65]"
          style={{ color: "var(--muted)" }}
        >
          Each flagship track pairs multi-timezone live execution labs (UTC /
          GMT / EST) with AI-assisted trade ledger diagnostics, global
          accountability pods across 38+ countries, and direct B2B sponsorship
          pathways for international proprietary trading firms.
        </p>
      </div>

      {/* 3 Alternating Editorial Article Rows (Photo Left -> Right -> Left) */}
      <div className="space-y-12 lg:space-y-16">
        {featured.map((prog, index) => {
          const reverseOnDesktop = index % 2 === 1;
          const issueNumber = String(index + 1).padStart(2, "0");
          const badgeSuffix = prog.badge.replace(/^Track\s+\d+\s*•\s*/i, "");
          const normalizedBadge = `Track ${issueNumber} • ${badgeSuffix}`;

          return (
            <article
              key={prog.id}
              id={prog.id}
              className="group grid scroll-mt-24 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10"
            >
              {/* Photo Column */}
              <div
                className={`relative min-h-[250px] w-full overflow-hidden rounded-[24px] bg-[#060B1C] sm:min-h-[310px] lg:col-span-6 lg:min-h-[380px] ${
                  reverseOnDesktop ? "lg:order-2" : "lg:order-1"
                }`}
                style={{ border: "1px solid var(--line)" }}
              >
                <Image
                  src={prog.imageUrl}
                  alt={prog.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${prog.imagePosition ?? "object-center"}`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(6, 11, 28, 0.88) 0%, rgba(6, 11, 28, 0.18) 52%, rgba(6, 11, 28, 0.35) 100%)",
                  }}
                />

                {/* Top Overlay Badges */}
                <div className="absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.11em] uppercase text-[#F1F5FF]"
                    style={{
                      backgroundColor: "rgba(14, 165, 233, 0.28)",
                      border: "1px solid rgba(56, 189, 248, 0.45)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {normalizedBadge}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-[#F1F5FF]"
                    style={{
                      backgroundColor: "rgba(6, 11, 28, 0.78)",
                      border: "1px solid rgba(120, 150, 210, 0.28)",
                    }}
                  >
                    <Users
                      className="h-3.5 w-3.5 text-[#FBBF24]"
                      aria-hidden="true"
                    />
                    {prog.cohortSize}
                  </span>
                </div>

                {/* Bottom Symbols Bar */}
                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap gap-1.5">
                  {prog.symbols.map((sym) => (
                    <span
                      key={sym}
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-[0.05em] text-[#38BDF8]"
                      style={{
                        backgroundColor: "rgba(6, 11, 28, 0.88)",
                        border: "1px solid rgba(56, 189, 248, 0.35)",
                      }}
                    >
                      {sym}
                    </span>
                  ))}
                </div>
              </div>

              {/* Editorial Article Description Column */}
              <div
                className={`flex flex-col justify-center py-1 lg:col-span-6 lg:py-2 ${
                  reverseOnDesktop ? "lg:order-1" : "lg:order-2"
                }`}
              >
                {/* Article Dateline / Category */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-bold tracking-[0.14em] uppercase">
                  <span style={{ color: "var(--label)" }}>
                    Feature {issueNumber} &bull; {prog.level}
                  </span>
                </div>

                {/* Article Headline */}
                <h3
                  className="font-heading mt-2.5 mb-3 text-[22px] leading-[1.2] font-extrabold tracking-[-0.025em] sm:text-[26px]"
                  style={{ color: "var(--text)" }}
                >
                  {prog.title}
                </h3>

                {/* Meta Line */}
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Clock
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                    {prog.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--status)" }}
                      aria-hidden="true"
                    />
                    {prog.format}
                  </span>
                </div>

                {/* Concise Editorial Summary */}
                <p
                  className="mt-4 mb-0 text-[14.5px] leading-[1.7]"
                  style={{ color: "var(--muted)" }}
                >
                  {prog.summary}
                </p>

                {/* Editorial Pull-Quote Takeaway */}
                <blockquote
                  className="mt-5 mb-0 border-l-2 py-0.5 pl-4 text-[13.5px] leading-[1.6] font-medium"
                  style={{
                    borderColor: "var(--label)",
                    color: "var(--text)",
                  }}
                >
                  &ldquo;{prog.tradeExperienceEncouragement}&rdquo;
                </blockquote>

                {/* Compact Prop-Firm Sponsorship Line */}
                <p
                  className="mt-4 mb-0 flex items-start gap-2 text-[12.5px] leading-[1.5]"
                  style={{ color: "var(--muted)" }}
                >
                  <Handshake
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: "var(--status)" }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong style={{ color: "var(--status)" }}>
                      Prop-Firm Slot:
                    </strong>{" "}
                    {prog.propFirmSponsorshipSlot}
                  </span>
                </p>

                {/* Article Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/auth#signup"
                    className="btn-primary h-10 px-5 text-[13px] no-underline"
                  >
                    Join Next Cohort
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <a
                    href="#prop-firm-programs"
                    className="btn-secondary h-10 px-4 text-[13px] no-underline"
                  >
                    Sponsor Track
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
