"use client";

import { useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Circle,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import type { CourseCategoryId } from "@/content/classes";

interface InteractiveTradingLabProps {
  categoryId: CourseCategoryId;
}

const LAB_TITLES: Record<
  CourseCategoryId,
  { badge: string; title: string; subtitle: string }
> = {
  "basics-of-trading": {
    badge: "Try It Yourself · Pip & Lot Sandbox",
    title: "Test How Lot Size & Stop-Loss Control Dollar Risk",
    subtitle:
      "Adjust the pair, lot size, and stop-loss distance to see live pip value and exposure math.",
  },
  "prop-firms": {
    badge: "Try It Yourself · Rulebook Explorer",
    title: "Compare 2-Step Static vs. 1-Step Trailing Evaluations",
    subtitle:
      "Switch evaluation structure and notional account size to audit profit targets and drawdown floors.",
  },
  "funded-accounts": {
    badge: "Try It Yourself · Drawdown Survival Calculator",
    title: "Calculate Your True Risk Capital & Consecutive Loss Runway",
    subtitle:
      "See how cutting risk from 2% to 0.25%–0.5% dramatically expands your survival buffer.",
  },
  "trading-mechanics": {
    badge: "Try It Yourself · Position Size & Expectancy Lab",
    title: "Compute Lot Size & R-Multiple Strategy Expectancy",
    subtitle:
      "Test how stop-loss width adjusts lot size while win rate and reward-to-risk shape expectancy.",
  },
  "trading-tools": {
    badge: "Try It Yourself · Desk Compliance Checklist",
    title: "Run the 5-Point Pre-Session Readiness Audit",
    subtitle:
      "Check off each desk discipline step to score your process compliance before analyzing charts.",
  },
  "advanced-research-papers": {
    badge: "Research Lab · Paper Matrix",
    title: "Compare Momentum, Trend & Behavioral Study Findings",
    subtitle:
      "Use the interactive drawdown & expectancy calculators to stress-test academic hypotheses.",
  },
  "advanced-backtest-history": {
    badge: "Backtest Lab · Kelly & Drawdown Simulator",
    title: "Stress-Test Your Risk % Against Losing Streaks",
    subtitle:
      "Compare Full Kelly vs. Fractional Kelly survival buffers across a 100-trade sequence.",
  },
  "advanced-institutional-execution": {
    badge: "Scaling Lab · Portfolio Risk Budget",
    title: "Check Correlated USD Exposure & Survival Runway",
    subtitle:
      "Model your daily drawdown limit across multiple open pairs and funded allocations.",
  },
};

function BasicsLab() {
  const [pair, setPair] = useState<"EUR/USD" | "GBP/USD" | "GBP/JPY">("EUR/USD");
  const [lotSize, setLotSize] = useState<number>(0.05);
  const [stopPips, setStopPips] = useState<number>(25);

  const pipValuePerStandardLot = pair === "GBP/JPY" ? 6.5 : 10;
  const pipValue = lotSize * pipValuePerStandardLot;
  const dollarRisk = pipValue * stopPips;
  const units = Math.round(lotSize * 100_000);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="lab-basics-pair"
            className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-[0.06em]"
            style={{ color: "var(--muted)" }}
          >
            Currency Pair
          </label>
          <select
            id="lab-basics-pair"
            value={pair}
            onChange={(e) =>
              setPair(e.target.value as "EUR/USD" | "GBP/USD" | "GBP/JPY")
            }
            className="field-input field-input-compact px-3"
          >
            <option value="EUR/USD">EUR/USD (~$10/pip std)</option>
            <option value="GBP/USD">GBP/USD (~$10/pip std)</option>
            <option value="GBP/JPY">GBP/JPY (~$6.50/pip std)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="lab-basics-lot"
            className="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-[0.06em]"
            style={{ color: "var(--muted)" }}
          >
            <span>Lot Size</span>
            <span style={{ color: "var(--text)" }}>{lotSize.toFixed(2)} lots</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[0.01, 0.05, 0.1, 0.25, 1.0].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLotSize(preset)}
                className="rounded-lg px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    lotSize === preset ? "var(--p1)" : "var(--card)",
                  color: lotSize === preset ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${lotSize === preset ? "transparent" : "var(--line)"}`,
                }}
              >
                {preset.toFixed(2)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="lab-basics-sl"
            className="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-[0.06em]"
            style={{ color: "var(--muted)" }}
          >
            <span>Stop-Loss</span>
            <span style={{ color: "var(--text)" }}>{stopPips} pips</span>
          </label>
          <input
            id="lab-basics-sl"
            type="range"
            min={5}
            max={100}
            step={5}
            value={stopPips}
            onChange={(e) => setStopPips(Number(e.target.value))}
            className="mt-2 w-full accent-[#0EA5E9] cursor-pointer"
          />
        </div>
      </div>

      <div
        className="grid gap-3 rounded-xl p-3.5 sm:grid-cols-3"
        style={{
          backgroundColor: "var(--card)",
          borderLeft: "4px solid #10B981",
          borderTop: "1px solid var(--line)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Contract Exposure
          </p>
          <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "var(--text)" }}>
            {units.toLocaleString()} units
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Value Per Pip
          </p>
          <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "var(--label)" }}>
            ${pipValue.toFixed(2)} / pip
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Planned Stop-Loss Risk
          </p>
          <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "#10B981" }}>
            ${dollarRisk.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

function PropFirmsLab() {
  const [model, setModel] = useState<"2-step" | "1-step">("2-step");
  const [accountSize, setAccountSize] = useState<number>(50_000);

  const phase1Pct = model === "2-step" ? 8 : 10;
  const phase2Pct = model === "2-step" ? 5 : 0;
  const dailyLossPct = model === "2-step" ? 5 : 4;
  const overallDdPct = model === "2-step" ? 10 : 6;
  const ddType = model === "2-step" ? "Static Floor" : "Trailing Equity";
  const phase1Dollars = (accountSize * phase1Pct) / 100;
  const consistencyMaxDay = phase1Dollars * 0.3;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "2-step", label: "2-Step (Static DD)" },
              { id: "1-step", label: "1-Step (Trailing DD)" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setModel(item.id)}
              className="rounded-lg px-3 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors"
              style={{
                backgroundColor: model === item.id ? "var(--p1)" : "var(--card)",
                color: model === item.id ? "#FFFFFF" : "var(--text)",
                border: `1px solid ${model === item.id ? "transparent" : "var(--line)"}`,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[10_000, 50_000, 100_000].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setAccountSize(size)}
              className="rounded-lg px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  accountSize === size ? "var(--p2)" : "var(--card)",
                color: accountSize === size ? "#FFFFFF" : "var(--text)",
                border: `1px solid ${accountSize === size ? "transparent" : "var(--line)"}`,
              }}
            >
              ${(size / 1000).toFixed(0)}K
            </button>
          ))}
        </div>
      </div>

      <div
        className="grid gap-3 rounded-xl p-3.5 sm:grid-cols-4"
        style={{
          backgroundColor: "var(--card)",
          borderLeft: "4px solid var(--p1)",
          borderTop: "1px solid var(--line)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Phase 1 Target
          </p>
          <p className="font-editorial mt-1 mb-0 text-[16px] font-semibold" style={{ color: "var(--text)" }}>
            {phase1Pct}% (${phase1Dollars.toLocaleString()})
          </p>
          <p className="m-0 text-[11px]" style={{ color: "var(--muted)" }}>
            {phase2Pct > 0 ? `Phase 2: ${phase2Pct}%` : "Single phase only"}
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Daily Loss Limit
          </p>
          <p className="font-editorial mt-1 mb-0 text-[16px] font-semibold" style={{ color: "var(--status)" }}>
            {dailyLossPct}% (${((accountSize * dailyLossPct) / 100).toLocaleString()})
          </p>
          <p className="m-0 text-[11px]" style={{ color: "var(--muted)" }}>
            Hard daily breach
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Max Overall DD
          </p>
          <p className="font-editorial mt-1 mb-0 text-[16px] font-semibold" style={{ color: "var(--label)" }}>
            {overallDdPct}% (${((accountSize * overallDdPct) / 100).toLocaleString()})
          </p>
          <p className="m-0 text-[11px]" style={{ color: "var(--muted)" }}>
            {ddType}
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            30% Consistency Cap
          </p>
          <p className="font-editorial mt-1 mb-0 text-[16px] font-semibold" style={{ color: "#10B981" }}>
            ${consistencyMaxDay.toLocaleString()}
          </p>
          <p className="m-0 text-[11px]" style={{ color: "var(--muted)" }}>
            Max profit in 1 day
          </p>
        </div>
      </div>
    </div>
  );
}

function FundedAccountsLab() {
  const [balance, setBalance] = useState<number>(100_000);
  const [maxDdPct, setMaxDdPct] = useState<number>(10);
  const [riskPct, setRiskPct] = useState<number>(0.5);

  const trueRiskCapital = (balance * maxDdPct) / 100;
  const riskDollars = (balance * riskPct) / 100;
  const lossesToBreach = Math.floor(trueRiskCapital / riskDollars);

  const healthColor =
    lossesToBreach >= 20
      ? "#10B981"
      : lossesToBreach >= 10
        ? "#F59E0B"
        : "#EF4444";
  const healthLabel =
    lossesToBreach >= 20
      ? "Institutional Cushion (20+ trade runway)"
      : lossesToBreach >= 10
        ? "Moderate Buffer (Watch losing streaks)"
        : "High Breach Risk (Oversized for funded rules)";

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="m-0 mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: "var(--muted)" }}>
            Notional Account
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[25_000, 50_000, 100_000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBalance(v)}
                className="rounded-lg px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: balance === v ? "var(--p1)" : "var(--card)",
                  color: balance === v ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${balance === v ? "transparent" : "var(--line)"}`,
                }}
              >
                ${v / 1000}K
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="m-0 mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: "var(--muted)" }}>
            Max Overall DD
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[8, 10].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setMaxDdPct(v)}
                className="rounded-lg px-3 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: maxDdPct === v ? "var(--p1)" : "var(--card)",
                  color: maxDdPct === v ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${maxDdPct === v ? "transparent" : "var(--line)"}`,
                }}
              >
                {v}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="m-0 mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: "var(--muted)" }}>
            Risk Per Trade
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[0.25, 0.5, 1, 2].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setRiskPct(v)}
                className="rounded-lg px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: riskPct === v ? "var(--p2)" : "var(--card)",
                  color: riskPct === v ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${riskPct === v ? "transparent" : "var(--line)"}`,
                }}
              >
                {v}%
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="rounded-xl p-3.5"
        style={{
          backgroundColor: "var(--card)",
          borderLeft: `4px solid ${healthColor}`,
          borderTop: "1px solid var(--line)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
              True Risk Capital
            </p>
            <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "var(--text)" }}>
              ${trueRiskCapital.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
              Dollar Risk / Trade
            </p>
            <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "var(--label)" }}>
              ${riskDollars.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
              Losses to Hard Breach
            </p>
            <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: healthColor }}>
              {lossesToBreach} consecutive
            </p>
          </div>
        </div>
        <p className="mt-2.5 mb-0 flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: healthColor }}>
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{healthLabel}</span>
        </p>
      </div>
    </div>
  );
}

function MechanicsLab() {
  const [balance, setBalance] = useState<number>(10_000);
  const [riskPct, setRiskPct] = useState<number>(1);
  const [stopPips, setStopPips] = useState<number>(20);
  const [winRate, setWinRate] = useState<number>(45);
  const [rewardRatio, setRewardRatio] = useState<number>(2);

  const riskDollars = (balance * riskPct) / 100;
  const lotSize = riskDollars / (stopPips * 10);
  const expectancyR =
    (winRate / 100) * rewardRatio - ((100 - winRate) / 100) * 1;
  const projected50R = expectancyR * 50;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Account ($)
          </p>
          <div className="flex gap-1.5">
            {[5_000, 10_000, 50_000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBalance(v)}
                className="flex-1 rounded-lg py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: balance === v ? "var(--p1)" : "var(--card)",
                  color: balance === v ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${balance === v ? "transparent" : "var(--line)"}`,
                }}
              >
                ${v / 1000}K
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="m-0 mb-1.5 flex justify-between text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            <span>Stop-Loss</span>
            <span style={{ color: "var(--text)" }}>{stopPips} pips</span>
          </p>
          <input
            type="range"
            aria-label="Stop-loss in pips"
            min={10}
            max={50}
            step={5}
            value={stopPips}
            onChange={(e) => setStopPips(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#0EA5E9] cursor-pointer"
          />
        </div>

        <div>
          <p className="m-0 mb-1.5 flex justify-between text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            <span>Win Rate</span>
            <span style={{ color: "var(--text)" }}>{winRate}%</span>
          </p>
          <input
            type="range"
            aria-label="Win rate percentage"
            min={30}
            max={65}
            step={5}
            value={winRate}
            onChange={(e) => setWinRate(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#10B981] cursor-pointer"
          />
        </div>

        <div>
          <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Risk % &amp; R:R
          </p>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setRiskPct((prev) => (prev === 1 ? 0.5 : 1))}
              className="flex-1 rounded-lg py-1.5 text-[12px] font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--card)",
                color: "var(--label)",
                border: "1px solid var(--line)",
              }}
            >
              {riskPct}% R
            </button>
            {[1.5, 2, 3].map((rr) => (
              <button
                key={rr}
                type="button"
                onClick={() => setRewardRatio(rr)}
                className="flex-1 rounded-lg py-1.5 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: rewardRatio === rr ? "var(--p2)" : "var(--card)",
                  color: rewardRatio === rr ? "#FFFFFF" : "var(--text)",
                  border: `1px solid ${rewardRatio === rr ? "transparent" : "var(--line)"}`,
                }}
              >
                1:{rr}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="grid gap-3 rounded-xl p-3.5 sm:grid-cols-3"
        style={{
          backgroundColor: "var(--card)",
          borderLeft: `4px solid ${expectancyR >= 0 ? "#10B981" : "#EF4444"}`,
          borderTop: "1px solid var(--line)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            EUR/USD Lot Size (1R = ${riskDollars})
          </p>
          <p className="font-editorial mt-1 mb-0 text-[17px] font-semibold" style={{ color: "var(--label)" }}>
            {lotSize.toFixed(2)} lots
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Expectancy Per Trade
          </p>
          <p
            className="font-editorial mt-1 mb-0 text-[17px] font-semibold"
            style={{ color: expectancyR >= 0 ? "#10B981" : "#EF4444" }}
          >
            {expectancyR >= 0 ? "+" : ""}
            {expectancyR.toFixed(2)}R
          </p>
        </div>
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            50-Trade Sample Projection
          </p>
          <p
            className="font-editorial mt-1 mb-0 text-[17px] font-semibold"
            style={{ color: projected50R >= 0 ? "#10B981" : "#EF4444" }}
          >
            {projected50R >= 0 ? "+" : ""}
            {projected50R.toFixed(1)}R
          </p>
        </div>
      </div>
    </div>
  );
}

const DESK_CHECKLIST = [
  "Economic calendar synced to UTC / London–New York session clock",
  "Red-folder macro times (CPI, NFP, FOMC) marked on chart",
  "Higher-timeframe structure (Daily / 4H) marked cleanly without clutter",
  "Lot size calculated from exact stop-loss distance via risk calculator",
  "Trade journal entry & before-chart screenshot ready for post-session audit",
] as const;

function ToolsLab() {
  const [checked, setChecked] = useState<number[]>([0, 3]);

  const toggle = (idx: number) => {
    setChecked((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const score = Math.round((checked.length / DESK_CHECKLIST.length) * 100);
  const gradeColor =
    score === 100 ? "#10B981" : score >= 60 ? "#F59E0B" : "var(--muted)";

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {DESK_CHECKLIST.map((item, idx) => {
          const isChecked = checked.includes(idx);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(idx)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer"
              style={{
                backgroundColor: isChecked
                  ? "rgba(16, 185, 129, 0.10)"
                  : "var(--card)",
                border: `1px solid ${
                  isChecked ? "rgba(16, 185, 129, 0.38)" : "var(--line)"
                }`,
                color: "var(--text)",
              }}
            >
              {isChecked ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: "#10B981" }}
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--muted)" }}
                  aria-hidden="true"
                />
              )}
              <span className={isChecked ? "font-medium" : ""}>{item}</span>
            </button>
          );
        })}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
        style={{
          backgroundColor: "var(--card)",
          borderLeft: `4px solid ${gradeColor}`,
          borderTop: "1px solid var(--line)",
          borderRight: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div>
          <p className="m-0 text-[11px] font-semibold uppercase" style={{ color: "var(--muted)" }}>
            Process Compliance Score
          </p>
          <p className="font-editorial mt-0.5 mb-0 text-[16px] font-semibold" style={{ color: gradeColor }}>
            {score}% ·{" "}
            {score === 100
              ? "A+ Desk Ready"
              : score >= 60
                ? "Almost Ready — Complete Remaining Checks"
                : "Incomplete Routine"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChecked([])}
          className="btn-secondary h-8 px-3 text-[12px]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}

export function InteractiveTradingLab({
  categoryId,
}: InteractiveTradingLabProps) {
  const [isOpen, setIsOpen] = useState(true);
  const meta = LAB_TITLES[categoryId];

  return (
    <div
      className="overflow-hidden rounded-2xl"
      style={{
        backgroundColor: "var(--input)",
        border: "1px solid var(--line)",
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
        style={{ borderBottom: isOpen ? "1px solid var(--line)" : "none" }}
      >
        <div className="min-w-0">
          <p
            className="m-0 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase"
            style={{ color: "#10B981" }}
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {meta.badge}
          </p>
          <h4
            className="font-editorial mt-1 mb-0 text-[15.5px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            {meta.title}
          </h4>
          <p className="mt-0.5 mb-0 text-[12.5px]" style={{ color: "var(--muted)" }}>
            {meta.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "#10B981",
            color: "#FFFFFF",
            border: "none",
          }}
        >
          {categoryId === "trading-tools" ? (
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isOpen ? "Hide Sandbox" : "Try It Yourself »"}</span>
        </button>
      </div>

      {isOpen ? (
        <div className="p-4 sm:p-5">
          {categoryId === "basics-of-trading" ? <BasicsLab /> : null}
          {categoryId === "prop-firms" ? <PropFirmsLab /> : null}
          {categoryId === "funded-accounts" ? <FundedAccountsLab /> : null}
          {categoryId === "trading-mechanics" ? <MechanicsLab /> : null}
          {categoryId === "trading-tools" ? <ToolsLab /> : null}
          {categoryId === "advanced-research-papers" ? <MechanicsLab /> : null}
          {categoryId === "advanced-backtest-history" ? <FundedAccountsLab /> : null}
          {categoryId === "advanced-institutional-execution" ? <PropFirmsLab /> : null}
        </div>
      ) : null}
    </div>
  );
}
