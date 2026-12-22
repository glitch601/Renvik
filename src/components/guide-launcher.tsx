import Link from "next/link";
import { ArrowUpRight, BotMessageSquare } from "lucide-react";

/**
 * Floating bottom-right launcher on the landing page that takes visitors
 * directly to the Guild Guide assistant on /faq#guild-guide.
 */
export function GuideLauncher() {
  return (
    <Link
      href="/faq#guild-guide"
      aria-label="Open Guild Guide assistant for further assistance"
      className="guide-launcher group"
    >
      <span className="guide-launcher-badge" aria-hidden="true">
        <BotMessageSquare className="h-5 w-5" strokeWidth={1.9} />
        <span className="guide-launcher-dot" />
      </span>

      <span className="hidden flex-col text-left leading-tight sm:flex">
        <span className="font-editorial text-[16px] tracking-[-0.01em]">
          Guild <em className="guide-launcher-accent italic">Guide</em>
        </span>
        <span className="guide-launcher-sub text-[12px]">
          Need help? Ask here
        </span>
      </span>

      <ArrowUpRight
        className="guide-launcher-arrow hidden h-4 w-4 shrink-0 sm:block"
        aria-hidden="true"
      />
    </Link>
  );
}
