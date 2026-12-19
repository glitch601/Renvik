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
  { symbol: "USD/KES", tag: "EAST AFRICA FX", tone: "amber" },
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
  "PSYCHOLOGY & PATIENCE",
  "LIVE NAIROBI CHART LABS",
];

function getToneColor(tone?: TickerItem["tone"]): string {
  if (tone === "emerald") return "#34D399";
  if (tone === "amber") return "var(--status)";
  return "var(--label)";
}

export function TradingSymbolTicker({
  symbols = DEFAULT_SYMBOLS,
  keywords = DEFAULT_KEYWORDS,
  showSecondRow = true,
  showTopBorder = false,
}: {
  symbols?: readonly TickerItem[];
  keywords?: readonly string[];
  showSecondRow?: boolean;
  showTopBorder?: boolean;
}) {
  const repeatedSymbols = [...symbols, ...symbols];
  const repeatedKeywords = [...keywords, ...keywords];

  return (
    <div
      className="ticker-shell w-full overflow-hidden"
      style={{
        borderTop: showTopBorder ? "1px solid var(--line)" : undefined,
        borderBottom: "1px solid var(--line)",
        backgroundColor: "var(--card)",
      }}
      aria-label="Trading instruments and educational keywords marquee"
    >
      {/* Row 1: Trading Symbols */}
      <div className="py-2.5">
        <div className="ticker-track flex items-center gap-3 px-2">
          {repeatedSymbols.map((item, idx) => (
            <div
              key={`${item.symbol}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1 text-[12px]"
              style={{
                backgroundColor: "var(--input)",
                border: "1px solid var(--line)",
              }}
            >
              <CandlestickChart
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: getToneColor(item.tone) }}
                aria-hidden="true"
              />
              <span
                className="font-heading font-bold tracking-[0.03em]"
                style={{ color: "var(--text)" }}
              >
                {item.symbol}
              </span>
              <span
                className="text-[10.5px] font-semibold tracking-[0.09em] uppercase"
                style={{ color: "var(--muted)" }}
              >
                {item.tag}
              </span>
              <ArrowUpRight
                className="h-3 w-3 shrink-0"
                style={{ color: getToneColor(item.tone) }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Educational & Prop-Firm Keywords */}
      {showSecondRow ? (
        <div
          className="py-2"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <div className="ticker-track-reverse flex items-center gap-5 px-3">
            {repeatedKeywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: "var(--muted)" }}
              >
                {idx % 2 === 0 ? (
                  <Activity
                    className="h-3 w-3 shrink-0"
                    style={{ color: "var(--label)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldCheck
                    className="h-3 w-3 shrink-0"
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
