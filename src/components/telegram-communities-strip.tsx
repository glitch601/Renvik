import { ArrowUpRight, Send, Sparkles, Users } from "lucide-react";
import type { PublicTelegramCommunity } from "@/lib/academy-content";

interface TelegramCommunitiesStripProps {
  communities: readonly PublicTelegramCommunity[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  sectionId?: string;
}

export function TelegramCommunitiesStrip({
  communities,
  eyebrow = "Official Trading Communities · Telegram",
  title = "Join Our Verified Telegram Trading Communities",
  subtitle = "Connect with 18,400+ verified global traders across 38+ countries for live UTC/EST event dispatches, order-flow discussions, and drawdown accountability — moderated by faculty.",
  sectionId = "telegram-communities",
}: TelegramCommunitiesStripProps) {
  if (communities.length === 0) {
    return null;
  }

  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-heading`}
      className="scroll-mt-20"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="max-w-[66ch]">
          <p
            className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2
            id={`${sectionId}-heading`}
            className="font-editorial mt-1.5 mb-0 text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]"
            style={{ color: "var(--text)" }}
          >
            {title}
          </h2>
          <p
            className="mt-1.5 mb-0 text-[13.5px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {communities.map((community) => (
          <article
            key={community.id}
            className="glass-card flex flex-col justify-between p-5 transition-colors hover:border-[var(--label)]"
            style={
              community.isPrimary
                ? {
                    borderColor: "rgba(56, 189, 248, 0.45)",
                    backgroundImage:
                      "radial-gradient(280px 180px at 90% 10%, var(--glow), transparent 72%)",
                  }
                : undefined
            }
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                  }}
                >
                  {community.isPrimary ? (
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                  ) : null}
                  {community.category}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold"
                  style={{ color: "var(--muted)" }}
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {community.memberLabel}
                </span>
              </div>

              <h3
                className="font-editorial mt-3 mb-1 text-[16px] font-semibold leading-snug"
                style={{ color: "var(--text)" }}
              >
                {community.name}
              </h3>
              <p
                className="m-0 text-[12px] font-semibold"
                style={{ color: "var(--label)" }}
              >
                {community.handle}
              </p>
              <p
                className="mt-2 mb-0 text-[13px] leading-[1.55]"
                style={{ color: "var(--muted)" }}
              >
                {community.description}
              </p>
            </div>

            <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
              <a
                href={community.inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  community.isPrimary
                    ? "btn-primary h-9 w-full text-[12.5px] no-underline"
                    : "btn-secondary h-9 w-full text-[12.5px] no-underline"
                }
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Join Telegram Channel</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
