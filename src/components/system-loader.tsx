"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { BrandLogo, BrandMark } from "@/components/brand-logo";

export const NAV_START_EVENT = "the-traders-guild:nav-start";

export function dispatchNavigationStart() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NAV_START_EVENT));
  }
}

function SystemRouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const activeRef = useRef(false);
  const trickleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const prevRouteRef = useRef(routeKey);

  const clearTimers = useCallback(() => {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const finishLoading = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(100);
    setFinishing(true);
    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setFinishing(false);
      setProgress(0);
    }, 260);
  }, [clearTimers]);

  const startLoading = useCallback(() => {
    clearTimers();
    activeRef.current = true;
    setFinishing(false);
    setVisible(true);
    setProgress((current) => (current > 18 && current < 80 ? current : 20));

    trickleTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        const step = prev < 50 ? 12 : prev < 75 ? 6 : 2;
        return Math.min(92, prev + step);
      });
    }, 220);

    failsafeTimerRef.current = window.setTimeout(() => {
      finishLoading();
    }, 10000);
  }, [clearTimers, finishLoading]);

  // Finish loading whenever route pathname or query string settles
  useEffect(() => {
    if (prevRouteRef.current !== routeKey) {
      prevRouteRef.current = routeKey;
      const frame = window.requestAnimationFrame(() => {
        finishLoading();
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [routeKey, finishLoading]);

  // Listen to internal link clicks, programmatic nav events, and browser history changes
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      if (
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let destination: URL;
      try {
        destination = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (destination.origin !== window.location.origin) {
        return;
      }

      // Skip if navigating to the exact same path + search (e.g., hash-only update on same page)
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }

      startLoading();
    };

    const handleProgrammaticNav = () => startLoading();
    const handlePopState = () => startLoading();

    document.addEventListener("click", handleClick, true);
    window.addEventListener(NAV_START_EVENT, handleProgrammaticNav);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(NAV_START_EVENT, handleProgrammaticNav);
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [startLoading, clearTimers]);

  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100]"
    >
      {/* Top gradient progress rail */}
      <div className="h-[3px] w-full overflow-hidden bg-transparent">
        <div
          className="h-full transition-[width,opacity] duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: finishing ? 0 : 1,
            background: "linear-gradient(90deg, var(--p1), var(--p2), var(--label))",
            boxShadow: "0 0 12px var(--p1)",
          }}
        />
      </div>

      {/* Floating branded route-loading pill */}
      <div
        className="mt-3 flex justify-center transition-opacity duration-200"
        style={{ opacity: finishing ? 0 : 1 }}
      >
        <div
          className="inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold shadow-lg"
          style={{
            backgroundColor: "var(--hdr)",
            border: "1px solid var(--line)",
            color: "var(--text)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
          }}
        >
          <BrandLogo size="xs" />
          <span
            aria-hidden="true"
            className="h-3.5 w-[1px]"
            style={{ backgroundColor: "var(--line)" }}
          />
          <Loader2
            className="h-3.5 w-3.5 animate-spin"
            style={{ color: "var(--label)" }}
            aria-hidden="true"
          />
          <span className="sr-only">Loading {BRAND_NAME}...</span>
        </div>
      </div>
    </div>
  );
}

export function SystemRouteLoader() {
  return (
    <Suspense fallback={null}>
      <SystemRouteLoaderInner />
    </Suspense>
  );
}

export function PageLoadingView() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${BRAND_NAME}`}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-4 py-12"
    >
      {/* Top indeterminate animated rail */}
      <div className="fixed inset-x-0 top-0 z-[90] h-[3px] overflow-hidden">
        <div
          className="system-loader-rail h-full w-1/3 rounded-full"
          style={{
            background: "linear-gradient(90deg, transparent, var(--p1), var(--p2), transparent)",
          }}
        />
      </div>

      <div className="glass-card flex w-full max-w-[430px] flex-col items-center px-7 py-9 text-center">
        {/* Branded orbital spinner with 3D emerald geometric emblem */}
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="system-loader-ring absolute inset-0 rounded-full"
            style={{
              border: "2.5px solid var(--line)",
              borderTopColor: "#10B981",
              borderRightColor: "var(--p1)",
            }}
          />
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl shadow-sm"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
            }}
          >
            <BrandMark size={30} priority />
          </span>
        </div>

        {/* Same logo design lockup with THE TRADER'S GUILD™ trademark name */}
        <div className="mt-5 flex justify-center">
          <BrandLogo size="md" priority />
        </div>
        <p
          className="font-editorial mt-2.5 mb-0 text-[16px] font-semibold tracking-[-0.02em]"
          style={{ color: "var(--muted)" }}
        >
          Loading desk environment...
        </p>
        <p
          className="mt-1 mb-0 text-[12.5px]"
          style={{ color: "var(--muted)" }}
        >
          Syncing global modules, telemetry &amp; session details.
        </p>

        {/* Subtle content shimmer bars */}
        <div className="mt-6 w-full space-y-2.5" aria-hidden="true">
          <div className="system-loader-shimmer h-2.5 w-full rounded-full" />
          <div className="system-loader-shimmer mx-auto h-2.5 w-4/5 rounded-full" />
          <div className="system-loader-shimmer mx-auto h-2.5 w-3/5 rounded-full" />
        </div>
      </div>
    </div>
  );
}
