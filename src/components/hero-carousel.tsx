"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { HeroSlide } from "@/content/slides";

const AUTOPLAY_INTERVAL_MS = 5500;

function useFadeCarousel(slideCount: number, intervalMs = AUTOPLAY_INTERVAL_MS) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualAnnouncement, setManualAnnouncement] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (slideCount <= 1 || isPaused || reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setManualAnnouncement(false);
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [slideCount, intervalMs, isPaused, reducedMotion]);

  const goTo = useCallback(
    (index: number) => {
      if (slideCount <= 0) return;
      const normalized = ((index % slideCount) + slideCount) % slideCount;
      setManualAnnouncement(true);
      setActiveIndex(normalized);
    },
    [slideCount],
  );

  const next = useCallback(() => {
    goTo(activeIndex + 1);
  }, [activeIndex, goTo]);

  const prev = useCallback(() => {
    goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  return {
    activeIndex,
    isPaused,
    manualAnnouncement,
    setIsPaused,
    goTo,
    next,
    prev,
  };
}

export function HeroCarousel({ slides }: { slides: readonly HeroSlide[] }) {
  const {
    activeIndex,
    manualAnnouncement,
    setIsPaused,
    goTo,
    next,
    prev,
  } = useFadeCarousel(slides.length, AUTOPLAY_INTERVAL_MS);

  const activeSlide = slides[activeIndex] ?? slides[0];

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trading education highlights"
      className="hero-carousel-shell relative w-full overflow-hidden rounded-[28px] bg-[#041522]"
      style={{ border: "1px solid var(--line)" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {/* Full-bleed cross-fading slides */}
      {slides.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${index + 1} of ${slides.length}`}
            aria-hidden={!isActive}
            className={`carousel-slide-layer absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${
              isActive
                ? "z-10 opacity-100"
                : "pointer-events-none z-0 opacity-0"
            }`}
          >
            {slide.splitMedia ? (
              <div className="relative grid h-full w-full grid-cols-2 gap-[2px] bg-[#0B1630]">
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={slide.splitMedia.leftImageUrl}
                    alt={slide.splitMedia.leftAlt}
                    fill
                    sizes="(max-width: 959px) 50vw, 29vw"
                    className={`object-cover object-center ${
                      isActive ? "hero-ken-burns" : ""
                    }`}
                  />
                  <span
                    className="absolute top-5 left-4 z-20 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] text-[#E2E8F0]"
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
                    sizes="(max-width: 959px) 50vw, 29vw"
                    className={`object-cover object-center ${
                      isActive ? "hero-ken-burns" : ""
                    }`}
                  />
                  <span
                    className="absolute top-14 right-5 z-20 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] text-[#ECFDF5]"
                    style={{
                      backgroundColor: "rgba(16, 185, 129, 0.28)",
                      border: "1px solid rgba(52, 211, 153, 0.45)",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    {slide.splitMedia.rightTag}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.06em] uppercase text-[#F1F5FF] shadow-md"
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
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={slide.imageUrl}
                  alt={slide.alt}
                  fill
                  sizes="(max-width: 959px) 100vw, 58vw"
                  preload={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  className={`object-cover ${slide.imagePosition ?? "object-center"} ${
                    isActive ? "hero-ken-burns" : ""
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}

      {/* Bottom dark legibility scrim (fades to transparent by 60% height) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            "linear-gradient(to top, rgba(3, 8, 22, 0.94) 0%, rgba(3, 8, 22, 0.72) 26%, rgba(3, 8, 22, 0.28) 46%, transparent 60%)",
        }}
      />

      {/* Top-right indicator pill */}
      <div
        role="group"
        aria-label="Choose a highlight slide"
        className="absolute top-5 right-5 z-30 flex items-center gap-1.5 rounded-full px-3 py-2"
        style={{
          backgroundColor: "rgba(6, 11, 28, 0.72)",
          border: "1px solid rgba(120, 150, 210, 0.24)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show slide ${index + 1} of ${slides.length}: ${slide.title}`}
              aria-current={isActive ? "true" : undefined}
              className="flex h-4 items-center justify-center rounded-full border-0 bg-transparent p-0.5 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="block h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: isActive ? "24px" : "6px",
                  backgroundColor: isActive
                    ? "var(--p1)"
                    : "rgba(241, 245, 255, 0.42)",
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom-left caption overlay */}
      {activeSlide ? (
        <div
          aria-live={manualAnnouncement ? "polite" : "off"}
          aria-atomic="true"
          className="absolute right-0 bottom-0 left-0 z-30 p-6 sm:p-8"
        >
          <h2
            className="font-editorial m-0 max-w-[16ch] font-semibold tracking-[-0.02em] text-[#F1F5FF]"
            style={{
              fontSize: "clamp(28px, 3.2vw, 46px)",
              lineHeight: 1.06,
            }}
          >
            {activeSlide.title}
          </h2>
          <p className="mt-3 mb-0 max-w-[46ch] text-[16px] leading-[1.45] text-[#E2E8F0]">
            {activeSlide.subtitle}
          </p>
          <p className="mt-2.5 mb-0 text-[12px] leading-[1.4] text-[#CBD5E1]/85">
            {activeSlide.disclaimer}
          </p>
        </div>
      ) : null}
    </section>
  );
}
