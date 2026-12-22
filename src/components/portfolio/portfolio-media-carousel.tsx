"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  Users,
} from "lucide-react";

export interface PortfolioMediaSlide {
  id: string;
  phase: string;
  title: string;
  location: string;
  attendance: string;
  imageUrl: string;
  imagePosition?: string;
  alt: string;
  description: string;
  encouragement: string;
  symbols: readonly string[];
}

export function PortfolioMediaCarousel({
  slides,
  ariaLabel,
  intervalMs = 6000,
  compact = false,
}: {
  slides: readonly PortfolioMediaSlide[];
  ariaLabel: string;
  intervalMs?: number;
  compact?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, isPaused]);

  const goTo = useCallback(
    (idx: number) => {
      setActiveIndex(((idx % slides.length) + slides.length) % slides.length);
    },
    [slides.length],
  );

  const active = slides[activeIndex] ?? slides[0];
  if (!active) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className="relative overflow-hidden rounded-[28px] bg-[#041522]"
      style={{ border: "1px solid var(--line)" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(activeIndex + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(activeIndex - 1);
        }
      }}
    >
      {/* Visual Stage */}
      <div
        className={`relative w-full ${
          compact
            ? "h-[400px] sm:h-[440px] lg:h-[460px]"
            : "h-[440px] sm:h-[520px] lg:h-[580px]"
        }`}
      >
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${index + 1} of ${slides.length}: ${slide.title}`}
              aria-hidden={!isActive}
              className={`carousel-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.imageUrl}
                alt={slide.alt}
                fill
                sizes="(max-width: 1120px) 100vw, 1120px"
                preload={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                className={`object-cover ${slide.imagePosition ?? "object-center"}`}
              />
            </div>
          );
        })}

        {/* Dark readability gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "linear-gradient(to top, rgba(4, 9, 24, 0.96) 0%, rgba(4, 9, 24, 0.78) 38%, rgba(4, 9, 24, 0.25) 68%, rgba(4, 9, 24, 0.45) 100%)",
          }}
        />

        {/* Top bar: Phase pill + Slide controls */}
        <div className="absolute top-4 right-4 left-4 z-30 flex flex-wrap items-center justify-between gap-3 sm:top-6 sm:right-6 sm:left-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] uppercase text-[#F1F5FF]"
              style={{
                backgroundColor: "rgba(14, 165, 233, 0.26)",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                backdropFilter: "blur(8px)",
              }}
            >
              {active.phase}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#E2E8F0]"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.72)",
                border: "1px solid rgba(120, 150, 210, 0.26)",
                backdropFilter: "blur(8px)",
              }}
            >
              <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              {active.location}
            </span>
            <span
              className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#E2E8F0] sm:inline-flex"
              style={{
                backgroundColor: "rgba(6, 11, 28, 0.72)",
                border: "1px solid rgba(120, 150, 210, 0.26)",
                backdropFilter: "blur(8px)",
              }}
            >
              <Users className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              {active.attendance}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5"
            style={{
              backgroundColor: "rgba(6, 11, 28, 0.74)",
              border: "1px solid rgba(120, 150, 210, 0.26)",
              backdropFilter: "blur(8px)",
            }}
          >
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous photo slide"
              className="flex h-7 w-7 items-center justify-center rounded-full border-0 bg-transparent text-[#F1F5FF] transition-colors hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`View slide ${idx + 1}: ${s.title}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className="flex h-5 items-center justify-center border-0 bg-transparent px-0.5 cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="block h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: idx === activeIndex ? "22px" : "6px",
                    backgroundColor:
                      idx === activeIndex ? "#38BDF8" : "rgba(241, 245, 255, 0.42)",
                  }}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next photo slide"
              className="flex h-7 w-7 items-center justify-center rounded-full border-0 bg-transparent text-[#F1F5FF] transition-colors hover:bg-white/10 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bottom Caption Overlay */}
        <div
          key={active.id}
          className={`text-carousel-enter absolute right-0 bottom-0 left-0 z-30 ${
            compact ? "p-4 sm:p-6" : "p-5 sm:p-8"
          }`}
        >
          <div className="mb-2.5 flex flex-wrap gap-1.5 sm:gap-2">
            {active.symbols.map((sym) => (
              <span
                key={sym}
                className="rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-[0.06em] text-[#38BDF8]"
                style={{
                  backgroundColor: "rgba(10, 20, 40, 0.85)",
                  border: "1px solid rgba(56, 189, 248, 0.32)",
                }}
              >
                {sym}
              </span>
            ))}
          </div>

          <h2
            className="font-editorial m-0 max-w-[26ch] font-semibold tracking-[-0.02em] text-[#F1F5FF]"
            style={{
              fontSize: compact
                ? "clamp(20px, 2vw, 28px)"
                : "clamp(22px, 3vw, 38px)",
              lineHeight: 1.14,
            }}
          >
            {active.title}
          </h2>
          <p
            className={`mt-2 mb-0 max-w-[66ch] leading-[1.55] text-[#CBD5E1] ${
              compact ? "text-[13px] sm:text-[13.5px]" : "text-[14px] sm:text-[15px]"
            }`}
          >
            {active.description}
          </p>

          <div
            className={`flex items-start gap-2.5 rounded-2xl ${
              compact ? "mt-3 px-3.5 py-2.5" : "mt-4 px-4 py-3"
            }`}
            style={{
              backgroundColor: "rgba(14, 165, 233, 0.12)",
              border: "1px solid rgba(56, 189, 248, 0.28)",
              backdropFilter: "blur(8px)",
            }}
          >
            <Quote
              className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]"
              aria-hidden="true"
            />
            <p
              className={`m-0 leading-[1.5] font-medium text-[#F1F5FF] ${
                compact ? "text-[12px] sm:text-[12.5px]" : "text-[13px] sm:text-[13.5px]"
              }`}
            >
              {active.encouragement}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Thumbnail Filmstrip Selector */}
      <div
        className={`grid gap-2 p-2.5 sm:p-3 ${
          compact ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-5"
        }`}
        style={{
          backgroundColor: "rgba(6, 11, 28, 0.96)",
          borderTop: "1px solid rgba(120, 150, 210, 0.18)",
        }}
      >
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              className={`group flex rounded-xl text-left transition-all cursor-pointer ${
                compact
                  ? "flex-col gap-1.5 p-1.5"
                  : "items-center gap-2.5 p-2"
              }`}
              style={{
                backgroundColor: isActive
                  ? "rgba(14, 165, 233, 0.16)"
                  : "rgba(15, 26, 50, 0.55)",
                border: isActive
                  ? "1px solid rgba(56, 189, 248, 0.55)"
                  : "1px solid rgba(120, 150, 210, 0.16)",
              }}
            >
              <div
                className={`relative shrink-0 overflow-hidden rounded-lg ${
                  compact ? "h-10 w-full" : "h-10 w-12"
                }`}
              >
                <Image
                  src={slide.imageUrl}
                  alt=""
                  fill
                  sizes={compact ? "140px" : "48px"}
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 w-full">
                <p className="m-0 truncate text-[9.5px] font-bold tracking-[0.09em] uppercase text-[#38BDF8]">
                  {slide.phase}
                </p>
                <p className="m-0 truncate text-[11.5px] font-semibold text-[#F1F5FF]">
                  {slide.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
