"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { StudentTestimonial } from "@/content/about";

type FilterOption = "All" | "Africa" | "Global" | "FundedNext" | "Deriv";

const FILTER_OPTIONS: readonly FilterOption[] = [
  "All",
  "Africa",
  "Global",
  "FundedNext",
  "Deriv",
];

export function StoriesArchiveGrid({
  stories,
}: {
  stories: readonly StudentTestimonial[];
}) {
  const [filter, setFilter] = useState<FilterOption>("All");

  const filtered = useMemo(() => {
    if (filter === "All") return stories;
    if (filter === "Africa" || filter === "Global") {
      return stories.filter((item) => item.regionTag === filter);
    }
    return stories.filter((item) => item.partnerTag === filter);
  }, [filter, stories]);

  return (
    <div className="space-y-10">
      {/* Simple filter bar */}
      <div
        role="group"
        aria-label="Filter student articles"
        className="flex flex-wrap gap-2.5"
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setFilter(opt)}
              className="cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors"
              style={{
                backgroundColor: isActive ? "var(--p1)" : "var(--input)",
                color: isActive ? "#041522" : "var(--text)",
                border: `1px solid ${isActive ? "var(--p1)" : "var(--line)"}`,
              }}
            >
              {opt === "All"
                ? `All Articles (${stories.length})`
                : opt === "Africa"
                  ? "Africa Mentees"
                  : opt === "Global"
                    ? "Global Mentees"
                    : `${opt} Track`}
            </button>
          );
        })}
      </div>

      {/* Full editorial articles */}
      <div className="space-y-10">
        {filtered.map((story, idx) => {
          const imageFirst = idx % 2 === 0;
          return (
            <article
              key={story.id}
              id={story.id}
              className="arch-grid grid scroll-mt-24 overflow-hidden lg:grid-cols-12"
            >
              <div
                className={`relative min-h-[280px] lg:col-span-5 ${
                  imageFirst ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <Image
                  src={story.imageUrl}
                  alt={story.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(4, 21, 34, 0.88) 0%, rgba(4, 21, 34, 0.16) 55%, transparent 100%)",
                  }}
                />
                <div className="absolute right-5 bottom-5 left-5">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-[0.08em] uppercase"
                    style={{
                      backgroundColor: "rgba(4, 21, 34, 0.84)",
                      color: "#3CD79D",
                      border: "1px solid rgba(60, 215, 157, 0.4)",
                    }}
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {story.achievementBadge}
                  </span>
                  <p className="font-editorial mt-2 mb-0 text-[18px] font-semibold text-white">
                    {story.milestoneMetric}
                  </p>
                </div>
              </div>

              <div
                className={`flex flex-col justify-between gap-5 p-6 sm:p-8 lg:col-span-7 lg:p-10 ${
                  imageFirst ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-medium">
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--label)" }}
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {story.location}
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--status)" }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {story.partnerTag}
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--muted)" }}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {story.publishedDate} &middot; {story.readTime}
                    </span>
                  </div>

                  <h2
                    className="font-editorial m-0 font-semibold leading-[1.18]"
                    style={{
                      color: "var(--text)",
                      fontSize: "clamp(24px, 2.5vw, 32px)",
                    }}
                  >
                    {story.articleHeadline}
                  </h2>

                  <blockquote
                    className="m-0 border-l-2 pl-4 text-[15.5px] leading-[1.68] font-medium italic"
                    style={{
                      borderColor: "var(--p1)",
                      color: "var(--text)",
                    }}
                  >
                    &ldquo;{story.quote}&rdquo;
                  </blockquote>

                  <div className="space-y-3 pt-1">
                    {story.storyParagraphs.map((paragraph, pIdx) => (
                      <p
                        key={pIdx}
                        className="m-0 text-[15px] leading-[1.72]"
                        style={{ color: "var(--muted)" }}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-3 pt-4"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <div>
                    <p
                      className="font-editorial m-0 text-[15px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {story.name}{" "}
                      <span
                        className="font-normal text-[13.5px]"
                        style={{ color: "var(--muted)" }}
                      >
                        &mdash; {story.role}
                      </span>
                    </p>
                    <p
                      className="mt-0.5 mb-0 text-[12.5px]"
                      style={{ color: "var(--muted)" }}
                    >
                      {story.programCompleted}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
                    style={{ color: "var(--label)" }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {story.verificationNote}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
