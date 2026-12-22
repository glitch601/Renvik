"use client";

import type { CSSProperties } from "react";
import { BadgeCheck, TrendingUp } from "lucide-react";

interface ForexSymbolItem {
  pair: string;
  name: string;
  session: string;
  glyph: string;
  accent: string;
}

interface TradingFirmItem {
  name: string;
  monogram: string;
  category: "Prop Firm" | "Global Broker" | "Futures Prop";
  status: "Approved" | "Recognized";
  recognitionNote: string;
  accent: string;
}

const FOREX_SYMBOLS: readonly ForexSymbolItem[] = [
  {
    pair: "EUR/USD",
    name: "Euro / US Dollar",
    session: "London · NY",
    glyph: "€/$",
    accent: "#0EA5E9",
  },
  {
    pair: "GBP/USD",
    name: "British Pound / USD",
    session: "Cable · Liquid",
    glyph: "£/$",
    accent: "#10B981",
  },
  {
    pair: "USD/JPY",
    name: "US Dollar / Yen",
    session: "Tokyo · NY",
    glyph: "$/¥",
    accent: "#6366F1",
  },
  {
    pair: "XAU/USD",
    name: "Spot Gold / USD",
    session: "Safe Haven",
    glyph: "Au",
    accent: "#F59E0B",
  },
  {
    pair: "AUD/USD",
    name: "Aussie / US Dollar",
    session: "Sydney · NY",
    glyph: "A$",
    accent: "#06B6D4",
  },
  {
    pair: "USD/CHF",
    name: "US Dollar / Franc",
    session: "Swissy · Core",
    glyph: "Fr",
    accent: "#3B82F6",
  },
  {
    pair: "GBP/JPY",
    name: "Pound / Japanese Yen",
    session: "High Volatility",
    glyph: "£/¥",
    accent: "#EC4899",
  },
  {
    pair: "EUR/GBP",
    name: "Euro / Sterling",
    session: "EU Cross",
    glyph: "€/£",
    accent: "#8B5CF6",
  },
  {
    pair: "USD/CAD",
    name: "US Dollar / Loonie",
    session: "Commodity FX",
    glyph: "C$",
    accent: "#14B8A6",
  },
  {
    pair: "NZD/USD",
    name: "Kiwi / US Dollar",
    session: "Asia · NY",
    glyph: "NZ",
    accent: "#22C55E",
  },
  {
    pair: "EUR/JPY",
    name: "Euro / Japanese Yen",
    session: "Cross Flow",
    glyph: "€/¥",
    accent: "#0284C7",
  },
  {
    pair: "USD/CHF",
    name: "US Dollar / Swiss Franc",
    session: "Safe-Haven FX",
    glyph: "Fr",
    accent: "#F97316",
  },
  {
    pair: "NAS100",
    name: "Nasdaq 100 Index",
    session: "NY Tech Open",
    glyph: "NQ",
    accent: "#2563EB",
  },
  {
    pair: "US30",
    name: "Dow Jones 30",
    session: "US Cash Open",
    glyph: "DJ",
    accent: "#0D9488",
  },
];

const RECOGNIZED_TRADING_FIRMS: readonly TradingFirmItem[] = [
  {
    name: "FTMO",
    monogram: "FT",
    category: "Prop Firm",
    status: "Approved",
    recognitionNote: "Risk & Drawdown Aligned",
    accent: "#0EA5E9",
  },
  {
    name: "Funding Pips",
    monogram: "FP",
    category: "Prop Firm",
    status: "Recognized",
    recognitionNote: "Evaluation Readiness",
    accent: "#6366F1",
  },
  {
    name: "The5ers",
    monogram: "5R",
    category: "Prop Firm",
    status: "Approved",
    recognitionNote: "Scaling Plan Syllabus",
    accent: "#F59E0B",
  },
  {
    name: "FundedNext",
    monogram: "FN",
    category: "Prop Firm",
    status: "Recognized",
    recognitionNote: "Consistent Desk Rules",
    accent: "#8B5CF6",
  },
  {
    name: "Apex Trader Funding",
    monogram: "AX",
    category: "Futures Prop",
    status: "Approved",
    recognitionNote: "Execution Discipline",
    accent: "#10B981",
  },
  {
    name: "Topstep",
    monogram: "TS",
    category: "Futures Prop",
    status: "Recognized",
    recognitionNote: "Combine Prep Standards",
    accent: "#2563EB",
  },
  {
    name: "E8 Markets",
    monogram: "E8",
    category: "Prop Firm",
    status: "Approved",
    recognitionNote: "Dynamic Drawdown Lab",
    accent: "#06B6D4",
  },
  {
    name: "Alpha Capital Group",
    monogram: "AC",
    category: "Prop Firm",
    status: "Recognized",
    recognitionNote: "Institutional Risk Prep",
    accent: "#3B82F6",
  },
  {
    name: "IC Markets",
    monogram: "IC",
    category: "Global Broker",
    status: "Approved",
    recognitionNote: "Raw Spread Mechanics",
    accent: "#16A34A",
  },
  {
    name: "Pepperstone",
    monogram: "PP",
    category: "Global Broker",
    status: "Recognized",
    recognitionNote: "FX Execution Literacy",
    accent: "#EA580C",
  },
  {
    name: "Exness",
    monogram: "EX",
    category: "Global Broker",
    status: "Approved",
    recognitionNote: "Multi-Asset Liquidity",
    accent: "#EAB308",
  },
  {
    name: "XM Global",
    monogram: "XM",
    category: "Global Broker",
    status: "Recognized",
    recognitionNote: "Structured FX Basics",
    accent: "#EF4444",
  },
  {
    name: "OANDA",
    monogram: "OA",
    category: "Global Broker",
    status: "Approved",
    recognitionNote: "Global FX Standards",
    accent: "#0284C7",
  },
  {
    name: "FXTM",
    monogram: "FX",
    category: "Global Broker",
    status: "Recognized",
    recognitionNote: "Global Execution Standards",
    accent: "#14B8A6",
  },
];

export function ForexRecognitionBand() {
  return (
    <section
      aria-label="Global Forex symbols and recognized trading firms"
      className="relative mt-10 space-y-3 overflow-hidden"
    >
      {/* LANE 1: FOREX & CFD SYMBOLS — Reverse-Direction Wave-Float Ribbon (Left → Right) */}
      <div className="ticker-shell marquee-edge-mask overflow-hidden py-1.5">
        <div className="forex-wave-track flex items-center">
          {[0, 1].map((halfIdx) => (
            <div
              key={halfIdx}
              aria-hidden={halfIdx === 1}
              className="flex shrink-0 items-center gap-3 pr-3"
            >
              {FOREX_SYMBOLS.map((fx, itemIdx) => (
                <div
                  key={`${halfIdx}-${fx.pair}`}
                  className="forex-wave-pill flex shrink-0 items-center gap-2.5 rounded-full px-3.5 py-2 backdrop-blur-sm transition-colors duration-200 hover:border-[var(--label)]"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--card) 42%, transparent)",
                    border:
                      "1px solid color-mix(in srgb, var(--line) 72%, transparent)",
                    animationDelay: `${(itemIdx % 6) * -0.55}s`,
                  }}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-extrabold tracking-[-0.02em]"
                    style={{
                      backgroundColor: `${fx.accent}1A`,
                      color: fx.accent,
                      border: `1px solid ${fx.accent}3D`,
                    }}
                  >
                    {fx.glyph}
                  </span>

                  <div className="leading-tight">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="font-editorial text-[13px] font-semibold tracking-[0.02em]"
                        style={{ color: "var(--text)" }}
                      >
                        {fx.pair}
                      </span>
                      <TrendingUp
                        className="h-3 w-3 shrink-0"
                        style={{ color: fx.accent }}
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      className="block text-[10.5px] font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      {fx.session}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* LANE 2: APPROVED & RECOGNIZED TRADING FIRMS — Sheen-Sweep Institutional Ribbon (Right → Left) */}
      <div className="ticker-shell marquee-edge-mask overflow-hidden py-1.5">
        <div className="firm-recognition-track flex items-center">
          {[0, 1].map((halfIdx) => (
            <div
              key={halfIdx}
              aria-hidden={halfIdx === 1}
              className="flex shrink-0 items-center gap-3.5 pr-3.5"
            >
              {RECOGNIZED_TRADING_FIRMS.map((firm, idx) => {
                const isApproved = firm.status === "Approved";
                return (
                  <div
                    key={`${halfIdx}-${firm.name}`}
                    className="firm-card-sheen flex min-w-[230px] shrink-0 items-center gap-3 rounded-2xl px-3.5 py-2.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--label)]"
                    style={
                      {
                        backgroundColor:
                          "color-mix(in srgb, var(--card) 45%, transparent)",
                        border:
                          "1px solid color-mix(in srgb, var(--line) 72%, transparent)",
                        "--sheen-delay": `${(idx % 7) * 0.85}s`,
                      } as CSSProperties
                    }
                  >
                    {/* Firm Monogram Seal */}
                    <span
                      className="font-editorial flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-semibold tracking-[0.02em]"
                      style={{
                        background: `linear-gradient(135deg, ${firm.accent}24, ${firm.accent}0E)`,
                        border: `1px solid ${firm.accent}45`,
                        color: firm.accent,
                      }}
                    >
                      {firm.monogram}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-editorial truncate text-[13.5px] font-semibold"
                          style={{ color: "var(--text)" }}
                        >
                          {firm.name}
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.04em] uppercase"
                          style={{
                            backgroundColor: isApproved
                              ? "rgba(16, 185, 129, 0.12)"
                              : "rgba(14, 165, 233, 0.12)",
                            color: isApproved ? "#10B981" : "var(--label)",
                          }}
                        >
                          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                          {firm.status}
                        </span>
                      </div>

                      <p
                        className="mt-0.5 mb-0 truncate text-[11px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {firm.category} · {firm.recognitionNote}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
