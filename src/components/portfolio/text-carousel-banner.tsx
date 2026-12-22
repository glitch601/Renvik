"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, TrendingUp } from "lucide-react";

export interface RotatingTextSlide {
  badge: string;
  headline: string;
  subcopy: string;
  symbols: readonly string[];
}

export function HeroKineticHeadline({
  phrases,
  intervalMs = 4200,
}: {
  phrases: readonly string[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (phrases.length <= 1) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [phrases.length, intervalMs]);

  const active = phrases[index] ?? phrases[0];

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2.5">
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.12em] uppercase"
        style={{
          backgroundColor: "rgba(14, 165, 233, 0.14)",
          color: "var(--label)",
          border: "1px solid var(--line)",
        }}
      >
        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
        Live Focus
      </span>
      <div className="min-h-[28px] flex-1">
        <p
          key={index}
          className="text-carousel-enter font-editorial m-0 text-[16px] font-semibold sm:text-[18px]"
          style={{ color: "var(--label)" }}
        >
          {active}
        </p>
      </div>
    </div>
  );
}

export function TextCarouselBanner({
  eyebrow,
  slides,
  intervalMs = 5200,
}: {
  eyebrow: string;
  slides: readonly RotatingTextSlide[];
  intervalMs?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, paused]);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % slides.length);
  }, [slides.length]);

  const slide = slides[activeIndex] ?? slides[0];
  if (!slide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={eyebrow}
      className="mx-auto w-full max-w-4xl py-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {eyebrow}
            </span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-[0.06em] uppercase"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--status)",
                border: "1px solid var(--line)",
              }}
            >
              {slide.badge}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous highlight"
              className="btn-secondary h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5 px-1">
              {slides.map((s, i) => (
                <button
                  key={s.badge}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Show quote ${i + 1}: ${s.badge}`}
                  aria-current={i === activeIndex ? "true" : undefined}
                  className="h-2 cursor-pointer rounded-full border-0 p-0 transition-all duration-300"
                  style={{
                    width: i === activeIndex ? "22px" : "7px",
                    backgroundColor:
                      i === activeIndex ? "var(--p1)" : "var(--line)",
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next highlight"
              className="btn-secondary h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          key={activeIndex}
          className="text-carousel-enter border-l-2 pl-4 sm:pl-5"
          style={{ borderColor: "var(--label)" }}
        >
          <h2
            className="font-editorial m-0 text-[21px] leading-[1.24] font-semibold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            &ldquo;{slide.headline}&rdquo;
          </h2>
          <p
            className="mt-2.5 mb-0 max-w-[68ch] text-[14.5px] leading-[1.65]"
            style={{ color: "var(--muted)" }}
          >
            {slide.subcopy}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {slide.symbols.map((sym) => (
              <span
                key={sym}
                className="rounded-md px-2.5 py-1 text-[11.5px] font-semibold tracking-[0.04em]"
                style={{
                  backgroundColor: "var(--input)",
                  color: "var(--label)",
                  border: "1px solid var(--line)",
                }}
              >
                {sym}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
