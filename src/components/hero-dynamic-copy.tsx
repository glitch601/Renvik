"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import {
  ACADEMY_STATS,
  HERO_HEADLINE_ROTATING_WORDS,
  HERO_KINETIC_FOCUS_LINES,
  HERO_LIVE_STATUS_ITEMS,
} from "@/content/landing";

export function HeroDynamicCopy({
  primaryHref,
  primaryLabel,
}: {
  primaryHref: string;
  primaryLabel: string;
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const [activeStatIndex, setActiveStatIndex] = useState(0);
  const [statsHovered, setStatsHovered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const wordTimer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_HEADLINE_ROTATING_WORDS.length);
    }, 3400);

    const statusTimer = window.setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % HERO_LIVE_STATUS_ITEMS.length);
    }, 4600);

    const focusTimer = window.setInterval(() => {
      setFocusIndex((prev) => (prev + 1) % HERO_KINETIC_FOCUS_LINES.length);
    }, 4200);

    return () => {
      window.clearInterval(wordTimer);
      window.clearInterval(statusTimer);
      window.clearInterval(focusTimer);
    };
  }, []);

  useEffect(() => {
    if (statsHovered) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const statTimer = window.setInterval(() => {
      setActiveStatIndex((prev) => (prev + 1) % ACADEMY_STATS.length);
    }, 3000);

    return () => window.clearInterval(statTimer);
  }, [statsHovered]);

  const activeWord =
    HERO_HEADLINE_ROTATING_WORDS[wordIndex] ?? HERO_HEADLINE_ROTATING_WORDS[0];
  const activeStatus =
    HERO_LIVE_STATUS_ITEMS[statusIndex] ?? HERO_LIVE_STATUS_ITEMS[0];
  const activeFocus =
    HERO_KINETIC_FOCUS_LINES[focusIndex] ?? HERO_KINETIC_FOCUS_LINES[0];

  return (
    <div className="lg:col-span-5">
      {/* Live Rotating Institutional Badge */}
      <div
        className="inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.06em] uppercase"
        style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--line)",
          color: "var(--label)",
        }}
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span
            className="hero-beacon-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: "var(--p1)" }}
          />
          <span
            className="relative inline-flex h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--p1)" }}
          />
        </span>
        <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span key={statusIndex} className="hero-word-enter truncate">
          {activeStatus}
        </span>
      </div>

      {/* Dynamic Kinetic Headline */}
      <h1
        className="font-heading mt-4 mb-0 font-extrabold tracking-[-0.03em]"
        style={{
          fontSize: "clamp(30px, 3.6vw, 48px)",
          lineHeight: 1.08,
          color: "var(--text)",
        }}
      >
        Structured Trading Education Built Like a{" "}
        <span
          key={wordIndex}
          className="hero-word-enter inline-block"
          style={{
            background: "linear-gradient(90deg, var(--p1), var(--p2))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {activeWord}
        </span>
      </h1>

      {/* Rotating Live Focus Strip */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase"
          style={{
            backgroundColor: "rgba(14, 165, 233, 0.14)",
            color: "var(--label)",
            border: "1px solid var(--line)",
          }}
        >
          <TrendingUp className="h-3 w-3" aria-hidden="true" />
          Live Focus
        </span>
        <div className="min-h-[24px] flex-1">
          <p
            key={focusIndex}
            className="text-carousel-enter font-heading m-0 text-[13.5px] font-bold sm:text-[14.5px]"
            style={{ color: "var(--label)" }}
          >
            {activeFocus}
          </p>
        </div>
      </div>

      <p
        className="mt-3.5 mb-0 max-w-[54ch] text-[15.5px] leading-[1.6]"
        style={{ color: "var(--muted)" }}
      >
        {BRAND_NAME} trains disciplined forex and financial market traders
        through graded terms, live Nairobi workshops, and prop-firm risk
        governance — giving students, proprietary firms, and partners clear
        academic standards before sign-in.
      </p>

      {/* Primary & Secondary CTAs */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href={primaryHref}
          className="btn-primary h-11 px-6 text-[14.5px] no-underline"
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a
          href="#programs"
          className="btn-secondary h-11 px-5 text-[14px] no-underline"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>View Programs</span>
        </a>
        <Link
          href="/events"
          className="btn-secondary h-11 px-5 text-[14px] no-underline"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Upcoming Events</span>
        </Link>
      </div>

      {/* Compliance & Trust Strip */}
      <div
        className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium"
        style={{ color: "var(--muted)" }}
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          100% Educational · Zero Signals
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Building2
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          Prop-Firm &amp; Investor Ready
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Award
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          Graded Risk Rubrics
        </span>
      </div>

      {/* Dynamic Spotlight 4-Card Academic Scorecard */}
      <div
        className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2"
        onMouseEnter={() => setStatsHovered(true)}
        onMouseLeave={() => setStatsHovered(false)}
      >
        {ACADEMY_STATS.map((stat, idx) => {
          const isSpotlight = idx === activeStatIndex;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => setActiveStatIndex(idx)}
              onMouseEnter={() => setActiveStatIndex(idx)}
              className="relative overflow-hidden rounded-2xl px-3.5 py-3 text-left transition-all duration-300 cursor-pointer"
              style={{
                backgroundColor: "var(--card)",
                border: isSpotlight
                  ? "1px solid var(--label)"
                  : "1px solid var(--line)",
                transform: isSpotlight ? "translateY(-2px)" : "translateY(0)",
                boxShadow: isSpotlight
                  ? "0 10px 24px -10px var(--glow)"
                  : "none",
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 left-0 h-[2.5px] transition-opacity duration-300"
                style={{
                  background: "linear-gradient(90deg, var(--p1), var(--p2))",
                  opacity: isSpotlight ? 1 : 0,
                }}
              />
              <p
                className="font-heading m-0 text-[18px] font-extrabold tracking-[-0.02em]"
                style={{ color: isSpotlight ? "var(--label)" : "var(--text)" }}
              >
                {stat.value}
              </p>
              <p
                className="mt-0.5 mb-0 text-[11.5px] font-semibold leading-tight"
                style={{ color: "var(--label)" }}
              >
                {stat.label}
              </p>
              <p
                className="mt-0.5 mb-0 text-[11px]"
                style={{ color: "var(--muted)" }}
              >
                {stat.detail}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
