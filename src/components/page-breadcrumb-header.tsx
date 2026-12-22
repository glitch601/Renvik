import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbHeaderProps {
  breadcrumbs: readonly BreadcrumbItem[];
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
}

export function PageBreadcrumbHeader({
  breadcrumbs,
  title,
  description,
  backHref,
  backLabel,
  actions,
}: PageBreadcrumbHeaderProps) {
  return (
    <header
      className="mb-8 pb-6 sm:mb-10 sm:pb-8"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium"
          style={{ color: "var(--muted)" }}
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 ? (
                  <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                ) : null}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="no-underline transition-colors hover:text-[var(--label)]"
                    style={{ color: "var(--muted)" }}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span style={{ color: isLast ? "var(--label)" : "var(--muted)" }}>
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>

        {backHref && backLabel ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium no-underline transition-colors hover:text-[var(--label)]"
            style={{ color: "var(--muted)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[68ch]">
          <h1
            className="font-editorial m-0 font-semibold leading-[1.06] tracking-[-0.02em]"
            style={{
              color: "var(--text)",
              fontSize: "clamp(32px, 4vw, 50px)",
            }}
          >
            {title}
          </h1>
          <p
            className="mt-3.5 mb-0 text-[17.5px] leading-[1.76] sm:text-[18.5px]"
            style={{ color: "var(--muted)" }}
          >
            {description}
          </p>
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
