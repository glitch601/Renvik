"use client";

import { useEffect, useState } from "react";
import { Award, Globe2, Handshake, Users } from "lucide-react";
import type { ImpactCarouselSlide } from "@/content/about";

interface PartnerImpactCarouselProps {
  slides: readonly ImpactCarouselSlide[];
  intervalMs?: number;
}

const SLIDE_ICONS = [Handshake, Users, Globe2, Award] as const;

export function PartnerImpactCarousel({
  slides,
  intervalMs = 5200,
}: PartnerImpactCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs]);

  const active = slides[activeIndex] ?? slides[0];
  if (!active) return null;

  const ActiveIcon = SLIDE_ICONS[activeIndex % SLIDE_ICONS.length] ?? Handshake;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Official FundedNext and Deriv partnerships and global mentorship statistics"
      className="relative mt-8 px-1 py-4 sm:py-6"
    >
      {/* Top eyebrow labels (no carousel indicators or controls) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase"
          style={{ color: "var(--label)" }}
        >
          <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Official Partner &amp; Global Impact
        </span>
        <span
          className="text-[11px] font-bold tracking-[0.12em] uppercase"
          style={{ color: "var(--status)" }}
        >
          · {active.badge}
        </span>
      </div>

      {/* Borderless endless-loop carousel text */}
      <div
        key={active.id}
        className="text-carousel-enter mt-4 grid gap-4 lg:grid-cols-12 lg:items-center lg:gap-8"
      >
        {/* Left: Big Stat Callout */}
        <div className="lg:col-span-4">
          <p
            className="font-editorial m-0 font-semibold leading-none tracking-[-0.02em]"
            style={{
              color: active.accent,
              fontSize: "clamp(38px, 4vw, 54px)",
            }}
          >
            {active.metricValue}
          </p>
          <p
            className="mt-2.5 mb-0 text-[15px] font-semibold leading-[1.4]"
            style={{ color: "var(--text)" }}
          >
            {active.metricUnit}
          </p>
        </div>

        {/* Right: Headline, copy, and highlight text */}
        <div
          className="min-w-0 border-l-2 pl-4 sm:pl-6 lg:col-span-8"
          style={{ borderColor: active.accent }}
        >
          <h2
            className="font-editorial m-0 font-semibold leading-[1.12] tracking-[-0.02em]"
            style={{
              color: "var(--text)",
              fontSize: "clamp(24px, 2.5vw, 34px)",
            }}
          >
            {active.headline}
          </h2>
          <p
            className="mt-3 mb-0 max-w-[74ch] text-[16.5px] leading-[1.72] sm:text-[17.5px]"
            style={{ color: "var(--muted)" }}
          >
            {active.subcopy}
          </p>
          <p
            className="mt-3.5 mb-0 text-[13px] font-semibold tracking-[0.04em]"
            style={{ color: "var(--label)" }}
          >
            {active.highlights.join("  •  ")}
          </p>
        </div>
      </div>
    </section>
  );
}
