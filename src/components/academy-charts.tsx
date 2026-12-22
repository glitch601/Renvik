"use client";

import { useState } from "react";
import {
  COHORT_READINESS_BENCHMARKS,
  CURRICULUM_ALLOCATION_CHART,
  PROP_READINESS_THRESHOLD,
} from "@/content/landing";

/**
 * Hero visual chart comparing a risk-managed academy progression curve
 * against an unstructured volatile retail curve. Communicates the school's
 * core philosophy in seconds without needing paragraphs of prose.
 */
export function RiskDisciplineCurveChart() {
  const [selectedStage, setSelectedStage] = useState<number>(3);

  const milestones = [
    {
      idx: 0,
      label: "Term 1",
      x: 78,
      y: 148,
      metric: "Demo Desk",
      note: "Max 1% risk / trade learned",
    },
    {
      idx: 1,
      label: "Term 2",
      x: 186,
      y: 120,
      metric: "Playbook",
      note: "Repeatable chart structure",
    },
    {
      idx: 2,
      label: "Term 3",
      x: 294,
      y: 86,
      metric: "Risk Audit",
      note: "Drawdown capped ≤ 2%/day",
    },
    {
      idx: 3,
      label: "Prop Ready",
      x: 404,
      y: 44,
      metric: "Evaluation",
      note: "60-day audited consistency",
    },
  ] as const;

  const active = milestones[selectedStage] ?? milestones[3];

  return (
    <div
      className="rounded-2xl p-4 sm:p-5"
      style={{
        backgroundColor: "var(--input)",
        border: "1px solid var(--line)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p
            className="m-0 text-[10.5px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Academic Risk Model
          </p>
          <p
            className="font-editorial mt-0.5 mb-0 text-[14.5px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            Structured Curriculum vs. Unstructured Trading
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5" style={{ color: "var(--text)" }}>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--p1)" }}
              aria-hidden="true"
            />
            Academy Track
          </span>
          <span className="inline-flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--status)" }}
              aria-hidden="true"
            />
            Unstructured
          </span>
        </div>
      </div>

      <div className="mt-3 w-full">
        <svg
          viewBox="0 0 440 198"
          role="img"
          aria-label="Illustrative chart comparing steady risk-managed academic progression against volatile unstructured trading"
          className="h-auto w-full overflow-visible"
        >
          <defs>
            <linearGradient id="academyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="academyLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>

          {/* Horizontal academic grid lines */}
          {[36, 76, 116, 156].map((y) => (
            <line
              key={y}
              x1="28"
              y1={y}
              x2="424"
              y2={y}
              stroke="var(--line)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}

          {/* Y-axis semantic markers */}
          <text x="4" y="40" fontSize="9.5" fill="var(--muted)">
            High
          </text>
          <text x="4" y="120" fontSize="9.5" fill="var(--muted)">
            Base
          </text>
          <text x="4" y="160" fontSize="9.5" fill="var(--muted)">
            DD
          </text>

          {/* Unstructured volatile retail path */}
          <path
            d="M 32 152 L 62 128 L 92 162 L 128 118 L 158 168 L 194 142 L 228 174 L 266 136 L 304 176 L 348 150 L 384 182 L 418 164"
            fill="none"
            stroke="var(--status)"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Structured academy filled area */}
          <path
            d="M 32 158 C 60 154, 70 150, 78 148 C 116 138, 148 130, 186 120 C 224 109, 258 98, 294 86 C 334 72, 370 57, 404 44 L 404 172 L 32 172 Z"
            fill="url(#academyAreaGrad)"
          />

          {/* Structured academy solid curve */}
          <path
            d="M 32 158 C 60 154, 70 150, 78 148 C 116 138, 148 130, 186 120 C 224 109, 258 98, 294 86 C 334 72, 370 57, 404 44"
            fill="none"
            stroke="url(#academyLineGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Interactive milestone points */}
          {milestones.map((m) => {
            const isSelected = m.idx === selectedStage;
            return (
              <g
                key={m.label}
                onClick={() => setSelectedStage(m.idx)}
                onMouseEnter={() => setSelectedStage(m.idx)}
                className="cursor-pointer"
              >
                {isSelected ? (
                  <>
                    <line
                      x1={m.x}
                      y1={m.y}
                      x2={m.x}
                      y2="174"
                      stroke="var(--label)"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                      opacity="0.7"
                    />
                    <circle
                      cx={m.x}
                      cy={m.y}
                      r="11"
                      fill="var(--p1)"
                      opacity="0.22"
                    />
                  </>
                ) : null}
                <circle
                  cx={m.x}
                  cy={m.y}
                  r={isSelected ? "5.5" : "4"}
                  fill={isSelected ? "var(--p1)" : "var(--bg)"}
                  stroke="var(--p1)"
                  strokeWidth="2.4"
                />
                <text
                  x={m.x}
                  y="191"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? "700" : "500"}
                  fill={isSelected ? "var(--text)" : "var(--muted)"}
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive milestone readout pill */}
      <div
        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px]"
        style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--line)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="rounded-md px-2 py-0.5 text-[11px] font-bold"
            style={{
              backgroundColor: "rgba(14, 165, 233, 0.16)",
              color: "var(--label)",
            }}
          >
            {active.label} · {active.metric}
          </span>
          <span style={{ color: "var(--text)" }}>{active.note}</span>
        </div>
        <span className="text-[11px]" style={{ color: "var(--muted)" }}>
          Illustrative model · Education only
        </span>
      </div>
    </div>
  );
}

/**
 * Donut chart showing the school's institutional curriculum weighting:
 * 40% Risk & Capital Preservation, 30% Market Structure, 20% Labs, 10% Audits.
 */
export function CurriculumDonutChart() {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = CURRICULUM_ALLOCATION_CHART.reduce<
    Array<{
      label: string;
      percent: number;
      color: string;
      dashArray: string;
      dashOffset: number;
    }>
  >((acc, item) => {
    const used = acc.reduce((sum, s) => sum + s.percent, 0);
    const length = (item.percent / 100) * circumference;
    const gap = 3;
    const dashOffset = -(used / 100) * circumference;
    acc.push({
      ...item,
      dashArray: `${Math.max(0, length - gap)} ${circumference}`,
      dashOffset,
    });
    return acc;
  }, []);

  return (
    <div className="glass-card flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
      <div className="relative mx-auto h-[156px] w-[156px] shrink-0 sm:mx-0">
        <svg
          viewBox="0 0 150 150"
          role="img"
          aria-label="Curriculum allocation donut chart: 40% Risk and Capital Preservation, 30% Market Structure, 20% Live Chart Labs, 10% Journaling and Ethics"
          className="h-full w-full -rotate-90"
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="var(--line)"
            strokeWidth="16"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className="font-editorial text-[22px] font-semibold leading-none"
            style={{ color: "var(--text)" }}
          >
            40%
          </span>
          <span
            className="mt-1 text-[10.5px] font-semibold tracking-[0.06em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Risk First
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Syllabus Composition
          </p>
          <h3
            className="font-editorial mt-1 mb-0 text-[18px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            How Academic Hours Are Allocated
          </h3>
        </div>

        <div className="space-y-2.5">
          {CURRICULUM_ALLOCATION_CHART.map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-2 font-medium" style={{ color: "var(--text)" }}>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                <span className="font-editorial font-semibold" style={{ color: "var(--text)" }}>
                  {item.percent}%
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--input)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percent}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type ReadinessSeriesKey = "riskCompliance" | "journalScore" | "discipline";
type ReadinessFilterKey = ReadinessSeriesKey | "composite";

const READINESS_SERIES: ReadonlyArray<{
  key: ReadinessSeriesKey;
  label: string;
  shortLabel: string;
  color: string;
}> = [
  {
    key: "riskCompliance",
    label: "Risk-Cap Adherence",
    shortLabel: "Risk-Cap",
    color: "#0EA5E9",
  },
  {
    key: "journalScore",
    label: "Journal Audit",
    shortLabel: "Journal",
    color: "#6366F1",
  },
  {
    key: "discipline",
    label: "Rule Mastery",
    shortLabel: "Rule Mastery",
    color: "#10B981",
  },
] as const;

function buildDiamondPath(cx: number, cy: number, r: number): string {
  return `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)} L ${(cx + r).toFixed(1)} ${cy.toFixed(1)} L ${cx.toFixed(1)} ${(cy + r).toFixed(1)} L ${(cx - r).toFixed(1)} ${cy.toFixed(1)} Z`;
}

/**
 * Multi-series line graph illustrating Term 1 -> Term 4 progression across
 * three rubric pillars and their composite average on an honest 0-100% scale
 * against the 85% Prop-Firm Evaluation Readiness threshold.
 */
export function CohortReadinessChart() {
  const [selectedIdx, setSelectedIdx] = useState<number>(
    COHORT_READINESS_BENCHMARKS.length - 1,
  );
  const [focusedSeries, setFocusedSeries] = useState<ReadinessFilterKey | null>(
    null,
  );

  const plotLeft = 40;
  const plotRight = 492;
  const plotTop = 26;
  const plotBottom = 182;
  const plotHeight = plotBottom - plotTop;
  const termXs = [78, 198, 318, 438] as const;

  const xForIndex = (idx: number): number => termXs[idx] ?? 438;
  const yForValue = (val: number): number =>
    plotBottom - (val / 100) * plotHeight;

  const thresholdY = yForValue(PROP_READINESS_THRESHOLD);

  const termComposites = COHORT_READINESS_BENCHMARKS.map((row, idx) => {
    const avg = Number(
      ((row.riskCompliance + row.journalScore + row.discipline) / 3).toFixed(1),
    );
    return {
      idx,
      x: xForIndex(idx),
      y: yForValue(avg),
      avg,
      meetsBenchmark: avg >= PROP_READINESS_THRESHOLD,
    };
  });

  const compositePolyline = termComposites
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const compositeAreaPath =
    termComposites.length > 0
      ? [
          `M ${termComposites[0]!.x.toFixed(1)} ${plotBottom.toFixed(1)}`,
          ...termComposites.map(
            (pt) => `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`,
          ),
          `L ${termComposites[termComposites.length - 1]!.x.toFixed(1)} ${plotBottom.toFixed(1)}`,
          "Z",
        ].join(" ")
      : "";

  const seriesPlots = READINESS_SERIES.map((series) => {
    const points = COHORT_READINESS_BENCHMARKS.map((row, idx) => {
      const value = row[series.key];
      return {
        idx,
        x: xForIndex(idx),
        y: yForValue(value),
        value,
      };
    });
    const polyline = points
      .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");
    const areaPath =
      points.length > 0
        ? [
            `M ${points[0]!.x.toFixed(1)} ${plotBottom.toFixed(1)}`,
            ...points.map((pt) => `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`),
            `L ${points[points.length - 1]!.x.toFixed(1)} ${plotBottom.toFixed(1)}`,
            "Z",
          ].join(" ")
        : "";
    return { ...series, points, polyline, areaPath };
  });

  const firstTerm = COHORT_READINESS_BENCHMARKS[0];
  const finalTerm =
    COHORT_READINESS_BENCHMARKS[COHORT_READINESS_BENCHMARKS.length - 1];
  const activeTerm = COHORT_READINESS_BENCHMARKS[selectedIdx] ?? finalTerm;

  if (!firstTerm || !finalTerm || !activeTerm) {
    return null;
  }

  const activeX = xForIndex(selectedIdx);

  const firstComposite = termComposites[0]?.avg ?? 0;
  const finalComposite = termComposites[termComposites.length - 1]?.avg ?? 0;
  const compositeGain = finalComposite - firstComposite;
  const activeComposite = termComposites[selectedIdx]?.avg ?? finalComposite;

  const focusedSeriesMeta =
    focusedSeries && focusedSeries !== "composite"
      ? READINESS_SERIES.find((s) => s.key === focusedSeries) ?? null
      : null;
  const focusedSeriesDelta =
    focusedSeries === "composite"
      ? Number(compositeGain.toFixed(1))
      : focusedSeries
        ? finalTerm[focusedSeries] - firstTerm[focusedSeries]
        : null;

  const statusMeta =
    activeComposite >= PROP_READINESS_THRESHOLD
      ? {
          label: `Eval Ready · ${activeComposite.toFixed(1)}% Avg`,
          bg: "rgba(16, 185, 129, 0.14)",
          color: "#10B981",
          border: "rgba(16, 185, 129, 0.32)",
        }
      : activeComposite >= 70
        ? {
            label: `Audit Stage · ${activeComposite.toFixed(1)}% Avg`,
            bg: "rgba(14, 165, 233, 0.14)",
            color: "var(--label)",
            border: "rgba(14, 165, 233, 0.30)",
          }
        : {
            label: `Foundation · ${activeComposite.toFixed(1)}% Avg`,
            bg: "rgba(245, 158, 11, 0.14)",
            color: "var(--status)",
            border: "rgba(245, 158, 11, 0.30)",
          };

  return (
    <div className="flex h-full flex-col justify-between py-1 sm:py-2">
      <div>
        {/* Chart Header */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p
              className="m-0 text-[10.5px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              Auditable Academic Benchmarks
            </p>
            <h3
              className="font-editorial mt-1 mb-0 text-[18px] font-semibold leading-snug sm:text-[19px]"
              style={{ color: "var(--text)" }}
            >
              Cohort Readiness Trajectory (Prop-Firm Rubric)
            </h3>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              color: "#10B981",
              border: "1px solid rgba(16, 185, 129, 0.28)",
            }}
          >
            +{compositeGain.toFixed(1)} pts T1→T4
          </span>
        </div>

        {/* Institutional KPI Summary Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div
            className="rounded-xl px-3 py-2"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
            }}
          >
            <span
              className="block text-[10px] font-semibold tracking-[0.08em] uppercase"
              style={{ color: "var(--muted)" }}
            >
              T4 Composite
            </span>
            <span
              className="font-editorial mt-0.5 block text-[16px] font-semibold leading-tight tabular-nums"
              style={{ color: "var(--text)" }}
            >
              {finalComposite.toFixed(1)}%
            </span>
          </div>

          <div
            className="rounded-xl px-3 py-2"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
            }}
          >
            <span
              className="block text-[10px] font-semibold tracking-[0.08em] uppercase"
              style={{ color: "var(--muted)" }}
            >
              Eval Threshold
            </span>
            <span
              className="font-editorial mt-0.5 block text-[16px] font-semibold leading-tight tabular-nums"
              style={{ color: "#10B981" }}
            >
              ≥ {PROP_READINESS_THRESHOLD}%
            </span>
          </div>

          <div
            className="rounded-xl px-3 py-2"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
            }}
          >
            <span
              className="block text-[10px] font-semibold tracking-[0.08em] uppercase"
              style={{ color: "var(--muted)" }}
            >
              Risk Ceiling
            </span>
            <span
              className="font-editorial mt-0.5 block text-[16px] font-semibold leading-tight tabular-nums"
              style={{ color: "var(--label)" }}
            >
              ≤ 2.0%/d
            </span>
          </div>
        </div>

        {/* Interactive Series Filter Legend */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {READINESS_SERIES.map((series) => {
              const isFocused = focusedSeries === series.key;
              const isDimmed =
                focusedSeries !== null && focusedSeries !== series.key;

              return (
                <button
                  key={series.key}
                  type="button"
                  onClick={() =>
                    setFocusedSeries((prev) =>
                      prev === series.key ? null : series.key,
                    )
                  }
                  aria-pressed={isFocused}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-150"
                  style={{
                    backgroundColor: isFocused
                      ? `${series.color}1F`
                      : "var(--input)",
                    color: isFocused ? series.color : "var(--text)",
                    border: `1px solid ${
                      isFocused ? `${series.color}80` : "var(--line)"
                    }`,
                    opacity: isDimmed ? 0.5 : 1,
                  }}
                >
                  <span
                    className="relative inline-flex w-3.5 items-center justify-center"
                    aria-hidden="true"
                  >
                    <span
                      className="h-[2px] w-full rounded-full"
                      style={{ backgroundColor: series.color }}
                    />
                    <span
                      className="absolute h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: series.color }}
                    />
                  </span>
                  <span>{series.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                setFocusedSeries((prev) =>
                  prev === "composite" ? null : "composite",
                )
              }
              aria-pressed={focusedSeries === "composite"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-150"
              style={{
                backgroundColor:
                  focusedSeries === "composite"
                    ? "rgba(245, 158, 11, 0.16)"
                    : "var(--input)",
                color:
                  focusedSeries === "composite"
                    ? "var(--status)"
                    : "var(--muted)",
                border: `1px solid ${
                  focusedSeries === "composite"
                    ? "rgba(245, 158, 11, 0.5)"
                    : "var(--line)"
                }`,
                opacity:
                  focusedSeries !== null && focusedSeries !== "composite"
                    ? 0.5
                    : 1,
              }}
            >
              <span
                className="h-2 w-2 shrink-0 rotate-45 rounded-[1px]"
                style={{ backgroundColor: "var(--status)" }}
                aria-hidden="true"
              />
              <span>Composite Avg</span>
            </button>
          </div>

          <span
            className="text-[10.5px] font-medium tabular-nums"
            style={{
              color:
                focusedSeries === "composite"
                  ? "var(--status)"
                  : focusedSeriesMeta
                    ? focusedSeriesMeta.color
                    : "var(--muted)",
            }}
          >
            {focusedSeries === "composite" && focusedSeriesDelta !== null
              ? `Composite: +${focusedSeriesDelta.toFixed(1)} pts T1→T4`
              : focusedSeriesMeta && focusedSeriesDelta !== null
                ? `${focusedSeriesMeta.shortLabel}: +${focusedSeriesDelta} pts T1→T4`
                : "Hover or click term"}
          </span>
        </div>

        {/* Multi-Series Line Graph */}
        <div className="mt-3 w-full">
          <svg
            viewBox="0 0 540 246"
            role="img"
            aria-label="Line graph comparing Term 1 through Term 4 Risk-Cap Adherence, Journal Audit, Rule Mastery, and Composite Average scores on a 0 to 100 percent scale against the 85 percent prop-firm evaluation benchmark"
            className="h-auto w-full overflow-visible"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            <defs>
              {READINESS_SERIES.map((series) => (
                <linearGradient
                  key={series.key}
                  id={`cohortAreaGrad-${series.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={series.color} stopOpacity="0.20" />
                  <stop offset="100%" stopColor={series.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
              <linearGradient
                id="cohortAreaGrad-composite"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="var(--status)" stopOpacity="0.20" />
                <stop offset="100%" stopColor="var(--status)" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient
                id="evalReadinessZone"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Prop-Firm Evaluation Readiness Zone (85% - 100%) */}
            <rect
              x={plotLeft}
              y={plotTop}
              width={plotRight - plotLeft}
              height={thresholdY - plotTop}
              rx="4"
              fill="url(#evalReadinessZone)"
            />

            {/* Y-Axis Spine */}
            <line
              x1={plotLeft}
              y1={plotTop}
              x2={plotLeft}
              y2={plotBottom}
              stroke="var(--line)"
              strokeWidth="1.25"
            />

            {/* Horizontal Percentage Gridlines (Honest 0% - 100% Scale) */}
            {[0, 25, 50, 75, 100].map((pct) => {
              const y = yForValue(pct);
              return (
                <g key={pct}>
                  <line
                    x1={plotLeft}
                    y1={y}
                    x2={plotRight}
                    y2={y}
                    stroke="var(--line)"
                    strokeDasharray={pct === 0 ? undefined : "3 4"}
                    strokeWidth={pct === 0 ? "1.25" : "1"}
                  />
                  <text
                    x={plotLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="9.5"
                    fontWeight="500"
                    fill="var(--muted)"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Active Term Vertical Crosshair Guide */}
            <line
              x1={activeX}
              y1={plotTop}
              x2={activeX}
              y2={plotBottom}
              stroke="var(--label)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              strokeOpacity="0.55"
            />

            {/* 85% Prop-Firm Evaluation Benchmark Reference Line & Zone Label */}
            <line
              x1={plotLeft}
              y1={thresholdY}
              x2={plotRight}
              y2={thresholdY}
              stroke="#10B981"
              strokeWidth="1.4"
              strokeDasharray="5 4"
              strokeOpacity="0.85"
            />
            <text
              x={plotLeft + 8}
              y={plotTop + 14}
              fontSize="8.8"
              fontWeight="700"
              letterSpacing="0.06em"
              fill="#10B981"
            >
              EVAL-READY ZONE (≥ {PROP_READINESS_THRESHOLD}%)
            </text>

            {/* Right-axis 85% Benchmark Pill */}
            <rect
              x={plotRight + 5}
              y={thresholdY - 9}
              width="38"
              height="18"
              rx="5"
              fill="rgba(16, 185, 129, 0.16)"
              stroke="rgba(16, 185, 129, 0.48)"
              strokeWidth="1"
            />
            <text
              x={plotRight + 24}
              y={thresholdY + 3.2}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="800"
              fill="#10B981"
            >
              {PROP_READINESS_THRESHOLD}%
            </text>

            {/* Three Rubric Pillar Series Lines */}
            {seriesPlots.map((series) => {
              const isFocused = focusedSeries === series.key;
              const isDimmed =
                focusedSeries !== null && focusedSeries !== series.key;

              return (
                <g
                  key={series.key}
                  className="transition-opacity duration-200"
                  opacity={isDimmed ? 0.16 : 1}
                >
                  {isFocused ? (
                    <path
                      d={series.areaPath}
                      fill={`url(#cohortAreaGrad-${series.key})`}
                    />
                  ) : null}

                  <polyline
                    points={series.polyline}
                    fill="none"
                    stroke={series.color}
                    strokeWidth={isFocused ? "2.8" : "2.15"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {series.points.map((pt) => {
                    const isSelectedTerm = pt.idx === selectedIdx;
                    return (
                      <g key={`${series.key}-${pt.idx}`}>
                        {isSelectedTerm && !isDimmed ? (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isFocused ? 8 : 6.5}
                            fill={series.color}
                            opacity="0.18"
                          />
                        ) : null}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelectedTerm ? 4.4 : 3.2}
                          fill={isSelectedTerm ? series.color : "var(--bg)"}
                          stroke={isSelectedTerm ? "var(--bg)" : series.color}
                          strokeWidth={isSelectedTerm ? "1.6" : "2"}
                        />
                        {isFocused ? (
                          <text
                            x={pt.x}
                            y={pt.y - 10}
                            textAnchor="middle"
                            fontSize={isSelectedTerm ? "10" : "9"}
                            fontWeight="800"
                            fill={series.color}
                          >
                            {pt.value}%
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Composite Average Trendline */}
            <g
              className="transition-opacity duration-200"
              opacity={
                focusedSeries !== null && focusedSeries !== "composite"
                  ? 0.16
                  : 1
              }
            >
              {focusedSeries === "composite" ? (
                <path
                  d={compositeAreaPath}
                  fill="url(#cohortAreaGrad-composite)"
                />
              ) : null}
              <polyline
                points={compositePolyline}
                fill="none"
                stroke="var(--status)"
                strokeWidth={focusedSeries === "composite" ? "2.8" : "2"}
                strokeDasharray={
                  focusedSeries === "composite" ? undefined : "5 4"
                }
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {termComposites.map((pt) => {
                const isSelected = pt.idx === selectedIdx;
                return (
                  <g key={`composite-${pt.idx}`}>
                    {isSelected ? (
                      <path
                        d={buildDiamondPath(pt.x, pt.y, 7.5)}
                        fill="var(--status)"
                        opacity="0.22"
                      />
                    ) : null}
                    <path
                      d={buildDiamondPath(pt.x, pt.y, isSelected ? 4.4 : 3.4)}
                      fill={isSelected ? "var(--status)" : "var(--bg)"}
                      stroke="var(--status)"
                      strokeWidth="1.9"
                    />
                    {focusedSeries === "composite" ? (
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        fontSize={isSelected ? "10" : "9"}
                        fontWeight="800"
                        fill="var(--status)"
                      >
                        {pt.avg.toFixed(1)}%
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>

            {/* Interactive Term Columns, X-Axis Labels & Composite Avg Pills */}
            {COHORT_READINESS_BENCHMARKS.map((row, idx) => {
              const x = xForIndex(idx);
              const isSelected = idx === selectedIdx;
              const comp = termComposites[idx];
              const avgVal = comp?.avg ?? 0;
              const meetsEval = comp?.meetsBenchmark ?? false;

              return (
                <g
                  key={row.term}
                  role="button"
                  tabIndex={0}
                  aria-label={`${row.term} ${row.title}: Risk-Cap ${row.riskCompliance}%, Journal ${row.journalScore}%, Rule Mastery ${row.discipline}%, Composite ${avgVal.toFixed(1)}%`}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onFocus={() => setSelectedIdx(idx)}
                  onClick={() => setSelectedIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedIdx(idx);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  <rect
                    x={x - 58}
                    y={plotTop - 10}
                    width="116"
                    height={plotBottom - plotTop + 72}
                    fill="transparent"
                  />
                  <text
                    x={x}
                    y="199"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight={isSelected ? "800" : "600"}
                    fill={isSelected ? "var(--text)" : "var(--muted)"}
                  >
                    {row.term}
                  </text>
                  <text
                    x={x}
                    y="213"
                    textAnchor="middle"
                    fontSize="9.2"
                    fontWeight="600"
                    fill={isSelected ? "var(--label)" : "var(--muted)"}
                    opacity={isSelected ? 1 : 0.82}
                  >
                    {row.code} · {row.weeks}
                  </text>

                  {/* Composite Average Pill per Term */}
                  <rect
                    x={x - 35}
                    y="221"
                    width="70"
                    height="18"
                    rx="9"
                    fill={
                      meetsEval
                        ? "rgba(16, 185, 129, 0.14)"
                        : isSelected
                          ? "rgba(14, 165, 233, 0.14)"
                          : "var(--input)"
                    }
                    stroke={
                      meetsEval
                        ? "rgba(16, 185, 129, 0.42)"
                        : isSelected
                          ? "rgba(56, 189, 248, 0.45)"
                          : "var(--line)"
                    }
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y="233.2"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill={
                      meetsEval
                        ? "#10B981"
                        : isSelected
                          ? "var(--label)"
                          : "var(--muted)"
                    }
                  >
                    Avg {avgVal.toFixed(1)}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Selected Term Audit Breakdown */}
        <div
          className="mt-3 rounded-2xl p-3.5"
          style={{
            backgroundColor: "var(--input)",
            border: "1px solid var(--line)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] uppercase"
                style={{
                  backgroundColor: "rgba(14, 165, 233, 0.14)",
                  color: "var(--label)",
                }}
              >
                {activeTerm.code}
              </span>
              <span
                className="font-editorial truncate text-[13.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                {activeTerm.term} · {activeTerm.title}
              </span>
            </div>

            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tabular-nums"
              style={{
                backgroundColor: statusMeta.bg,
                color: statusMeta.color,
                border: `1px solid ${statusMeta.border}`,
              }}
            >
              {statusMeta.label}
            </span>
          </div>

          {/* 3-Metric Bullet Bars with 85% Eval Benchmark Tick */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {READINESS_SERIES.map((series) => {
              const score = activeTerm[series.key];
              const gapToEval = score - PROP_READINESS_THRESHOLD;
              return (
                <div key={series.key}>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span
                      className="truncate font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      {series.shortLabel}
                    </span>
                    <span
                      className="font-editorial font-semibold tabular-nums"
                      style={{
                        color:
                          gapToEval >= 0 ? "#10B981" : "var(--text)",
                      }}
                    >
                      {score}%
                    </span>
                  </div>
                  <div
                    className="relative mt-1 h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--line)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${score}%`,
                        backgroundColor: series.color,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      title={`${PROP_READINESS_THRESHOLD}% Eval Benchmark`}
                      className="absolute top-0 bottom-0 w-[1.5px]"
                      style={{
                        left: `${PROP_READINESS_THRESHOLD}%`,
                        backgroundColor: "#10B981",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 text-[11.5px]"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <span style={{ color: "var(--text)" }}>
              <strong style={{ color: "var(--label)" }}>Deliverable:</strong>{" "}
              {activeTerm.milestone}
            </span>
            <span
              className="shrink-0 font-semibold tabular-nums"
              style={{ color: "var(--muted)" }}
            >
              Daily Cap: {activeTerm.drawdownCap}
            </span>
          </div>
        </div>
      </div>

      {/* Compliance Footnote */}
      <p
        className="mt-4 mb-0 text-[11px] leading-[1.45]"
        style={{ color: "var(--muted)" }}
      >
        *Illustrative internal academic rubric targets for simulated coursework
        and journal reviews. Not a guarantee of funded-account passage or live
        trading profits.
      </p>
    </div>
  );
}
