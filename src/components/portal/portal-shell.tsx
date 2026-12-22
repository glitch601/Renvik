"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Menu, X, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

export interface PortalNavItem<T extends string = string> {
  id: T;
  label: string;
  description: string;
  icon: LucideIcon;
  badge?: number;
  /** Optional short pill label (e.g. "$2" or "Free") rendered instead of a numeric badge. */
  badgeLabel?: string;
  /** Optional href to render as a navigation link instead of a section switcher button. */
  href?: string;
}

export interface PortalNavGroup<T extends string = string> {
  group: string;
  items: PortalNavItem<T>[];
}

export interface PortalShellProps<T extends string = string> {
  /** Small role/console badge icon shown below the brand logo. */
  portalIcon: LucideIcon;
  /** Short uppercase subtitle below the brand logo (e.g. "Management Console" or "Student Portal"). */
  portalLabel: string;
  /** Accessible label for the sidebar <nav>. */
  navAriaLabel: string;
  /** Accessible label for the mobile hamburger button. */
  openSidebarLabel?: string;
  /** Navigation groups rendered in the left sidebar. */
  navGroups: PortalNavGroup<T>[];
  /** Currently active section id. */
  activeSection: T;
  /** Callback invoked when a button nav item is clicked. */
  onSelectSection: (section: T) => void;
  /** Fallback active nav metadata used when no nav item matches activeSection. */
  fallbackMeta: PortalNavItem<T>;
  /** Signed-in user details for the sidebar footer card. */
  user: {
    name: string;
    email: string;
    roleLabel: string;
  };
  /** When true, show a Sign In link instead of Sign Out in the sidebar footer. */
  isGuest?: boolean;
  /** Optional right-hand controls rendered in the sticky top header bar. */
  headerActions?: ReactNode;
  /** Main workspace content. */
  children: ReactNode;
}

export function PortalShell<T extends string = string>({
  portalIcon: PortalIcon,
  portalLabel,
  navAriaLabel,
  openSidebarLabel = "Open sidebar",
  navGroups,
  activeSection,
  onSelectSection,
  fallbackMeta,
  user,
  isGuest = false,
  headerActions,
  children,
}: PortalShellProps<T>) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const allItems = navGroups.flatMap((group) => group.items);
  const activeNavMeta =
    allItems.find((item) => item.id === activeSection && !item.href) ??
    fallbackMeta;
  const ActiveSectionIcon = activeNavMeta.icon;

  function handleSelect(id: T) {
    onSelectSection(id);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Sidebar Brand Header */}
      <div
        className="flex items-center justify-between gap-2 px-4 py-4"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div className="min-w-0">
          <BrandLogo size="sm" />
          <div className="mt-1.5 flex items-center gap-1.5">
            <PortalIcon
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--label)" }}
              aria-hidden="true"
            />
            <span
              className="text-[10.5px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {portalLabel}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close sidebar"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border bg-transparent lg:hidden"
          style={{ borderColor: "var(--line)", color: "var(--text)" }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Sidebar Links */}
      <nav
        aria-label={navAriaLabel}
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {navGroups.map((group) => (
          <div key={group.group}>
            <p
              className="m-0 mb-2 px-2.5 text-[10px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "var(--muted)" }}
            >
              {group.group}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = !item.href && activeSection === item.id;
                const sharedClassName =
                  "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border-0 px-3 py-2.5 text-left text-[13px] font-semibold no-underline transition-all";
                const sharedStyle = {
                  background: active
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "transparent",
                  color: active ? "#FFFFFF" : "var(--text)",
                };

                const inner = (
                  <>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: active ? "#FFFFFF" : "var(--label)",
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badgeLabel ? (
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: active
                            ? "rgba(255,255,255,0.22)"
                            : "var(--input)",
                          color: active ? "#FFFFFF" : "var(--label)",
                        }}
                      >
                        {item.badgeLabel}
                      </span>
                    ) : typeof item.badge === "number" ? (
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          backgroundColor: active
                            ? "rgba(255,255,255,0.22)"
                            : "var(--input)",
                          color: active ? "#FFFFFF" : "var(--label)",
                        }}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                );

                if (item.href) {
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={sharedClassName}
                      style={sharedStyle}
                    >
                      {inner}
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={sharedClassName}
                    style={sharedStyle}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer: User Card + Sign Out & Theme Toggle */}
      <div
        className="space-y-3 p-3.5"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: "var(--input)",
            border: "1px solid var(--line)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="truncate text-[12.5px] font-bold"
              style={{ color: "var(--text)" }}
            >
              {user.name}
            </span>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
              style={{
                backgroundColor: "rgba(14, 165, 233, 0.16)",
                color: "var(--label)",
              }}
            >
              {user.roleLabel}
            </span>
          </div>
          {user.email ? (
            <p
              className="mt-0.5 mb-0 truncate text-[11.5px]"
              style={{ color: "var(--muted)" }}
            >
              {user.email}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          {isGuest ? (
            <Link
              href="/auth#signin"
              className="btn-primary h-9 flex-1 text-[12.5px] no-underline"
            >
              Sign In / Join
            </Link>
          ) : (
            <SignOutButton />
          )}
          <ThemeToggle />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh w-full">
      {/* Desktop Fixed Sidebar */}
      <aside
        className="hidden w-[268px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-dvh"
        style={{
          backgroundColor: "var(--hdr)",
          borderRight: "1px solid var(--line)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          style={{ backgroundColor: "rgba(2, 6, 18, 0.65)" }}
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="h-full w-[280px] max-w-[85vw]"
            style={{
              backgroundColor: "var(--bg)",
              borderRight: "1px solid var(--line)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Right Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8"
          style={{
            backgroundColor: "var(--hdr)",
            borderBottom: "1px solid var(--line)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={openSidebarLabel}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border bg-transparent lg:hidden"
              style={{ borderColor: "var(--line)", color: "var(--text)" }}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:flex"
              style={{
                backgroundColor: "rgba(14, 165, 233, 0.14)",
                color: "var(--label)",
                border: "1px solid var(--line)",
              }}
            >
              <ActiveSectionIcon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1
                className="font-editorial m-0 truncate text-[17px] font-semibold tracking-[-0.02em] sm:text-[19px]"
                style={{ color: "var(--text)" }}
              >
                {activeNavMeta.label}
              </h1>
              <p
                className="m-0 hidden truncate text-[12px] sm:block"
                style={{ color: "var(--muted)" }}
              >
                {activeNavMeta.description}
              </p>
            </div>
          </div>

          {headerActions ? (
            <div className="flex shrink-0 items-center gap-2">
              {headerActions}
            </div>
          ) : null}
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
