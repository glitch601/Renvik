"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { StudentTestimonial } from "@/content/about";

type FilterOption = "All" | "Africa" | "Global" | "FundedNext" | "Deriv";

const FILTER_OPTIONS: readonly FilterOption[] = [
  "All",
  "Africa",
  "Global",
  "FundedNext",
  "Deriv",
];

export function MenteeTestimonialsCarousel({
  testimonials,
  intervalMs = 6400,
}: {
  testimonials: readonly StudentTestimonial[];
  intervalMs?: number;
}) {
  const [filter, setFilter] = useState<FilterOption>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "All") return testimonials;
    if (filter === "Africa" || filter === "Global") {
      return testimonials.filter((item) => item.regionTag === filter);
    }
    return testimonials.filter((item) => item.partnerTag === filter);
  }, [filter, testimonials]);

  const safeIndex = activeIndex < filtered.length ? activeIndex : 0;

  useEffect(() => {
    if (filtered.length <= 1 || paused) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [filtered.length, intervalMs, paused]);

  const handleFilterChange = (nextFilter: FilterOption) => {
    setFilter(nextFilter);
    setActiveIndex(0);
  };

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % filtered.length);
  }, [filtered.length]);

  const active = filtered[safeIndex] ?? testimonials[0];
  if (!active) return null;

  const prevItem =
    filtered.length > 1
      ? filtered[(safeIndex - 1 + filtered.length) % filtered.length]
      : null;
  const nextItem =
    filtered.length > 1 ? filtered[(safeIndex + 1) % filtered.length] : null;

  return (
    <section
      id="mentee-testimonials"
      aria-labelledby="testimonials-heading"
      className="scroll-mt-20 space-y-10"
    >
      {/* Header following landing page SectionHeading pattern */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-[66ch]">
          <p className="landing-eyebrow m-0">Student &amp; Mentee Stories</p>
          <h2
            id="testimonials-heading"
            className="font-editorial mt-2 mb-0 font-semibold tracking-[-0.02em]"
            style={{
              color: "var(--text)",
              fontSize: "clamp(26px, 3.2vw, 38px)",
              lineHeight: 1.12,
            }}
          >
            What our achieved students &amp; mentees{" "}
            <span className="landing-gradient-text">are saying</span>
          </h2>
          <p
            className="mt-3 mb-0 text-[15px] leading-[1.68]"
            style={{ color: "var(--muted)" }}
          >
            Real traders. Verified funded milestones. Real discipline built at
            The Trader's Guild across Africa and worldwide — including FundedNext
            evaluation graduates and Deriv multi-asset mentees.
          </p>
        </div>

        {/* Clean Landing-Style Filter Pills */}
        <div
          role="group"
          aria-label="Filter student testimonials"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = filter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleFilterChange(opt)}
                className="cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-all duration-200"
                style={{
                  background: isActive
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "var(--landing-surface)",
                  color: isActive ? "#FFFFFF" : "var(--muted)",
                  border: isActive
                    ? "1px solid transparent"
                    : "1px solid var(--line-strong)",
                  boxShadow: isActive ? "var(--btn-shadow)" : undefined,
                }}
              >
                {opt === "All"
                  ? "All Stories"
                  : opt === "Africa"
                    ? "Africa Mentees"
                    : opt === "Global"
                      ? "Global Mentees"
                      : `${opt} Track`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Spotlight Stage (landing-surface centerpiece + faded side previews) */}
      <div
        aria-roledescription="carousel"
        aria-label="Featured student and mentee remarks"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPaused(false);
          }
        }}
        className="grid gap-5 lg:grid-cols-12 lg:items-stretch"
      >
        {/* Left faded preview (desktop) */}
        {prevItem ? (
          <button
            type="button"
            onClick={prev}
            aria-label={`Previous testimonial: ${prevItem.name}`}
            className="landing-surface group relative hidden cursor-pointer flex-col justify-between overflow-hidden p-4 text-left transition-all duration-200 hover:opacity-90 lg:col-span-2 lg:flex"
            style={{ opacity: 0.62 }}
          >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl grayscale transition duration-300 group-hover:grayscale-0">
              <Image
                src={prevItem.imageUrl}
                alt={prevItem.imageAlt}
                fill
                sizes="180px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,11,28,0.82), transparent 60%)",
                }}
              />
            </div>
            <div className="mt-3">
              <p
                className="font-editorial m-0 text-[13.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                {prevItem.name}
              </p>
              <p
                className="mt-0.5 mb-0 truncate text-[11.5px]"
                style={{ color: "var(--muted)" }}
              >
                {prevItem.location}
              </p>
            </div>
          </button>
        ) : null}

        {/* Center Active Spotlight Card */}
        <div
          key={active.id}
          className={`landing-surface text-carousel-enter relative overflow-hidden p-6 sm:p-8 lg:p-9 ${
            prevItem && nextItem ? "lg:col-span-8" : "lg:col-span-12"
          }`}
        >
          {/* Subtle top-right glow matching landing palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full blur-3xl"
            style={{ background: "var(--glow)" }}
          />

          <div className="relative z-10 grid gap-7 md:grid-cols-12 md:items-center">
            {/* Active Mentee Portrait / Desk Visual */}
            <div className="md:col-span-5">
              <div
                className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[20px]"
                style={{
                  border: "1px solid var(--line-strong)",
                  boxShadow: "var(--landing-shadow)",
                }}
              >
                <Image
                  src={active.imageUrl}
                  alt={active.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(6, 11, 28, 0.90) 0%, rgba(6, 11, 28, 0.18) 50%, transparent 100%)",
                  }}
                />

                {/* Top Verified Achievement Badge */}
                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold tracking-[0.06em] uppercase backdrop-blur-md"
                    style={{
                      backgroundColor: "rgba(6, 11, 28, 0.78)",
                      color: "#38BDF8",
                      border: "1px solid rgba(56, 189, 248, 0.35)",
                    }}
                  >
                    <Award className="h-3 w-3" aria-hidden="true" />
                    {active.achievementBadge}
                  </span>
                  <span
                    className="font-editorial flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-semibold text-white shadow-md"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--p1), var(--p2))",
                    }}
                  >
                    {active.initials}
                  </span>
                </div>

                {/* Bottom Milestone Caption */}
                <div className="absolute right-4 bottom-4 left-4">
                  <p className="m-0 text-[10.5px] font-semibold tracking-[0.12em] uppercase text-[#CBD5E1]">
                    {active.programCompleted}
                  </p>
                  <p className="font-editorial mt-0.5 mb-0 text-[17px] font-semibold text-white">
                    {active.milestoneMetric}
                  </p>
                </div>
              </div>
            </div>

            {/* Active Quote & Attribution */}
            <div className="flex flex-col justify-between gap-5 md:col-span-7">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="landing-chip inline-flex items-center gap-1.5">
                      <MapPin
                        className="h-3.5 w-3.5"
                        style={{ color: "var(--label)" }}
                        aria-hidden="true"
                      />
                      {active.location}
                    </span>
                    <span
                      className="landing-chip inline-flex items-center gap-1 font-bold"
                      style={{ color: "var(--status)" }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {active.partnerTag}
                    </span>
                  </div>

                  {/* 5-star rating motif */}
                  <div
                    className="inline-flex items-center gap-0.5"
                    aria-label="5 out of 5 rating"
                  >
                    {[0, 1, 2, 3, 4].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-current"
                        style={{ color: "var(--status)" }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Quote
                    className="mb-2 h-7 w-7 opacity-40"
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                  <blockquote
                    className="m-0 text-[16px] leading-[1.7] font-medium sm:text-[18px]"
                    style={{ color: "var(--text)" }}
                  >
                    &ldquo;{active.quote}&rdquo;
                  </blockquote>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-4 pt-5"
                style={{ borderTop: "1px solid var(--line-strong)" }}
              >
                <div>
                  <p
                    className="font-editorial m-0 text-[17px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {active.name}{" "}
                    <span
                      className="font-normal text-[13.5px]"
                      style={{ color: "var(--muted)" }}
                    >
                      &mdash; {active.role}
                    </span>
                  </p>
                  <p
                    className="mt-1 mb-0 inline-flex items-center gap-1.5 text-[12px]"
                    style={{ color: "var(--muted)" }}
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--label)" }}
                      aria-hidden="true"
                    />
                    {active.verificationNote}
                  </p>
                </div>

                {/* Carousel Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous student testimonial"
                    className="btn-secondary h-9 w-9 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="flex items-center gap-1.5 px-1">
                    {filtered.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show testimonial ${idx + 1}: ${item.name}`}
                        aria-current={idx === safeIndex ? "true" : undefined}
                        className="h-2 cursor-pointer rounded-full border-0 p-0 transition-all duration-300"
                        style={{
                          width: idx === safeIndex ? "22px" : "7px",
                          background:
                            idx === safeIndex
                              ? "linear-gradient(90deg, var(--p1), var(--p2))"
                              : "var(--line-strong)",
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next student testimonial"
                    className="btn-secondary h-9 w-9 p-0"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right faded preview (desktop) */}
        {nextItem ? (
          <button
            type="button"
            onClick={next}
            aria-label={`Next testimonial: ${nextItem.name}`}
            className="landing-surface group relative hidden cursor-pointer flex-col justify-between overflow-hidden p-4 text-left transition-all duration-200 hover:opacity-90 lg:col-span-2 lg:flex"
            style={{ opacity: 0.62 }}
          >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl grayscale transition duration-300 group-hover:grayscale-0">
              <Image
                src={nextItem.imageUrl}
                alt={nextItem.imageAlt}
                fill
                sizes="180px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,11,28,0.82), transparent 60%)",
                }}
              />
            </div>
            <div className="mt-3">
              <p
                className="font-editorial m-0 text-[13.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                {nextItem.name}
              </p>
              <p
                className="mt-0.5 mb-0 truncate text-[11.5px]"
                style={{ color: "var(--muted)" }}
              >
                {nextItem.location}
              </p>
            </div>
          </button>
        ) : null}
      </div>

      {/* All Achieved Mentee Remarks Grid (landing-card style with hover lift) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => {
          const isCurrent = idx === safeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="landing-card flex cursor-pointer flex-col justify-between p-6 text-left"
              style={{
                borderColor: isCurrent ? "var(--label)" : undefined,
                background: isCurrent
                  ? "var(--landing-surface-hover)"
                  : undefined,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="landing-chip text-[11px] font-bold"
                    style={{ color: "var(--label)" }}
                  >
                    {item.achievementBadge}
                  </span>
                  <span
                    className="text-[11.5px] font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.location}
                  </span>
                </div>

                <p
                  className="mt-4 mb-0 line-clamp-3 text-[14px] leading-[1.65]"
                  style={{ color: "var(--muted)" }}
                >
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div
                className="mt-5 flex items-center justify-between gap-2 pt-4"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="font-editorial flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[12px] font-semibold text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--p1), var(--p2))",
                    }}
                  >
                    {item.initials}
                  </span>
                  <div>
                    <p
                      className="font-editorial m-0 text-[14px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {item.name}
                    </p>
                    <p
                      className="m-0 text-[12px]"
                      style={{ color: "var(--muted)" }}
                    >
                      {item.milestoneMetric}
                    </p>
                  </div>
                </div>
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: "var(--label)" }}
                >
                  {isCurrent ? "Spotlight" : "Read →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
