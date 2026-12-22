import Link from "next/link";
import {
  BRAND_NAME,
  FOUNDING_YEAR,
  LEGACY_BRAND_NAME,
} from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { FooterContactSocialsRow } from "@/components/contact-socials-section";
import type { PublicContactChannel } from "@/lib/contact-channels";

export function PortfolioFooter({
  activePage,
  contactChannels = [],
}: {
  activePage: "events" | "programs" | "about";
  contactChannels?: readonly PublicContactChannel[];
}) {
  return (
    <footer
      className="mt-16 w-full px-4 pt-10 pb-14 sm:px-6 lg:px-8 xl:px-10"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-[64ch]">
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Global Institutional Trading Community &bull; 38+ Countries
          </p>
          <h2
            className="font-editorial mt-2 mb-2 text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            {activePage === "events"
              ? "Ready to join our next global hybrid summit or explore funded-readiness cohorts?"
              : activePage === "about"
                ? "Ready to train alongside 200,000+ mentored traders across Africa and worldwide?"
                : "Ready to enter the Q1 2027 global intake or inspect our 5-year event archive?"}
          </h2>
          <p
            className="m-0 text-[14px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            Create a free global student account to access interactive execution
            labs, multi-timezone UTC/GMT/EST broadcasts, and AI-audited
            drawdown frameworks — or connect with our B2B sponsorship desk.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/auth#signup"
            className="btn-primary h-11 px-5 text-[14px] no-underline"
          >
            Create Free Global Account
          </Link>
          <Link
            href={activePage === "events" ? "/programs" : "/events"}
            className="btn-secondary h-11 px-5 text-[14px] no-underline"
          >
            {activePage === "events"
              ? "Explore Programs Portfolio"
              : "Explore Events & Archive"}
          </Link>
        </div>
      </div>

      <FooterContactSocialsRow channels={contactChannels} />

      <div
        className="flex flex-col items-start justify-between gap-5 pt-6 text-[12.5px] lg:flex-row lg:items-center"
        style={{ borderTop: "1px solid var(--line)", color: "var(--muted)" }}
      >
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} Home`}
            className="inline-flex shrink-0 items-center no-underline"
          >
            <BrandLogo size="sm" />
          </Link>
          <p className="m-0 max-w-[68ch] leading-[1.6]">
            &copy; {FOUNDING_YEAR}&ndash;{new Date().getFullYear()}{" "}
            {BRAND_NAME} (formerly {LEGACY_BRAND_NAME}). Global institutional
            trading education &amp; prop-firm incubation platform. Strictly
            educational — no trade signals, investment advice, or guaranteed
            returns. Leveraged trading carries a high risk of loss.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
          <Link
            href="/about"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            About
          </Link>
          <Link
            href="/classes"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Classes
          </Link>
          <Link
            href="/events"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Events
          </Link>
          <Link
            href="/programs"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Programs
          </Link>
          <Link
            href="/faq"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            FAQ
          </Link>
          <Link
            href="/terms"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Privacy
          </Link>
          <Link
            href="/disclaimer"
            className="no-underline hover:underline"
            style={{ color: "var(--muted)" }}
          >
            Risk Disclaimer
          </Link>
        </nav>
      </div>
    </footer>
  );
}
