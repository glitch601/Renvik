"use client";

import { Activity, ArrowUpRight, CandlestickChart, ShieldCheck } from "lucide-react";

export interface TickerItem {
  symbol: string;
  tag: string;
  tone?: "accent" | "emerald" | "amber";
}

const DEFAULT_SYMBOLS: readonly TickerItem[] = [
  { symbol: "EUR/USD", tag: "LONDON-NY OVERLAP", tone: "accent" },
  { symbol: "XAU/USD", tag: "GOLD STRUCTURE", tone: "amber" },
  { symbol: "GBP/USD", tag: "LIQUIDITY SWEEPS", tone: "emerald" },
  { symbol: "NAS100", tag: "INDEX VOLATILITY", tone: "accent" },
  { symbol: "US30", tag: "NY OPEN EXECUTION", tone: "amber" },
  { symbol: "USD/JPY", tag: "MACRO YIELD FLOW", tone: "emerald" },
  { symbol: "GBP/JPY", tag: "BREAK & RETEST", tone: "accent" },
  { symbol: "USD/CHF", tag: "SAFE-HAVEN FLOW", tone: "amber" },
  { symbol: "BTC/USD", tag: "24/7 ORDER FLOW", tone: "emerald" },
];

const DEFAULT_KEYWORDS: readonly string[] = [
  "RISK-TO-REWARD 1:3",
  "DAILY DRAWDOWN DISCIPLINE",
  "MARKET STRUCTURE (BOS / CHoCH)",
  "FAIR VALUE GAPS & ORDER BLOCKS",
  "POSITION SIZING CALCULATOR",
  "PROP FIRM EVALUATION READINESS",
  "TRADE JOURNAL AUDITS",
  "ZERO SIGNALS — PURE SKILL",
  "AI-ASSISTED JOURNAL TELEMETRY",
  "GLOBAL HYBRID EXECUTION LABS",
  "PROP-FIRM COHORT SPONSORSHIPS",
];

function getToneColor(tone?: TickerItem["tone"], prominent = false): string {
  if (tone === "emerald") return prominent ? "#059669" : "#34D399";
  if (tone === "amber") return "var(--status)";
  return "var(--label)";
}

export function TradingSymbolTicker({
  symbols = DEFAULT_SYMBOLS,
  keywords = DEFAULT_KEYWORDS,
  showSecondRow = true,
  showTopBorder = false,
  variant = "default",
}: {
  symbols?: readonly TickerItem[];
  keywords?: readonly string[];
  showSecondRow?: boolean;
  showTopBorder?: boolean;
  variant?: "default" | "prominent";
}) {
  const isProminent = variant === "prominent";
  const repeatedSymbols = [...symbols, ...symbols];
  const repeatedKeywords = [...keywords, ...keywords];

  return (
    <div
      className="ticker-shell w-full overflow-hidden"
      style={{
        borderTop: showTopBorder ? "1px solid var(--line)" : undefined,
        borderBottom: isProminent
          ? "1px solid var(--label)"
          : "1px solid var(--line)",
        backgroundColor: isProminent ? "var(--hdr)" : "var(--card)",
        backdropFilter: isProminent ? "blur(12px)" : undefined,
        WebkitBackdropFilter: isProminent ? "blur(12px)" : undefined,
      }}
      aria-label="Trading instruments, official partnerships, and mentorship stats marquee"
    >
      {/* Row 1: Trading Symbols / Official Partner & Reach Highlights */}
      <div className={isProminent ? "py-3" : "py-2.5"}>
        <div className="ticker-track flex items-center gap-3 px-2">
          {repeatedSymbols.map((item, idx) => (
            <div
              key={`${item.symbol}-${idx}`}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full ${
                isProminent ? "px-4 py-1.5 text-[13px]" : "px-3.5 py-1 text-[12px]"
              }`}
              style={{
                backgroundColor: isProminent
                  ? "var(--card)"
                  : "var(--input)",
                border: isProminent
                  ? `1px solid ${
                      item.tone === "amber"
                        ? "var(--status)"
                        : item.tone === "emerald"
                          ? "rgba(5, 150, 105, 0.45)"
                          : "var(--label)"
                    }`
                  : "1px solid var(--line)",
                boxShadow: isProminent
                  ? "0 2px 10px -4px rgba(11, 22, 48, 0.14)"
                  : undefined,
              }}
            >
              <CandlestickChart
                className={
                  isProminent
                    ? "h-4 w-4 shrink-0"
                    : "h-3.5 w-3.5 shrink-0"
                }
                style={{ color: getToneColor(item.tone, isProminent) }}
                aria-hidden="true"
              />
              <span
                className={`font-editorial tracking-[0.03em] ${
                  isProminent ? "font-semibold" : "font-semibold"
                }`}
                style={{ color: "var(--text)" }}
              >
                {item.symbol}
              </span>
              <span
                className={`tracking-[0.07em] uppercase ${
                  isProminent
                    ? "text-[11.5px] font-bold"
                    : "text-[10.5px] font-semibold"
                }`}
                style={{ color: isProminent ? "var(--text)" : "var(--muted)" }}
              >
                {item.tag}
              </span>
              <ArrowUpRight
                className={
                  isProminent
                    ? "h-3.5 w-3.5 shrink-0"
                    : "h-3 w-3 shrink-0"
                }
                style={{ color: getToneColor(item.tone, isProminent) }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Educational, Partnership & Mentee Impact Keywords */}
      {showSecondRow ? (
        <div
          className={isProminent ? "py-2.5" : "py-2"}
          style={{
            borderTop: "1px solid var(--line)",
            backgroundColor: isProminent
              ? "rgba(14, 165, 233, 0.08)"
              : undefined,
          }}
        >
          <div
            className={`ticker-track-reverse flex items-center px-3 ${
              isProminent ? "gap-7" : "gap-5"
            }`}
          >
            {repeatedKeywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className={`inline-flex shrink-0 items-center gap-2 uppercase ${
                  isProminent
                    ? "text-[12.5px] font-extrabold tracking-[0.09em]"
                    : "text-[11px] font-semibold tracking-[0.18em]"
                }`}
                style={{ color: isProminent ? "var(--text)" : "var(--muted)" }}
              >
                {idx % 2 === 0 ? (
                  <Activity
                    className={
                      isProminent ? "h-4 w-4 shrink-0" : "h-3 w-3 shrink-0"
                    }
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldCheck
                    className={
                      isProminent ? "h-4 w-4 shrink-0" : "h-3 w-3 shrink-0"
                    }
                    style={{ color: "var(--status)" }}
                    aria-hidden="true"
                  />
                )}
                <span>{kw}</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
