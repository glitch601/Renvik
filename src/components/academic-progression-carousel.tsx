import Link from "next/link";
import type { AcademicStage } from "@/content/landing";

export function AcademicProgressionCarousel({
  stages,
}: {
  stages: readonly AcademicStage[];
}) {
  if (stages.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="4-Term Academic Progression Text Carousel"
      className="glass-card ticker-shell marquee-edge-mask relative mt-5 overflow-hidden py-3.5"
      style={{ borderRadius: "20px" }}
    >
      <div className="pathway-marquee-track flex items-center">
        {[0, 1].map((halfIdx) => (
          <div
            key={halfIdx}
            aria-hidden={halfIdx === 1}
            className="flex shrink-0 items-center gap-3.5 pr-3.5"
          >
            {stages.map((stage) => (
              <Link
                key={`${halfIdx}-${stage.code}`}
                href="/classes"
                tabIndex={halfIdx === 1 ? -1 : 0}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2 text-[12.5px] font-semibold no-underline transition-colors duration-200 hover:border-[var(--label)]"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                  color: "var(--muted)",
                }}
              >
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-[0.05em]"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                  }}
                >
                  {stage.code}
                </span>
                <span
                  className="font-editorial font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {stage.title}
                </span>
                <span aria-hidden="true">·</span>
                <span>{stage.weeks}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: "var(--label)" }}>
                  {stage.masteryMetric} ({stage.progressPercent}%)
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
