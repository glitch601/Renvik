"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Building2,
  Calendar,
  FileText,
  Handshake,
  HelpCircle,
  History,
  Home,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  MailCheck,
  Menu,
  MessageCircleQuestion,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { dispatchNavigationStart } from "@/components/system-loader";

export type AuthModeEventDetail = {
  mode: "signup" | "signin";
  focus?: boolean;
};

export const AUTH_MODE_EVENT = "ta:auth-mode";

interface NavSubLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavLinkGroup {
  href: string;
  label: string;
  icon: LucideIcon;
  links: readonly NavSubLink[];
}

const NAV_GROUPS: readonly NavLinkGroup[] = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    links: [
      {
        href: "/#who-we-are",
        label: "Who We Are & Mission",
        icon: History,
      },
      {
        href: "/#what-we-do",
        label: "What We Do",
        icon: Layers,
      },
      {
        href: "/#track-record",
        label: "Track Record & Partners",
        icon: BarChart3,
      },
      {
        href: "/#physical-presence",
        label: "Physical Hubs",
        icon: Building2,
      },
      {
        href: "/#events",
        label: "Events & Experiences",
        icon: Calendar,
      },
    ],
  },
  {
    href: "/about",
    label: "About",
    icon: Users,
    links: [
      {
        href: "/about#mission-heritage",
        label: "Our Mission & Heritage",
        icon: History,
      },
      {
        href: "/about#official-partners",
        label: "FundedNext & Deriv Partner",
        icon: Handshake,
      },
      {
        href: "/about#mentee-testimonials",
        label: "Student & Mentee Stories",
        icon: Quote,
      },
      {
        href: "/about#global-impact",
        label: "200K+ Global Impact",
        icon: Sparkles,
      },
    ],
  },
  {
    href: "/classes",
    label: "Classes",
    icon: Bookmark,
    links: [
      {
        href: "/classes/crash-course",
        label: "Crash Course",
        icon: BookOpen,
      },
      {
        href: "/classes/webinars",
        label: "Webinars",
        icon: Video,
      },
      {
        href: "/classes/tracks",
        label: "Specialized Tracks",
        icon: Layers,
      },
      {
        href: "/classes#programs-portfolio",
        label: "Flagship Tracks",
        icon: Award,
      },
      {
        href: "/classes#prop-firm-evaluation-readiness",
        label: "Prop-Firm Readiness",
        icon: ShieldCheck,
      },
      {
        href: "/classes#prop-firm-programs",
        label: "Sponsor a Cohort",
        icon: Handshake,
      },
    ],
  },
  {
    href: "/events",
    label: "Events",
    icon: Calendar,
    links: [
      {
        href: "/events/upcoming",
        label: "Upcoming Schedule",
        icon: Calendar,
      },
      {
        href: "/events/formats",
        label: "Event Formats",
        icon: Layers,
      },
      {
        href: "/events/archive",
        label: "Past Archive",
        icon: History,
      },
      {
        href: "/events/sponsorships",
        label: "Sponsorships",
        icon: Handshake,
      },
    ],
  },
  {
    href: "/faq",
    label: "FAQ",
    icon: MessageCircleQuestion,
    links: [
      {
        href: "/faq#institutional-overview",
        label: "Academy Overview",
        icon: Building2,
      },
      {
        href: "/faq#faq-list",
        label: "Common Questions",
        icon: MessageCircleQuestion,
      },
    ],
  },
  {
    href: "/help",
    label: "Help",
    icon: HelpCircle,
    links: [
      {
        href: "/help#email-verification",
        label: "Email Verification",
        icon: MailCheck,
      },
      {
        href: "/help#forgot-password",
        label: "Password Recovery",
        icon: KeyRound,
      },
      {
        href: "/terms",
        label: "Terms of Use",
        icon: FileText,
      },
      {
        href: "/privacy",
        label: "Privacy Policy",
        icon: Lock,
      },
      {
        href: "/disclaimer",
        label: "Risk Disclaimer",
        icon: AlertTriangle,
      },
    ],
  },
];

function NavLinkStatusIcon({ Icon }: { Icon: LucideIcon }) {
  const { pending } = useLinkStatus();
  if (pending) {
    return (
      <Loader2
        className="h-[14px] w-[14px] animate-spin"
        style={{ color: "var(--label)" }}
        aria-hidden="true"
      />
    );
  }
  return <Icon className="h-[14px] w-[14px]" aria-hidden="true" />;
}

export function SiteHeader({
  isSignedIn = false,
  isAdmin = false,
}: {
  isSignedIn?: boolean;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuPathname, setMobileMenuPathname] = useState<string | null>(
    null,
  );
  const [openDesktopState, setOpenDesktopState] = useState<{
    href: string;
    pathname: string;
  } | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const mobileMenuOpen = mobileMenuPathname === pathname;
  const openDesktopHref =
    openDesktopState?.pathname === pathname ? openDesktopState.href : null;

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openDesktopMenu = useCallback(
    (href: string) => {
      cancelScheduledClose();
      setOpenDesktopState({ href, pathname });
    },
    [cancelScheduledClose, pathname],
  );

  const scheduleDesktopClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDesktopState(null);
    }, 120);
  }, [cancelScheduledClose]);

  const closeAllMenus = useCallback(() => {
    cancelScheduledClose();
    setOpenDesktopState(null);
    setMobileMenuPathname(null);
  }, [cancelScheduledClose]);

  useEffect(() => {
    return () => cancelScheduledClose();
  }, [cancelScheduledClose]);

  // Close open menus on Escape or clicking outside the header
  useEffect(() => {
    if (!openDesktopHref && !mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAllMenus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        closeAllMenus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [openDesktopHref, mobileMenuOpen, closeAllMenus]);

  function triggerAuthMode(mode: "signup" | "signin") {
    const hash = mode === "signin" ? "#signin" : "#signup";
    closeAllMenus();
    if (pathname === "/auth") {
      if (window.location.hash !== hash) {
        window.history.replaceState(null, "", hash);
      }
      window.dispatchEvent(
        new CustomEvent<AuthModeEventDetail>(AUTH_MODE_EVENT, {
          detail: { mode, focus: true },
        }),
      );
      return;
    }
    dispatchNavigationStart();
    router.push(`/auth${hash}`);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full shrink-0"
      style={{
        backgroundColor: "var(--hdr)",
        borderBottom: "1px solid var(--line)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
      onMouseLeave={scheduleDesktopClose}
    >
      <div className="site-header-inner">
        {/* Left: Theme-Aware Brand Logo */}
        <div className="flex min-w-0 items-center justify-self-start">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} Home`}
            onClick={closeAllMenus}
            className="inline-flex min-w-0 items-center no-underline transition-opacity hover:opacity-90"
          >
            <BrandLogo size="header" priority />
          </Link>
        </div>

        {/* Center: Primary Navigation with Clean Hover-Reveal Links (visible >= 960px) */}
        <nav
          aria-label="Primary navigation"
          className="site-header-nav"
          onMouseEnter={cancelScheduledClose}
        >
          {NAV_GROUPS.map((group) => {
            const isCurrentRoute =
              group.href === "/"
                ? pathname === "/"
                : pathname === group.href ||
                  pathname.startsWith(`${group.href}/`);
            const isHovered = openDesktopHref === group.href;

            return (
              <div
                key={group.href}
                className="relative flex items-center"
                onMouseEnter={() => openDesktopMenu(group.href)}
                onMouseLeave={scheduleDesktopClose}
              >
                <Link
                  href={group.href}
                  aria-expanded={isHovered}
                  onFocus={() => openDesktopMenu(group.href)}
                  onClick={closeAllMenus}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap no-underline transition-all duration-150"
                  style={{
                    color: isCurrentRoute
                      ? "var(--label)"
                      : isHovered
                        ? "var(--text)"
                        : "var(--muted)",
                    backgroundColor: isHovered
                      ? "rgba(60, 215, 157, 0.08)"
                      : "transparent",
                  }}
                >
                  <NavLinkStatusIcon Icon={group.icon} />
                  <span>{group.label}</span>
                </Link>

                {isHovered ? (
                  <div
                    className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-2"
                    onMouseEnter={() => openDesktopMenu(group.href)}
                    onMouseLeave={scheduleDesktopClose}
                  >
                    <div
                      role="region"
                      aria-label={`${group.label} links`}
                      className="nav-dropdown-panel min-w-[216px] overflow-hidden rounded-2xl p-1.5 shadow-xl"
                      style={{
                        backgroundColor: "var(--hdr)",
                        border: "1px solid var(--line)",
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                        boxShadow:
                          "0 18px 40px -12px rgba(2, 8, 24, 0.5), 0 0 0 1px var(--line)",
                      }}
                    >
                      <div className="flex flex-col gap-0.5">
                        {group.links.map((item) => {
                          const SubIcon = item.icon;
                          return (
                            <Link
                              key={`${group.href}-${item.href}`}
                              href={item.href}
                              onClick={closeAllMenus}
                              className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium whitespace-nowrap no-underline transition-colors duration-150 hover:bg-[rgba(56,189,248,0.1)]"
                              style={{ color: "var(--text)" }}
                            >
                              <SubIcon
                                className="h-3.5 w-3.5 shrink-0 transition-colors"
                                style={{ color: "var(--label)" }}
                                aria-hidden="true"
                              />
                              <span className="transition-colors group-hover:text-[var(--label)]">
                                {item.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        {/* Right: Theme toggle + CTA button + Mobile menu trigger */}
        <div className="flex shrink-0 items-center justify-self-end gap-2">
          <ThemeToggle />
          {isSignedIn ? (
            <>
              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={closeAllMenus}
                  className="btn-secondary h-8 px-2.5 text-[12px] no-underline whitespace-nowrap sm:h-9 sm:px-3.5 sm:text-[12.5px]"
                >
                  Admin
                </Link>
              ) : null}
              <SignOutButton compact variant="primary" />
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => triggerAuthMode("signin")}
                className="hidden cursor-pointer border-0 bg-transparent px-2 py-1 text-[13px] font-medium transition-colors hover:text-[var(--label)] sm:inline-flex"
                style={{ color: "var(--text)" }}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => triggerAuthMode("signup")}
                className="btn-primary h-8 px-3.5 text-[12.5px] whitespace-nowrap sm:h-9 sm:px-4 sm:text-[13px]"
              >
                Get Started
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() =>
              setMobileMenuPathname((prev) =>
                prev === pathname ? null : pathname,
              )
            }
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            className="site-header-mobile-toggle flex h-8 w-8 items-center justify-center rounded-lg border bg-transparent cursor-pointer sm:h-9 sm:w-9"
            style={{
              borderColor: "var(--line)",
              color: "var(--text)",
            }}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Overlay mobile menu */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="site-header-mobile-menu absolute top-full right-0 left-0 z-50 max-h-[calc(100dvh-64px)] overflow-y-auto px-4 py-3 shadow-lg"
          style={{
            backgroundColor: "var(--hdr)",
            borderBottom: "1px solid var(--line)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          <div className="flex flex-col gap-2">
            {NAV_GROUPS.map((group) => {
              const active =
                group.href === "/"
                  ? pathname === "/"
                  : pathname === group.href ||
                    pathname.startsWith(`${group.href}/`);

              return (
                <div
                  key={group.href}
                  className="rounded-xl p-1.5"
                  style={{
                    backgroundColor: active ? "var(--input)" : "transparent",
                  }}
                >
                  <Link
                    href={group.href}
                    onClick={closeAllMenus}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 text-[14px] font-semibold no-underline"
                    style={{
                      color: active ? "var(--text)" : "var(--muted)",
                    }}
                  >
                    <NavLinkStatusIcon Icon={group.icon} />
                    <span>{group.label}</span>
                  </Link>

                  <div className="mt-1 flex flex-wrap gap-1.5 px-2.5 pb-1">
                    {group.links.map((item) => (
                      <Link
                        key={`${group.href}-m-${item.href}`}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="rounded-lg px-2.5 py-1 text-[12px] font-medium no-underline transition-colors"
                        style={{
                          backgroundColor: "var(--input)",
                          border: "1px solid var(--line)",
                          color: "var(--muted)",
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
