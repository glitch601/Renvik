"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Compass,
  MapPin,
  Sparkles,
} from "lucide-react";

export interface HostedEventStat {
  value: string;
  label: string;
}

export interface HostedEventSlide {
  id: string;
  /** Short vertical headline on the dark right spine (e.g. "Rebrand", "FinTech") */
  spineTitle: string;
  /** Subtle vertical descriptor above the spine title */
  spineSubtitle: string;
  /** Top badge on the right spine (e.g. "Flagship", "Landmark") */
  spineBadge: string;
  /** 4 concise metadata rows inside the frosted-glass left panel */
  locationShort: string;
  dateShort: string;
  eraShort: string;
  formatShort: string;
  /** 3 compact stats near the bottom of the card */
  stats: readonly [HostedEventStat, HostedEventStat, HostedEventStat];
  title: string;
  caption?: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition?: string;
  href: string;
  ctaLabel?: string;
}

interface HostedEventsCarouselProps {
  items: readonly HostedEventSlide[];
  intervalMs?: number;
  ariaLabel?: string;
  showHeader?: boolean;
}

type TransitionEffect = "glide" | "fan3d" | "lift" | "tilt";

const EFFECTS: readonly TransitionEffect[] = ["glide", "fan3d", "lift", "tilt"];

function getRelativeOffset(index: number, activeIndex: number, count: number): number {
  let diff = index - activeIndex;
  const half = Math.floor(count / 2);
  if (diff > half) diff -= count;
  if (diff < -half) diff += count;
  return diff;
}

function getCardStyle(
  offset: number,
  effect: TransitionEffect,
  reducedMotion: boolean,
): CSSProperties {
  if (reducedMotion) {
    if (offset === 0) {
      return {
        transform: "translate3d(0%, 0, 0) scale(1)",
        opacity: 1,
        zIndex: 30,
        filter: "none",
        transition: "opacity 300ms ease",
      };
    }
    if (offset === -1) {
      return {
        transform: "translate3d(-48%, 0, 0) scale(0.84)",
        opacity: 0.72,
        zIndex: 20,
        filter: "brightness(0.75)",
        transition: "opacity 300ms ease",
      };
    }
    if (offset === 1) {
      return {
        transform: "translate3d(48%, 0, 0) scale(0.84)",
        opacity: 0.72,
        zIndex: 20,
        filter: "brightness(0.75)",
        transition: "opacity 300ms ease",
      };
    }
    return {
      transform: "translate3d(0%, 0, 0) scale(0.68)",
      opacity: 0,
      zIndex: 5,
      pointerEvents: "none",
      transition: "opacity 300ms ease",
    };
  }

  const easing =
    effect === "lift"
      ? "cubic-bezier(0.22, 1, 0.36, 1)"
      : effect === "tilt"
        ? "cubic-bezier(0.34, 1.3, 0.64, 1)"
        : "cubic-bezier(0.25, 0.9, 0.3, 1)";

  const transition = `transform 880ms ${easing}, opacity 760ms ease, filter 760ms ease`;

  if (offset === 0) {
    const activeTransform =
      effect === "lift"
        ? "translate3d(0%, -6px, 0) scale(1.01) rotateY(0deg)"
        : effect === "fan3d"
          ? "perspective(1400px) translate3d(0%, 0, 0) scale(1) rotateY(0deg)"
          : effect === "tilt"
            ? "translate3d(0%, 0, 0) scale(1) rotateZ(0deg)"
            : "translate3d(0%, 0, 0) scale(1)";

    return {
      transform: activeTransform,
      opacity: 1,
      zIndex: 30,
      filter: "brightness(1)",
      transition,
    };
  }

  if (offset === -1) {
    const leftTransform =
      effect === "fan3d"
        ? "perspective(1700px) translate3d(-48%, 1%, -80px) scale(0.85) rotateY(16deg)"
        : effect === "tilt"
          ? "translate3d(-50%, 3%, 0) scale(0.83) rotateZ(-3.5deg)"
          : effect === "lift"
            ? "translate3d(-46%, 5%, 0) scale(0.83)"
            : "translate3d(-48%, 0%, 0) scale(0.84)";

    return {
      transform: leftTransform,
      opacity: 0.8,
      zIndex: 20,
      filter: "brightness(0.74) saturate(0.9)",
      transition,
    };
  }

  if (offset === 1) {
    const rightTransform =
      effect === "fan3d"
        ? "perspective(1700px) translate3d(48%, 1%, -80px) scale(0.85) rotateY(-16deg)"
        : effect === "tilt"
          ? "translate3d(50%, 3%, 0) scale(0.83) rotateZ(3.5deg)"
          : effect === "lift"
            ? "translate3d(46%, 5%, 0) scale(0.83)"
            : "translate3d(48%, 0%, 0) scale(0.84)";

    return {
      transform: rightTransform,
      opacity: 0.8,
      zIndex: 20,
      filter: "brightness(0.74) saturate(0.9)",
      transition,
    };
  }

  if (offset === -2) {
    return {
      transform:
        effect === "fan3d"
          ? "perspective(1700px) translate3d(-76%, 4%, -180px) scale(0.70) rotateY(24deg)"
          : "translate3d(-76%, 2%, 0) scale(0.70)",
      opacity: 0,
      zIndex: 10,
      filter: "brightness(0.55) blur(1px)",
      pointerEvents: "none",
      transition,
    };
  }

  if (offset === 2) {
    return {
      transform:
        effect === "fan3d"
          ? "perspective(1700px) translate3d(76%, 4%, -180px) scale(0.70) rotateY(-24deg)"
          : "translate3d(76%, 2%, 0) scale(0.70)",
      opacity: 0,
      zIndex: 10,
      filter: "brightness(0.55) blur(1px)",
      pointerEvents: "none",
      transition,
    };
  }

  return {
    transform: "translate3d(0%, 4%, 0) scale(0.64)",
    opacity: 0,
    zIndex: 5,
    pointerEvents: "none",
    transition,
  };
}

export function HostedEventsCarousel({
  items,
  intervalMs = 3400,
  ariaLabel = "Events hosted showcase",
  showHeader = true,
}: HostedEventsCarouselProps) {
  const [stepState, setStepState] = useState({ index: 0, cycle: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const count = items.length;
  const activeIndex = count > 0 ? stepState.index % count : 0;
  const activeEffect = EFFECTS[stepState.cycle % EFFECTS.length] ?? "glide";
  const photoFxClass = !prefersReducedMotion
    ? `deck-photo-fx-${stepState.cycle % 4}`
    : "";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Autonomous endless loop — zero manual controls, zero indicators
  useEffect(() => {
    if (count <= 1) return;

    const timer = window.setInterval(() => {
      setStepState((prev) => ({
        index: (prev.index + 1) % count,
        cycle: prev.cycle + 1,
      }));
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [count, intervalMs]);

  if (count === 0) return null;

  return (
    <section
      aria-label={ariaLabel}
      className={showHeader ? "mt-10 overflow-x-clip py-2" : "overflow-x-clip py-2"}
    >
      {/* Minimal Section Title */}
      {showHeader ? (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Events Hosted
            </p>
            <h2
              className="font-editorial mt-1 mb-0 text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]"
              style={{ color: "var(--text)" }}
            >
              Moments from past summits &amp; clinics
            </h2>
          </div>

          <Link
            href="/events/archive"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold no-underline transition-opacity hover:opacity-80"
            style={{ color: "var(--label)" }}
          >
            <span>Explore full archive</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      {/* Stacked Depth Deck — Pure Autonomous Motion */}
      <div
        className="relative mx-auto flex h-[490px] w-full max-w-[1380px] items-center justify-center sm:h-[580px] lg:h-[660px] xl:h-[700px]"
        style={{ perspective: "1700px" }}
      >
        {items.map((slide, idx) => {
          const offset = getRelativeOffset(idx, activeIndex, count);
          const isCurrent = offset === 0;
          const cardStyle = getCardStyle(offset, activeEffect, prefersReducedMotion);

          return (
            <Link
              key={slide.id}
              href={slide.href}
              aria-hidden={!isCurrent}
              tabIndex={isCurrent ? 0 : -1}
              className="group absolute flex h-[460px] w-[min(92vw,420px)] overflow-hidden rounded-[28px] no-underline sm:h-[550px] sm:w-[540px] lg:h-[630px] lg:w-[680px] xl:h-[670px] xl:w-[740px]"
              style={{
                ...cardStyle,
                backgroundColor: "#030908",
                border: isCurrent
                  ? "1px solid rgba(167, 210, 194, 0.28)"
                  : "1px solid rgba(167, 210, 194, 0.14)",
                boxShadow: isCurrent
                  ? "0 36px 80px -18px rgba(0, 0, 0, 0.74), 0 0 0 1px rgba(60, 215, 157, 0.08)"
                  : "0 22px 50px -18px rgba(0, 0, 0, 0.55)",
              }}
            >
              {/* Left Full-Bleed Image Stage */}
              <div className="relative flex-1 overflow-hidden bg-[#041522]">
                <Image
                  key={isCurrent ? `${slide.id}-${stepState.cycle}` : slide.id}
                  src={slide.imageUrl}
                  alt={slide.imageAlt}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 540px, 740px"
                  priority={idx === 0}
                  className={`object-cover ${slide.imagePosition ?? "object-center"} ${
                    isCurrent ? photoFxClass : ""
                  }`}
                />

                {/* Soft Readability Gradients */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(3, 10, 8, 0.22) 0%, rgba(3, 10, 8, 0.06) 44%, rgba(3, 10, 8, 0.68) 78%, rgba(3, 10, 8, 0.94) 100%)",
                  }}
                />

                {/* Left Vertical Frosted-Glass Metadata Pill (Reference Layout) */}
                <div
                  className={`absolute top-5 left-5 flex w-[96px] flex-col overflow-hidden rounded-[20px] sm:top-6 sm:left-6 sm:w-[116px] lg:w-[126px] ${
                    isCurrent && !prefersReducedMotion ? "deck-rail-reveal" : ""
                  }`}
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.08) 100%)",
                    border: "1px solid rgba(255, 255, 255, 0.24)",
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                  }}
                >
                  {[
                    { icon: MapPin, text: slide.locationShort },
                    { icon: Calendar, text: slide.dateShort },
                    { icon: Sparkles, text: slide.eraShort },
                    { icon: Compass, text: slide.formatShort },
                  ].map((meta, mIdx) => {
                    const MetaIcon = meta.icon;
                    return (
                      <div
                        key={`${slide.id}-meta-${mIdx}`}
                        className="flex flex-col items-center justify-center gap-1.5 px-2.5 py-3 text-center sm:py-4 lg:py-4.5"
                        style={
                          mIdx > 0
                            ? { borderTop: "1px solid rgba(255, 255, 255, 0.16)" }
                            : undefined
                        }
                      >
                        <MetaIcon
                          className="h-4 w-4 text-[#E8F1EE]/90 sm:h-4.5 sm:w-4.5"
                          aria-hidden="true"
                        />
                        <span className="line-clamp-1 text-[10.5px] font-semibold tracking-[0.01em] text-[#E8F1EE] sm:text-[11.5px]">
                          {meta.text}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Title/Caption (when provided) + 3 Stats + Frosted Pill Action */}
                <div className="absolute right-5 bottom-5 left-5 sm:right-6 sm:bottom-6 sm:left-6 lg:right-7 lg:bottom-7 lg:left-7">
                  {slide.caption ? (
                    <div
                      className="mb-3.5 rounded-2xl px-4 py-3 sm:mb-4"
                      style={{
                        backgroundColor: "rgba(4, 21, 34, 0.72)",
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                        backdropFilter: "blur(10px)",
                        WebkitBackdropFilter: "blur(10px)",
                      }}
                    >
                      <p className="font-editorial m-0 line-clamp-1 text-[14.5px] font-semibold text-[#FFFFFF] sm:text-[16px]">
                        {slide.title}
                      </p>
                      <p className="mt-1 mb-0 line-clamp-2 text-[12px] leading-[1.5] text-[#D6E5DF]/90 sm:text-[12.5px]">
                        {slide.caption}
                      </p>
                    </div>
                  ) : null}

                  <div className="mb-3.5 grid grid-cols-3 gap-3 sm:mb-4">
                    {slide.stats.map((stat) => (
                      <div key={stat.label} className="min-w-0">
                        <p className="font-editorial m-0 truncate text-[19px] leading-tight font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[24px] lg:text-[28px]">
                          {stat.value}
                        </p>
                        <p className="mt-0.5 mb-0 truncate text-[10px] font-medium text-[#D6E5DF]/85 sm:text-[11.5px]">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold text-[#E8F1EE] transition-all duration-200 group-hover:bg-[rgba(60,215,157,0.28)] sm:h-12 sm:text-[14px]"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(16, 42, 34, 0.78), rgba(6, 20, 16, 0.82))",
                      border: "1px solid rgba(255, 255, 255, 0.22)",
                      backdropFilter: "blur(12px)",
                      WebkitBackdropFilter: "blur(12px)",
                    }}
                  >
                    <span>{slide.ctaLabel ?? "View Event"}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {/* Right Dark Vertical Spine Strip (Reference Signature) */}
              <div
                className="flex w-[60px] shrink-0 flex-col items-center justify-between py-5 sm:w-[76px] sm:py-6 lg:w-[86px] lg:py-7"
                style={{
                  backgroundColor: "#020706",
                  borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                {/* Top Vertical Badge */}
                <span
                  className="rounded-md px-2 py-2.5 text-[9.5px] font-bold tracking-[0.12em] uppercase text-[#3CD79D] sm:text-[10.5px]"
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                    backgroundColor: "rgba(60, 215, 157, 0.12)",
                    border: "1px solid rgba(60, 215, 157, 0.24)",
                  }}
                >
                  {slide.spineBadge}
                </span>

                {/* Middle Subtle Subtitle */}
                <span
                  className="line-clamp-1 max-h-[210px] overflow-hidden text-[10.5px] font-medium tracking-[0.04em] text-[#9FB4AC] sm:text-[12px]"
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                  }}
                >
                  {slide.spineSubtitle}
                </span>

                {/* Bottom Bold Vertical Title */}
                <span
                  className="font-editorial text-[24px] leading-none font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[32px] lg:text-[38px]"
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                  }}
                >
                  {slide.spineTitle}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
