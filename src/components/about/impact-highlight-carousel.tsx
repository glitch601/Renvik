"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Handshake,
  Users,
} from "lucide-react";
import type { ImpactCarouselSlide } from "@/content/about";

export function ImpactHighlightCarousel({
  slides,
  intervalMs = 5000,
}: {
  slides: readonly ImpactCarouselSlide[];
  intervalMs?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setDirection("next");
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, paused]);

  const goPrev = useCallback(() => {
    setDirection("prev");
    setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNext = useCallback(() => {
    setDirection("next");
    setActiveIndex((i) => (i + 1) % slides.length);
  }, [slides.length]);

  const goTo = useCallback(
    (idx: number) => {
      setDirection(idx >= activeIndex ? "next" : "prev");
      setActiveIndex(idx);
    },
    [activeIndex],
  );

  const active = slides[activeIndex] ?? slides[0];
  if (!active) return null;

  const animClass =
    direction === "next"
      ? "text-carousel-slide-next"
      : "text-carousel-slide-prev";

  return (
    <section
      id="global-impact"
      aria-roledescription="carousel"
      aria-label="Global mentorship reach and official partnership highlights"
      className="arch-grid flex h-full scroll-mt-20 flex-col justify-between p-6 sm:p-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      {/* Top row: Eyebrow + clean controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="landing-eyebrow m-0">
          Global Impact &amp; Official Alliances
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous impact highlight"
            className="btn-secondary h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1.5 px-1">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`View highlight ${idx + 1}: ${s.metricUnit}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className="h-2 cursor-pointer rounded-full border-0 p-0 transition-all duration-300"
                style={{
                  width: idx === activeIndex ? "24px" : "8px",
                  backgroundColor:
                    idx === activeIndex ? "var(--p1)" : "var(--line)",
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next impact highlight"
            className="btn-secondary h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Focused Highlight Stage — clean big stat + clear headline only */}
      <div
        key={active.id}
        className={`${animClass} my-6 grid gap-5 sm:grid-cols-12 sm:items-center`}
      >
        <div
          className="p-5 sm:col-span-5"
          style={{
            backgroundColor: "var(--input)",
            border: "1px solid var(--line-strong)",
          }}
        >
          <span
            className="text-[11px] font-bold tracking-[0.18em] uppercase"
            style={{ color: "var(--status)" }}
          >
            {active.badge}
          </span>
          <p
            className="font-editorial mt-2 mb-0 font-semibold leading-none"
            style={{
              color: "var(--text)",
              fontSize: "clamp(38px, 4vw, 52px)",
            }}
          >
            {active.metricValue}
          </p>
          <p
            className="mt-2 mb-0 text-[13.5px] font-semibold"
            style={{ color: "var(--label)" }}
          >
            {active.metricUnit}
          </p>
        </div>

        <div className="sm:col-span-7 sm:pl-2">
          <h2
            className="font-editorial m-0 font-semibold leading-[1.15]"
            style={{
              color: "var(--text)",
              fontSize: "clamp(24px, 2.6vw, 34px)",
            }}
          >
            {active.headline}
          </h2>
        </div>
      </div>

      {/* Progress rail */}
      <div
        className="mb-5 h-0.5 w-full overflow-hidden"
        style={{ backgroundColor: "var(--line)" }}
        aria-hidden="true"
      >
        <div
          key={`${active.id}-${activeIndex}`}
          className={`carousel-progress-bar h-full origin-left ${paused ? "carousel-progress-paused" : ""}`}
          style={
            {
              backgroundColor: "var(--p1)",
              "--carousel-duration": `${intervalMs}ms`,
            } as CSSProperties
          }
        />
      </div>

      {/* 2x2 Clear Quick-Select Grid */}
      <div
        className="grid sm:grid-cols-2"
        style={{ border: "1px solid var(--line)" }}
      >
        {slides.map((item, idx) => {
          const isSelected = idx === activeIndex;
          const Icon =
            idx === 0
              ? Users
              : idx === 1
                ? Globe2
                : idx === 2
                  ? Handshake
                  : Award;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(idx)}
              className="arch-cell arch-cell-hover flex cursor-pointer items-center gap-3 p-4 text-left"
              style={{
                backgroundColor: isSelected
                  ? "rgba(60, 215, 157, 0.10)"
                  : "transparent",
                borderRight: idx % 2 === 0 ? "1px solid var(--line)" : "none",
                borderBottom: idx < 2 ? "1px solid var(--line)" : "none",
              }}
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center"
                style={{
                  backgroundColor: "var(--input)",
                  color: isSelected ? "var(--p1)" : "var(--label)",
                  border: `1px solid ${isSelected ? "var(--p1)" : "var(--line)"}`,
                }}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span
                  className="font-editorial block text-[15.5px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {item.metricValue}
                </span>
                <span
                  className="block truncate text-[12.5px] font-medium"
                  style={{ color: "var(--muted)" }}
                >
                  {item.metricUnit}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
