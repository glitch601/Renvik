"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import type { FaqItem } from "@/content/faq";

export function FaqExplorer({ items }: { items: readonly FaqItem[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [openSet, setOpenSet] = useState<Set<string>>(() =>
    items[0] ? new Set([items[0].question]) : new Set(),
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category)));
    return ["All", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (!needle) {
        return true;
      }
      const inDetails =
        item.details?.some((d) => d.toLowerCase().includes(needle)) ?? false;
      return (
        item.question.toLowerCase().includes(needle) ||
        item.answer.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        inDetails
      );
    });
  }, [items, activeCategory, query]);

  const toggleItem = (question: string) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(question)) {
        next.delete(question);
      } else {
        next.add(question);
      }
      return next;
    });
  };

  const expandAll = () => {
    setOpenSet(new Set(filteredItems.map((i) => i.question)));
  };

  const collapseAll = () => {
    setOpenSet(new Set());
  };

  const allExpanded =
    filteredItems.length > 0 &&
    filteredItems.every((i) => openSet.has(i.question));

  return (
    <div id="faq-list" className="scroll-mt-24">
      {/* Flat search + meta bar */}
      <div
        className="flex flex-col gap-4 pb-5 sm:flex-row sm:items-end sm:justify-between"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div className="relative w-full sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--muted)" }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search heritage, prop firms, evaluations, AI tools..."
            aria-label="Search frequently asked questions"
            className="w-full bg-transparent py-2 pr-8 pl-7 text-[14.5px] outline-none placeholder:opacity-65 focus:ring-0"
            style={{
              color: "var(--text)",
              border: "none",
              borderBottom: "1px solid var(--line)",
            }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-1 transition-opacity hover:opacity-70"
              style={{ color: "var(--muted)" }}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-4 text-[12.5px]">
          <span style={{ color: "var(--muted)" }}>
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "guide" : "guides"}
          </span>
          {filteredItems.length > 0 ? (
            <button
              type="button"
              onClick={allExpanded ? collapseAll : expandAll}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold transition-opacity hover:opacity-75"
              style={{ color: "var(--label)" }}
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Clean underline category filter tabs (no boxed pills) */}
      <nav
        aria-label="Filter FAQ by category"
        className="flex flex-wrap gap-x-5 gap-y-2 pt-4 pb-5"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={isActive}
              className="cursor-pointer border-0 bg-transparent px-0 pb-1 text-[12.5px] font-semibold tracking-[0.06em] uppercase transition-colors"
              style={{
                color: isActive ? "var(--label)" : "var(--muted)",
                borderBottom: isActive
                  ? "2px solid var(--label)"
                  : "2px solid transparent",
              }}
            >
              {cat}
            </button>
          );
        })}
      </nav>

      {/* Hairline-divided flat accordion list */}
      {filteredItems.length === 0 ? (
        <div
          className="py-14 text-left"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <p
            className="font-editorial m-0 text-[22px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            No matching guides found.
          </p>
          <p
            className="mt-2 mb-4 text-[14px]"
            style={{ color: "var(--muted)" }}
          >
            Try a different keyword or reset the category filter to browse all{" "}
            {items.length} institutional guides.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("All");
            }}
            className="cursor-pointer border-0 bg-transparent p-0 text-[13.5px] font-semibold underline underline-offset-4"
            style={{ color: "var(--label)" }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: "var(--line)" }}>
          {filteredItems.map((item) => {
            const globalIndex = items.indexOf(item);
            const isOpen = openSet.has(item.question);
            const num = String(globalIndex + 1).padStart(2, "0");

            return (
              <div
                key={item.question}
                id={`faq-${globalIndex}`}
                className="scroll-mt-24 py-6"
                style={{ borderColor: "var(--line)" }}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.question)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${globalIndex}`}
                  className="group flex w-full cursor-pointer items-start justify-between gap-4 border-0 bg-transparent p-0 text-left"
                >
                  <div className="flex items-start gap-4 sm:gap-6">
                    <span
                      className="font-editorial pt-0.5 text-[18px] leading-none font-semibold tabular-nums sm:text-[20px]"
                      style={{
                        color: isOpen ? "var(--label)" : "var(--muted)",
                      }}
                    >
                      {num}
                    </span>
                    <div className="space-y-1.5">
                      <span
                        className="block text-[10.5px] font-bold tracking-[0.18em] uppercase"
                        style={{ color: "var(--label)" }}
                      >
                        {item.category}
                      </span>
                      <span
                        className="font-editorial block text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] transition-colors group-hover:text-[var(--label)] sm:text-[18px]"
                        style={{ color: "var(--text)" }}
                      >
                        {item.question}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`mt-1 h-4.5 w-4.5 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    style={{ color: isOpen ? "var(--label)" : "var(--muted)" }}
                  />
                </button>

                {isOpen ? (
                  <div
                    id={`faq-panel-${globalIndex}`}
                    className="mt-4 space-y-4 pl-8 sm:pl-12"
                  >
                    <p
                      className="m-0 max-w-[70ch] text-[14.5px] leading-[1.72]"
                      style={{ color: "var(--muted)" }}
                    >
                      {item.answer}
                    </p>

                    {item.details && item.details.length > 0 ? (
                      <ul
                        className="m-0 max-w-[70ch] list-none space-y-2.5 p-0 pl-4"
                        style={{ borderLeft: "2px solid var(--line-strong)" }}
                      >
                        {item.details.map((detail) => (
                          <li
                            key={detail}
                            className="flex items-start gap-2.5 text-[13.5px] leading-[1.6]"
                            style={{ color: "var(--muted)" }}
                          >
                            <CheckCircle2
                              aria-hidden="true"
                              className="mt-1 h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--label)" }}
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {item.relatedLink ? (
                      <div className="pt-1">
                        <Link
                          href={item.relatedLink.href}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold no-underline underline-offset-4 hover:underline"
                          style={{ color: "var(--label)" }}
                        >
                          <span>{item.relatedLink.label}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
