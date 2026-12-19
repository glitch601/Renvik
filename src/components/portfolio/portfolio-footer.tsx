import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { FooterContactSocialsRow } from "@/components/contact-socials-section";
import type { PublicContactChannel } from "@/lib/contact-channels";

export function PortfolioFooter({
  activePage,
  contactChannels = [],
}: {
  activePage: "events" | "programs";
  contactChannels?: readonly PublicContactChannel[];
}) {
  return (
    <footer
      className="mt-16 w-full px-4 pt-10 pb-14 sm:px-6 lg:px-8 xl:px-10"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-[62ch]">
          <p
            className="m-0 text-[11px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Join Kenya&apos;s Discipline-First Trading Community
          </p>
          <h2
            className="font-heading mt-2 mb-2 text-[22px] font-extrabold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            {activePage === "events"
              ? "Ready to attend the next Nairobi session or explore our guided programs?"
              : "Ready to join the next cohort or experience a live Nairobi workshop?"}
          </h2>
          <p
            className="m-0 text-[14px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            Create a free learner account to reserve workshop seats, join live
            Q&amp;A replays, and build disciplined risk management habits before
            ever stepping into live or prop-firm evaluation markets.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/auth#signup"
            className="btn-primary h-11 px-5 text-[14px] no-underline"
          >
            Create Free Account
          </Link>
          <Link
            href={activePage === "events" ? "/programs" : "/events"}
            className="btn-secondary h-11 px-5 text-[14px] no-underline"
          >
            {activePage === "events"
              ? "Explore Programs Portfolio"
              : "Explore Events Portfolio"}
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
          <p className="m-0 max-w-[64ch] leading-[1.6]">
            &copy; {new Date().getFullYear()} {BRAND_NAME}. Educational trading
            platform in Kenya. All workshops, cohorts, and partner sessions are
            strictly educational — no trade signals, investment advice, or
            guaranteed returns. Trading involves high risk of loss.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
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
