"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroShowcaseSlide } from "@/content/hero-showcase";
import { BRAND_NAME } from "@/lib/brand";

const DEFAULT_INTERVAL_MS = 4500;

export function HeroShowcaseCarousel({
  slides,
  intervalMs = DEFAULT_INTERVAL_MS,
}: {
  slides: readonly HeroShowcaseSlide[];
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

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  if (slides.length === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`${BRAND_NAME} multi-asset execution charts, global rebrand summit, prop-firm desk progression, and alumni milestones`}
      className="group relative h-[400px] w-full overflow-hidden rounded-[28px] bg-[#041522] shadow-xl sm:h-[480px] lg:h-[540px] 2xl:h-[600px]"
      style={{ border: "1px solid var(--line)" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      {slides.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={slide.title}
            aria-hidden={!isActive}
            className={`carousel-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive
                ? "z-10 opacity-100"
                : "pointer-events-none z-0 opacity-0"
            }`}
          >
            {slide.splitMedia ? (
              /* Full-Height Split Real-Photo Comparison (First Trade → Leveled Up) */
              <div className="relative grid h-full w-full grid-cols-2 gap-[2px] bg-[#0B1630]">
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={slide.splitMedia.leftImageUrl}
                    alt={slide.splitMedia.leftAlt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 32vw"
                    className={`object-cover object-center ${
                      isActive ? "hero-ken-burns" : ""
                    }`}
                  />
                  <span
                    className="absolute top-4 left-3.5 z-30 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] text-[#E2E8F0]"
                    style={{
                      backgroundColor: "rgba(6, 11, 28, 0.68)",
                      border: "1px solid rgba(148, 163, 184, 0.28)",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    {slide.splitMedia.leftTag}
                  </span>
                </div>

                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={slide.splitMedia.rightImageUrl}
                    alt={slide.splitMedia.rightAlt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 32vw"
                    className={`object-cover object-center ${
                      isActive ? "hero-ken-burns" : ""
                    }`}
                  />
                  <span
                    className="absolute top-4 right-3.5 z-30 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] text-[#ECFDF5]"
                    style={{
                      backgroundColor: "rgba(16, 185, 129, 0.28)",
                      border: "1px solid rgba(52, 211, 153, 0.45)",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    {slide.splitMedia.rightTag}
                  </span>
                </div>

                {/* Subtle Center Divider Pill */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.06em] uppercase text-[#F1F5FF] shadow-md"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.28)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <span>Level Up</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            ) : (
              /* Full-Bleed Real Photograph with Subtle Ken Burns Motion */
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={slide.imageUrl}
                  alt={slide.alt}
                  fill
                  preload={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className={`object-cover ${slide.imagePosition ?? "object-center"} ${
                    isActive ? "hero-ken-burns" : ""
                  }`}
                />
              </div>
            )}

            {/* Subtle Full-Frame Darkening Linear Gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6, 11, 28, 0.36) 0%, rgba(6, 11, 28, 0.20) 45%, rgba(6, 11, 28, 0.38) 100%)",
              }}
            />

            {/* Photo-Blended Bottom Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
              style={{ background: slide.scrimGradient }}
            />

            {/* Compact Blended Kinetic Caption Anchored at Bottom of the Image */}
            <div className="absolute right-0 bottom-0 left-0 z-30 flex items-end justify-between gap-4 pt-10 pr-24 pb-4 pl-5 sm:pr-28 sm:pb-5 sm:pl-6">
              <div
                key={isActive ? `active-${slide.id}` : `idle-${slide.id}`}
                className={isActive ? "text-carousel-enter max-w-[54ch]" : "max-w-[54ch]"}
              >
                <p
                  className="m-0 text-[10.5px] font-bold tracking-[0.12em] uppercase"
                  style={{ color: slide.accentColor }}
                >
                  {slide.kicker}
                </p>
                <p className="font-editorial mt-1 mb-0 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[#F1F5FF] sm:text-[16.5px]">
                  {slide.title}
                </p>
                <p className="mt-1 mb-0 text-[12px] leading-[1.45] text-[#E2E8F0]/85 sm:text-[12.5px]">
                  {slide.caption}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Translucent Prev / Next Controls */}
      {slides.length > 1 ? (
        <div className="absolute right-4 bottom-4 z-40 flex items-center gap-1.5 sm:right-5 sm:bottom-5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous hero slide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#F1F5FF] transition-colors duration-200 hover:bg-white/25 cursor-pointer"
            style={{
              backgroundColor: "rgba(6, 11, 28, 0.56)",
              border: "1px solid rgba(241, 245, 255, 0.24)",
              backdropFilter: "blur(8px)",
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next hero slide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#F1F5FF] transition-colors duration-200 hover:bg-white/25 cursor-pointer"
            style={{
              backgroundColor: "rgba(6, 11, 28, 0.56)",
              border: "1px solid rgba(241, 245, 255, 0.24)",
              backdropFilter: "blur(8px)",
            }}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
