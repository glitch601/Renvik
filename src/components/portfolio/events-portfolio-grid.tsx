import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Handshake,
  MapPin,
  Users,
} from "lucide-react";
import type { EventPortfolioItem } from "@/content/events-portfolio";

export function EventsPortfolioGrid({
  items,
}: {
  items: readonly EventPortfolioItem[];
}) {
  const featured = items.slice(0, 3);

  return (
    <section
      id="events-portfolio"
      className="scroll-mt-20 space-y-8"
      aria-labelledby="events-portfolio-heading"
    >
      {/* Editorial Section Header — No Filters */}
      <div className="max-w-[70ch]">
        <p
          className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: "var(--label)" }}
        >
          Global Event Formats &amp; Sponsor Activations
        </p>
        <h2
          id="events-portfolio-heading"
          className="font-editorial mt-2 mb-2 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[34px]"
          style={{ color: "var(--text)" }}
        >
          Inside Our Three Signature International Event Formats
        </h2>
        <p
          className="m-0 text-[14.5px] leading-[1.65]"
          style={{ color: "var(--muted)" }}
        >
          Explore our quarterly global hybrid summits, quantitative prop-firm
          drawdown clinics, and AI-audited trade ledger review broadcasts —
          engineered for institutional chart mastery and B2B prop-firm
          sponsorships across 38+ countries.
        </p>
      </div>

      {/* 3 Alternating Editorial Article Rows (Photo Left -> Right -> Left) */}
      <div className="space-y-12 lg:space-y-16">
        {featured.map((ev, index) => {
          const reverseOnDesktop = index % 2 === 1;
          const issueNumber = String(index + 1).padStart(2, "0");

          return (
            <article
              key={ev.id}
              id={ev.id}
              className="group grid scroll-mt-24 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10"
            >
              {/* Photo Column */}
              <div
                className={`relative min-h-[250px] w-full overflow-hidden rounded-[24px] bg-[#041522] sm:min-h-[310px] lg:col-span-6 lg:min-h-[380px] ${
                  reverseOnDesktop ? "lg:order-2" : "lg:order-1"
                }`}
                style={{ border: "1px solid var(--line)" }}
              >
                <Image
                  src={ev.imageUrl}
                  alt={ev.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${ev.imagePosition ?? "object-center"}`}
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
                    {ev.badge}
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
                    {ev.attendance}
                  </span>
                </div>

                {/* Bottom Symbols Bar */}
                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap gap-1.5">
                  {ev.symbols.map((sym) => (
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
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-bold tracking-[0.18em] uppercase">
                  <span style={{ color: "var(--label)" }}>
                    Event {issueNumber} &bull; {ev.category}
                  </span>
                </div>

                {/* Article Headline */}
                <h3
                  className="font-editorial mt-2.5 mb-3 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] sm:text-[26px]"
                  style={{ color: "var(--text)" }}
                >
                  {ev.title}
                </h3>

                {/* Meta Line */}
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                    {ev.schedule}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--status)" }}
                      aria-hidden="true"
                    />
                    {ev.venue}
                  </span>
                </div>

                {/* Concise Editorial Summary */}
                <p
                  className="mt-4 mb-0 text-[14.5px] leading-[1.7]"
                  style={{ color: "var(--muted)" }}
                >
                  {ev.summary}
                </p>

                {/* Editorial Pull-Quote Takeaway */}
                <blockquote
                  className="mt-5 mb-0 border-l-2 py-0.5 pl-4 text-[13.5px] leading-[1.6] font-medium"
                  style={{
                    borderColor: "var(--label)",
                    color: "var(--text)",
                  }}
                >
                  &ldquo;{ev.tradeExperienceEncouragement}&rdquo;
                </blockquote>

                {/* Compact Prop-Firm Activation Line */}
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
                      Prop-Firm Activation:
                    </strong>{" "}
                    {ev.propFirmActivation}
                  </span>
                </p>

                {/* Article Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/auth#signup"
                    className="btn-primary h-10 px-5 text-[13px] no-underline"
                  >
                    Reserve Free Seat
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/events/sponsorships"
                    className="btn-secondary h-10 px-4 text-[13px] no-underline"
                  >
                    Sponsor Event
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
