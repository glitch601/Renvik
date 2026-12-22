"use client";

import { useEffect, useRef } from "react";

interface HeroCandle {
  open: number;
  high: number;
  low: number;
  close: number;
}

function createInitialCandles(count: number, startPrice = 2418): HeroCandle[] {
  const candles: HeroCandle[] = [];
  let price = startPrice;
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * 0.24) * 1.6 + Math.cos(i * 0.11) * 0.9;
    const delta = (Math.random() - 0.44) * 5.4 + wave * 0.55;
    const open = price;
    const close = open + delta;
    const wickUp = Math.random() * 3.8 + 0.8;
    const wickDown = Math.random() * 3.6 + 0.8;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDown;
    candles.push({ open, high, low, close });
    price = close;
  }
  return candles;
}

export function HeroCandlestickBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const candles = createInitialCandles(72);
    let scrollProgress = 0;
    let liveTarget = candles[candles.length - 1]?.close ?? 2420;
    let lastTime = performance.now();
    let tickAccum = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      if (!reducedMotion) {
        scrollProgress += dt * 0.42;
        tickAccum += dt;
        if (tickAccum > 0.25) {
          tickAccum = 0;
          liveTarget += (Math.random() - 0.46) * 2.2;
        }

        const live = candles[candles.length - 1];
        if (live) {
          live.close += (liveTarget - live.close) * Math.min(1, dt * 3.5);
          live.high = Math.max(live.high, live.close + 0.5);
          live.low = Math.min(live.low, live.close - 0.5);
        }

        if (scrollProgress >= 1) {
          scrollProgress -= 1;
          const prev = candles[candles.length - 1];
          const open = prev ? prev.close : 2420;
          const delta = (Math.random() - 0.45) * 4.8;
          const close = open + delta;
          candles.push({
            open,
            close,
            high: Math.max(open, close) + Math.random() * 3.4 + 0.6,
            low: Math.min(open, close) - Math.random() * 3.2 - 0.6,
          });
          liveTarget = close;
          if (candles.length > 76) {
            candles.shift();
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      const pitch = Math.max(16, Math.min(24, width / 56));
      const bodyW = Math.max(6, Math.floor(pitch * 0.52));
      const visibleCount = Math.ceil(width / pitch) + 3;
      const slice = candles.slice(-visibleCount);

      let minP = Infinity;
      let maxP = -Infinity;
      for (const c of slice) {
        if (c.low < minP) minP = c.low;
        if (c.high > maxP) maxP = c.high;
      }
      const pad = Math.max(6, (maxP - minP) * 0.16);
      minP -= pad;
      maxP += pad;

      const topPad = height * 0.12;
      const chartH = height * 0.78;
      const priceToY = (p: number) =>
        topPad + ((maxP - p) / Math.max(0.001, maxP - minP)) * chartH;

      // Subtle institutional gridlines
      ctx.strokeStyle = isLight
        ? "rgba(3, 105, 161, 0.08)"
        : "rgba(125, 211, 252, 0.08)";
      ctx.lineWidth = 1;
      for (let g = 1; g <= 4; g++) {
        const y = Math.round((height / 5) * g) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const rightAnchor = width - pitch * 2.5;
      const slidePx = scrollProgress * pitch;

      // Smooth EMA ribbon
      ctx.beginPath();
      let ema = slice[0]?.close ?? 2420;
      slice.forEach((c, idx) => {
        ema = ema * 0.84 + c.close * 0.16;
        const x = rightAnchor - (slice.length - 1 - idx) * pitch - slidePx;
        const y = priceToY(ema);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = isLight
        ? "rgba(3, 105, 161, 0.34)"
        : "rgba(125, 211, 252, 0.38)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Candlesticks
      slice.forEach((c, idx) => {
        const x = rightAnchor - (slice.length - 1 - idx) * pitch - slidePx;
        if (x < -pitch || x > width + pitch) return;

        const isBull = c.close >= c.open;
        const bullColor = isLight ? "rgba(5, 150, 105, 0.58)" : "rgba(52, 211, 153, 0.72)";
        const bearColor = isLight ? "rgba(180, 83, 9, 0.48)" : "rgba(248, 113, 113, 0.62)";
        const color = isBull ? bullColor : bearColor;

        const yHigh = priceToY(c.high);
        const yLow = priceToY(c.low);
        const yOpen = priceToY(c.open);
        const yClose = priceToY(c.close);

        // Wick
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        // Body
        const top = Math.min(yOpen, yClose);
        const h = Math.max(2.5, Math.abs(yClose - yOpen));
        ctx.fillStyle = color;
        ctx.fillRect(x - bodyW / 2, top, bodyW, h);
      });

      // Live price line + pulsing beacon on the right
      const last = slice[slice.length - 1];
      if (last) {
        const yLast = priceToY(last.close);
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = isLight
          ? "rgba(5, 150, 105, 0.42)"
          : "rgba(52, 211, 153, 0.48)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, yLast);
        ctx.lineTo(width, yLast);
        ctx.stroke();
        ctx.restore();

        const lastX = rightAnchor - slidePx;
        const pulse = 5 + Math.sin(now * 0.005) * 2.5;
        ctx.beginPath();
        ctx.arc(lastX, yLast, pulse, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? "rgba(5, 150, 105, 0.18)"
          : "rgba(52, 211, 153, 0.24)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(lastX, yLast, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#34D399";
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        WebkitMaskImage:
          "linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.42) 42%, rgba(0,0,0,0.95) 75%, rgba(0,0,0,0.9) 100%)",
        maskImage:
          "linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.42) 42%, rgba(0,0,0,0.95) 75%, rgba(0,0,0,0.9) 100%)",
      }}
    />
  );
}
