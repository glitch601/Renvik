"use client";

import { useEffect, useRef } from "react";

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface ThemePalette {
  pastBullBody: string;
  pastBullBorder: string;
  pastBullWick: string;
  pastBullVolume: string;
  pastBearBody: string;
  pastBearBorder: string;
  pastBearWick: string;
  pastBearVolume: string;
  liveBullBody: string;
  liveBullBorder: string;
  liveBullWick: string;
  liveBullGlow: string;
  liveBullVolume: string;
  liveBearBody: string;
  liveBearBorder: string;
  liveBearWick: string;
  liveBearGlow: string;
  liveBearVolume: string;
  gridLine: string;
  gridLineStrong: string;
  emaFast: string;
  emaSlow: string;
  areaTop: string;
  areaBottom: string;
  priceLineBull: string;
  priceLineBear: string;
  priceBadgeBg: string;
  priceBadgeBorder: string;
  priceBadgeText: string;
  axisText: string;
}

const DARK_PALETTE: ThemePalette = {
  // Dull historical candles (no glow)
  pastBullBody: "rgba(45, 118, 98, 0.28)",
  pastBullBorder: "rgba(72, 148, 126, 0.44)",
  pastBullWick: "rgba(72, 148, 126, 0.36)",
  pastBullVolume: "rgba(55, 120, 102, 0.14)",
  pastBearBody: "rgba(148, 68, 86, 0.26)",
  pastBearBorder: "rgba(176, 92, 110, 0.42)",
  pastBearWick: "rgba(176, 92, 110, 0.34)",
  pastBearVolume: "rgba(148, 68, 86, 0.13)",
  // Glowing active moving candle
  liveBullBody: "rgba(16, 214, 148, 0.78)",
  liveBullBorder: "rgba(110, 245, 198, 0.96)",
  liveBullWick: "rgba(80, 232, 180, 0.90)",
  liveBullGlow: "rgba(16, 214, 148, 0.88)",
  liveBullVolume: "rgba(16, 214, 148, 0.34)",
  liveBearBody: "rgba(251, 78, 112, 0.76)",
  liveBearBorder: "rgba(255, 148, 168, 0.96)",
  liveBearWick: "rgba(255, 122, 148, 0.90)",
  liveBearGlow: "rgba(251, 63, 102, 0.88)",
  liveBearVolume: "rgba(251, 78, 112, 0.32)",
  // Chart chrome
  gridLine: "rgba(148, 179, 232, 0.08)",
  gridLineStrong: "rgba(148, 179, 232, 0.14)",
  emaFast: "rgba(56, 189, 248, 0.40)",
  emaSlow: "rgba(59, 130, 246, 0.22)",
  areaTop: "rgba(14, 165, 233, 0.10)",
  areaBottom: "rgba(14, 165, 233, 0.0)",
  priceLineBull: "rgba(52, 211, 153, 0.56)",
  priceLineBear: "rgba(251, 113, 133, 0.56)",
  priceBadgeBg: "rgba(10, 20, 40, 0.84)",
  priceBadgeBorder: "rgba(120, 150, 210, 0.36)",
  priceBadgeText: "rgba(241, 245, 255, 0.88)",
  axisText: "rgba(159, 176, 207, 0.36)",
};

const LIGHT_PALETTE: ThemePalette = {
  // Darker, dull historical candles for clear visibility in light mode (no glow)
  pastBullBody: "rgba(18, 68, 58, 0.44)",
  pastBullBorder: "rgba(12, 52, 44, 0.68)",
  pastBullWick: "rgba(18, 62, 54, 0.58)",
  pastBullVolume: "rgba(18, 68, 58, 0.22)",
  pastBearBody: "rgba(98, 32, 48, 0.42)",
  pastBearBorder: "rgba(76, 22, 36, 0.66)",
  pastBearWick: "rgba(88, 28, 42, 0.56)",
  pastBearVolume: "rgba(98, 32, 48, 0.20)",
  // Rich darker glowing active moving candle
  liveBullBody: "rgba(4, 136, 94, 0.90)",
  liveBullBorder: "rgba(2, 92, 64, 0.98)",
  liveBullWick: "rgba(4, 120, 84, 0.95)",
  liveBullGlow: "rgba(16, 185, 129, 0.90)",
  liveBullVolume: "rgba(4, 136, 94, 0.46)",
  liveBearBody: "rgba(196, 22, 64, 0.88)",
  liveBearBorder: "rgba(142, 14, 46, 0.98)",
  liveBearWick: "rgba(182, 20, 58, 0.95)",
  liveBearGlow: "rgba(244, 63, 94, 0.88)",
  liveBearVolume: "rgba(196, 22, 64, 0.44)",
  // Darker chart chrome for crisp light-mode visibility
  gridLine: "rgba(15, 28, 56, 0.14)",
  gridLineStrong: "rgba(15, 28, 56, 0.24)",
  emaFast: "rgba(12, 74, 138, 0.64)",
  emaSlow: "rgba(30, 41, 74, 0.44)",
  areaTop: "rgba(15, 32, 68, 0.14)",
  areaBottom: "rgba(15, 32, 68, 0.0)",
  priceLineBull: "rgba(4, 120, 87, 0.72)",
  priceLineBear: "rgba(190, 18, 60, 0.72)",
  priceBadgeBg: "rgba(11, 22, 48, 0.90)",
  priceBadgeBorder: "rgba(15, 35, 72, 0.45)",
  priceBadgeText: "rgba(248, 250, 252, 0.96)",
  axisText: "rgba(15, 28, 56, 0.58)",
};

function readIsLightTheme(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.getAttribute("data-theme") === "light";
}

/**
 * Deterministic-feeling yet organic market candle generator that alternates
 * between bullish expansions and bearish pullbacks so both green and red
 * candles are continuously showcased across the chart.
 */
class MarketStream {
  candles: Candle[] = [];
  private step = 0;
  private regimeBias = 1;
  private regimeRemaining = 6;
  private lastPrice = 2418.4;

  // Live forming candle animation state
  activeTargetClose = 2418.4;
  activeElapsedMs = 0;
  readonly candleDurationMs = 2400;
  slideProgress = 1;
  liveMotion = 0;

  constructor(initialCount: number) {
    this.seed(initialCount);
  }

  private nextBias(): number {
    this.regimeRemaining -= 1;
    if (this.regimeRemaining <= 0) {
      // Alternate primary trend bias with organic durations so bull & bear runs stay balanced
      this.regimeBias = this.regimeBias > 0 ? -1 : 1;
      this.regimeRemaining = 3 + Math.floor(Math.random() * 5);
    }
    // Keep price gently mean-reverting inside an attractive visual band
    const meanPull = (2420 - this.lastPrice) * 0.015;
    return this.regimeBias * (0.45 + Math.random() * 0.55) + meanPull;
  }

  private createNextCandle(open: number): Candle {
    this.step += 1;
    const bias = this.nextBias();
    // Occasional counter-trend candle inside a trend for realistic price action
    const counterFlip = Math.random() < 0.34 ? -1 : 1;
    const bodyDelta =
      (bias * counterFlip * (1.2 + Math.random() * 2.4) +
        (Math.random() - 0.5) * 2.6) *
      1.05;

    const close = Number((open + bodyDelta).toFixed(2));
    const upperWick = 0.45 + Math.random() * 2.35;
    const lowerWick = 0.45 + Math.random() * 2.35;
    const high = Number((Math.max(open, close) + upperWick).toFixed(2));
    const low = Number((Math.min(open, close) - lowerWick).toFixed(2));
    const volume =
      0.24 +
      Math.min(0.76, Math.abs(bodyDelta) * 0.14 + Math.random() * 0.38);

    this.lastPrice = close;
    return { open, high, low, close, volume };
  }

  seed(count: number) {
    this.candles = [];
    this.lastPrice = 2416.0;
    for (let i = 0; i < count; i += 1) {
      const candle = this.createNextCandle(this.lastPrice);
      this.candles.push(candle);
    }
    this.activeTargetClose = this.candles[this.candles.length - 1]?.close ?? 2418.4;
    this.activeElapsedMs = 0;
    this.slideProgress = 1;
  }

  ensureCapacity(neededCount: number) {
    while (this.candles.length < neededCount) {
      const first = this.candles[0];
      const base = first ? first.open : 2416.0;
      const synthetic = this.createNextCandle(base);
      this.candles.unshift(synthetic);
    }
    if (this.candles.length > neededCount + 12) {
      this.candles.splice(0, this.candles.length - (neededCount + 6));
    }
  }

  tick(dtMs: number) {
    const active = this.candles[this.candles.length - 1];
    if (!active) return;

    this.activeElapsedMs += dtMs;

    // Smoothly finish the left-shift glide after spawning a new candle
    if (this.slideProgress < 1) {
      this.slideProgress = Math.min(1, this.slideProgress + dtMs / 520);
    }

    // Periodically nudge the live forming candle target to simulate real ticks
    const tickPhase = this.activeElapsedMs / this.candleDurationMs;
    const wave =
      Math.sin(this.activeElapsedMs * 0.0052 + this.step) * 0.42 +
      Math.cos(this.activeElapsedMs * 0.0115 + this.step * 1.7) * 0.22;

    const prevClose = active.close;
    const lerped =
      prevClose +
      (this.activeTargetClose + wave - prevClose) * Math.min(1, dtMs * 0.0045);

    const frameDelta = Math.abs(lerped - prevClose) / Math.max(1, dtMs);
    const targetMotion = Math.min(1, frameDelta * 22);
    this.liveMotion += (targetMotion - this.liveMotion) * Math.min(1, dtMs * 0.012);

    active.close = lerped;
    if (lerped > active.high) active.high = lerped;
    if (lerped < active.low) active.low = lerped;
    active.volume = Math.min(
      1,
      Math.max(0.22, active.volume + (Math.abs(wave) * 0.008 * dtMs) / 16),
    );

    // Gently shift target once mid-candle so candles can flip bull <-> bear live
    if (Math.random() < dtMs * 0.0011 && tickPhase < 0.85) {
      const nudge = (Math.random() - 0.48) * 3.1 + this.regimeBias * 0.4;
      this.activeTargetClose = active.open + (this.activeTargetClose - active.open) * 0.65 + nudge;
    }

    // Close current candle and smoothly advance the chart
    if (this.activeElapsedMs >= this.candleDurationMs) {
      this.lastPrice = active.close;
      const open = active.close;
      const next = this.createNextCandle(open);
      const targetClose = next.close;
      // Start the newly spawned candle right near its open so it grows alive
      const initialLive: Candle = {
        open,
        close: open + (targetClose - open) * 0.12,
        high: Math.max(open, open + (targetClose - open) * 0.12) + 0.18,
        low: Math.min(open, open + (targetClose - open) * 0.12) - 0.18,
        volume: 0.22,
      };
      this.candles.push(initialLive);
      if (this.candles.length > 96) {
        this.candles.shift();
      }
      this.activeTargetClose = targetClose;
      this.activeElapsedMs = 0;
      this.slideProgress = 0;
    }
  }
}

function computeEMA(values: number[], period: number): number[] {
  const first = values[0];
  if (first === undefined) return [];
  const k = 2 / (period + 1);
  const result: number[] = [first];
  let prev = first;
  for (let i = 1; i < values.length; i += 1) {
    const val = values[i] ?? prev;
    prev = val * k + prev * (1 - k);
    result.push(prev);
  }
  return result;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Full-viewport living "Scholar Trading Camp" background.
 *
 * Layers (back to front):
 *  1. Theme-aware Scholar Trading Camp photography with gentle ambient drift
 *     (evening trading desk & camp hall for dark mode, sunlit camp hall for light mode)
 *  2. Semi-opaque linear gradient veil ensuring crisp text contrast in both modes
 *  3. Soft drifting atmospheric institutional glow orbs
 *  4. Real-time animated bullish & bearish candlestick chart canvas with wicks,
 *     EMA trend ribbons, volume bars, and a live ticking active price line
 */
export function AliveTradingBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let isLight = readIsLightTheme();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getPitch = (w: number) => (w < 640 ? 22 : w < 1280 ? 28 : 32);
    const initialSlots = Math.ceil(width / getPitch(width)) + 6;
    const stream = new MarketStream(Math.max(42, initialSlots));

    // Smoothed viewport price range so vertical scaling glides gently
    let smoothMin = 2400;
    let smoothMax = 2440;
    let rangeInitialized = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const slots = Math.ceil(width / getPitch(width)) + 6;
      stream.ensureCapacity(Math.max(36, slots));
    };

    resize();

    const drawFrame = (nowMs: number, dtMs: number) => {
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
      ctx.clearRect(0, 0, width, height);

      const pitch = getPitch(width);
      const rightMargin = width < 640 ? 34 : 76;
      const visibleCount = Math.ceil((width - rightMargin) / pitch) + 3;
      stream.ensureCapacity(visibleCount + 4);

      const sliceStart = Math.max(0, stream.candles.length - visibleCount);
      const visibleCandles = stream.candles.slice(sliceStart);
      if (visibleCandles.length < 2) return;

      // Compute target vertical bounds from visible candles
      let rawMin = Infinity;
      let rawMax = -Infinity;
      for (const c of visibleCandles) {
        if (c.low < rawMin) rawMin = c.low;
        if (c.high > rawMax) rawMax = c.high;
      }
      const rawSpan = Math.max(6, rawMax - rawMin);
      const targetMin = rawMin - rawSpan * 0.22;
      const targetMax = rawMax + rawSpan * 0.2;

      if (!rangeInitialized) {
        smoothMin = targetMin;
        smoothMax = targetMax;
        rangeInitialized = true;
      } else {
        const alpha = Math.min(1, dtMs * 0.0032);
        smoothMin += (targetMin - smoothMin) * alpha;
        smoothMax += (targetMax - smoothMax) * alpha;
      }

      const chartTop = height * 0.13;
      const chartBottom = height * 0.84;
      const chartHeight = Math.max(120, chartBottom - chartTop);
      const priceSpan = Math.max(4, smoothMax - smoothMin);

      const priceToY = (p: number) =>
        chartBottom - ((p - smoothMin) / priceSpan) * chartHeight;

      const slideOffsetPx = (1 - easeOutCubic(stream.slideProgress)) * pitch;
      const rightAnchorX = width - rightMargin;
      const indexToX = (idxFromStart: number) => {
        const stepsFromEnd = visibleCandles.length - 1 - idxFromStart;
        return rightAnchorX - stepsFromEnd * pitch + slideOffsetPx;
      };

      // 1. Subtle institutional horizontal & vertical chart grid
      const hRows = width < 640 ? 5 : 6;
      ctx.lineWidth = 1;
      for (let i = 0; i <= hRows; i += 1) {
        const y = Math.round(chartTop + (chartHeight / hRows) * i) + 0.5;
        ctx.strokeStyle = i % 2 === 0 ? palette.gridLineStrong : palette.gridLine;
        ctx.setLineDash(i % 2 === 0 ? [] : [4, 6]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Subtle institutional price ticks on far right edge
        if (width >= 768) {
          const priceVal = smoothMax - (priceSpan / hRows) * i;
          ctx.fillStyle = palette.axisText;
          ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textAlign = "right";
          ctx.fillText(priceVal.toFixed(1), width - 14, y - 4);
        }
      }
      ctx.setLineDash([]);

      // Subtle vertical session markers moving with the candles
      const vStep = 6;
      ctx.strokeStyle = palette.gridLine;
      ctx.lineWidth = 1;
      for (let i = 0; i < visibleCandles.length; i += vStep) {
        const x = Math.round(indexToX(i)) + 0.5;
        if (x < -pitch || x > width) continue;
        ctx.beginPath();
        ctx.moveTo(x, chartTop * 0.6);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // 2. Soft EMA area fill + fast & slow moving average ribbons
      const closes = visibleCandles.map((c) => c.close);
      const emaFast = computeEMA(closes, 7);
      const emaSlow = computeEMA(closes, 16);

      // Area gradient under fast EMA
      const areaGrad = ctx.createLinearGradient(0, chartTop, 0, height);
      areaGrad.addColorStop(0, palette.areaTop);
      areaGrad.addColorStop(1, palette.areaBottom);

      ctx.beginPath();
      for (let i = 0; i < visibleCandles.length; i += 1) {
        const val = emaFast[i];
        if (val === undefined) continue;
        const x = indexToX(i);
        const y = priceToY(val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const lastX = indexToX(visibleCandles.length - 1);
      const firstX = indexToX(0);
      ctx.lineTo(lastX, height);
      ctx.lineTo(firstX, height);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Slow EMA curve
      ctx.beginPath();
      for (let i = 0; i < visibleCandles.length; i += 1) {
        const val = emaSlow[i];
        if (val === undefined) continue;
        const x = indexToX(i);
        const y = priceToY(val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = palette.emaSlow;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Fast EMA curve
      ctx.beginPath();
      for (let i = 0; i < visibleCandles.length; i += 1) {
        const val = emaFast[i];
        if (val === undefined) continue;
        const x = indexToX(i);
        const y = priceToY(val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = palette.emaFast;
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // 3. Volume histogram along bottom edge + Bullish & Bearish Candlesticks
      const bodyWidth = Math.max(7, Math.round(pitch * 0.44));
      const volumeMaxH = height * 0.14;
      const isLiveMoving = !prefersReducedMotion;
      const livePulse = (Math.sin(nowMs * 0.0055) + 1) * 0.5;

      for (let i = 0; i < visibleCandles.length; i += 1) {
        const candle = visibleCandles[i];
        if (!candle) continue;
        const x = indexToX(i);
        if (x < -pitch || x > width + pitch) continue;

        const isBull = candle.close >= candle.open;
        const isLast = i === visibleCandles.length - 1;
        const shouldGlow = isLast && isLiveMoving;

        // Volume bar at bottom (dull for past candles, brighter only on live candle)
        const volH = Math.max(4, candle.volume * volumeMaxH);
        ctx.fillStyle = shouldGlow
          ? isBull
            ? palette.liveBullVolume
            : palette.liveBearVolume
          : isBull
            ? palette.pastBullVolume
            : palette.pastBearVolume;
        ctx.fillRect(
          x - bodyWidth * 0.46,
          height - volH,
          bodyWidth * 0.92,
          volH,
        );

        // Candle coordinates
        const openY = priceToY(candle.open);
        const closeY = priceToY(candle.close);
        const highY = priceToY(candle.high);
        const lowY = priceToY(candle.low);
        const bodyTop = Math.min(openY, closeY);
        const bodyHeight = Math.max(3, Math.abs(closeY - openY));
        const rx = x - bodyWidth / 2;
        const radius = Math.min(2.5, bodyHeight / 2);

        if (shouldGlow) {
          // ONLY the single active moving candle glows while forming
          const glowColor = isBull ? palette.liveBullGlow : palette.liveBearGlow;
          const motionBoost = 0.55 + Math.min(0.45, stream.liveMotion * 0.45);
          const outerBlur = 20 + livePulse * 10 * motionBoost;
          const innerBlur = 10 + livePulse * 5 * motionBoost;

          ctx.save();
          // Outer soft glow halo around the active candle body & wick
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = outerBlur;
          ctx.strokeStyle = isBull ? palette.liveBullWick : palette.liveBearWick;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(x, highY);
          ctx.lineTo(x, lowY);
          ctx.stroke();

          ctx.fillStyle = isBull ? palette.liveBullBody : palette.liveBearBody;
          drawRoundedRect(ctx, rx, bodyTop, bodyWidth, bodyHeight, radius);
          ctx.fill();

          // Inner crisp bright pass so the live candle pops cleanly
          ctx.shadowBlur = innerBlur;
          ctx.strokeStyle = isBull ? palette.liveBullBorder : palette.liveBearBorder;
          ctx.lineWidth = 1.4;
          drawRoundedRect(ctx, rx, bodyTop, bodyWidth, bodyHeight, radius);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // All past candles stay completely dull (zero glow)
          ctx.strokeStyle = isBull ? palette.pastBullWick : palette.pastBearWick;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, highY);
          ctx.lineTo(x, lowY);
          ctx.stroke();

          ctx.fillStyle = isBull ? palette.pastBullBody : palette.pastBearBody;
          ctx.strokeStyle = isBull ? palette.pastBullBorder : palette.pastBearBorder;
          ctx.lineWidth = 1.05;
          drawRoundedRect(ctx, rx, bodyTop, bodyWidth, bodyHeight, radius);
          ctx.fill();
          ctx.stroke();
        }
      }

      // 4. Live price horizontal guide & pulsing beacon on the active rightmost candle
      const liveCandle = visibleCandles[visibleCandles.length - 1];
      if (liveCandle) {
        const liveBull = liveCandle.close >= liveCandle.open;
        const liveY = priceToY(liveCandle.close);
        const liveX = indexToX(visibleCandles.length - 1);
        const lineColor = liveBull
          ? palette.priceLineBull
          : palette.priceLineBear;

        ctx.save();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1.15;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(0, liveY);
        ctx.lineTo(width, liveY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Pulsing beacon ring around the live candle close
        const pulse = livePulse;
        ctx.beginPath();
        ctx.arc(liveX, liveY, 4.5 + pulse * 6.5, 0, Math.PI * 2);
        ctx.strokeStyle = lineColor;
        ctx.globalAlpha = 0.60 - pulse * 0.44;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(liveX, liveY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = liveBull ? palette.liveBullBorder : palette.liveBearBorder;
        ctx.fill();

        // Compact subtle live price tag at far right edge on desktop/tablet
        if (width >= 768) {
          const badgeW = 60;
          const badgeH = 20;
          const bx = width - badgeW - 8;
          const by = Math.max(
            chartTop,
            Math.min(chartBottom - badgeH, liveY - badgeH / 2),
          );
          ctx.fillStyle = palette.priceBadgeBg;
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          drawRoundedRect(ctx, bx, by, badgeW, badgeH, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = palette.priceBadgeText;
          ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(liveCandle.close.toFixed(1), bx + badgeW / 2, by + badgeH / 2 + 0.5);
        }
        ctx.restore();
      }
    };

    // Watch data-theme changes instantly when the user toggles dark/light mode
    const themeObserver = new MutationObserver(() => {
      const nextIsLight = readIsLightTheme();
      if (nextIsLight !== isLight) {
        isLight = nextIsLight;
        if (prefersReducedMotion) {
          drawFrame(performance.now(), 16);
        }
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const handleResize = () => {
      resize();
      if (prefersReducedMotion) {
        drawFrame(performance.now(), 16);
      }
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Render one clean static frame for prefers-reduced-motion users
    if (prefersReducedMotion) {
      drawFrame(performance.now(), 16);
      return () => {
        themeObserver.disconnect();
        window.removeEventListener("resize", handleResize);
      };
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const loop = (now: number) => {
      if (!document.hidden) {
        const dt = Math.min(64, Math.max(0, now - lastTimestamp));
        stream.tick(dt);
        drawFrame(now, dt);
      }
      lastTimestamp = now;
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        lastTimestamp = performance.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="alive-bg-root pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Layer 1A: Primary Scholar Trading Camp photography with gentle ambient motion */}
      <div className="alive-bg-scene alive-bg-scene-dark" />
      <div className="alive-bg-scene alive-bg-scene-light" />

      {/* Layer 1B: Secondary Nairobi 100+ seminar crowd & speaker layer blended via linear gradient mask */}
      <div className="alive-bg-scene-secondary alive-bg-scene-secondary-dark" />
      <div className="alive-bg-scene-secondary alive-bg-scene-secondary-light" />

      {/* Layer 2: Multi-angle linear gradient blend veil harmonizing both photos for crisp text clarity */}
      <div className="alive-bg-gradient-veil" />

      {/* Layer 3: Soft living ambient institutional glow orbs */}
      <div className="alive-bg-orb alive-bg-orb-bull" />
      <div className="alive-bg-orb alive-bg-orb-bear" />
      <div className="alive-bg-orb alive-bg-orb-brand" />

      {/* Layer 4: Live animated bullish & bearish candlestick chart canvas */}
      <canvas ref={canvasRef} className="alive-bg-canvas" />

      {/* Layer 5: Subtle edge readability vignette */}
      <div className="alive-bg-vignette" />
    </div>
  );
}
