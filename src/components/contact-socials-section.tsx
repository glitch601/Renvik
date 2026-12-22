import {
  ArrowUpRight,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Share2,
} from "lucide-react";
import {
  buildContactHref,
  type PublicContactChannel,
} from "@/lib/contact-channels";

function SocialPlatformIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: string;
  className?: string;
}) {
  const lower = platform.toLowerCase();
  if (lower.includes("telegram")) {
    return <Send className={className} aria-hidden="true" />;
  }
  if (lower.includes("whatsapp") || lower.includes("discord")) {
    return <MessageCircle className={className} aria-hidden="true" />;
  }
  return <Globe className={className} aria-hidden="true" />;
}

export function PublicContactSocialsStrip({
  channels,
  sectionId = "connect",
  eyebrow = "Official Channels & Direct Contact",
  title = "Connect With Our Team",
  subtitle = "Reach out directly by email or phone, or follow our official social channels for academy updates.",
}: {
  channels: readonly PublicContactChannel[];
  sectionId?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}) {
  if (channels.length === 0) {
    return null;
  }

  const emails = channels.filter((item) => item.kind === "EMAIL");
  const phones = channels.filter((item) => item.kind === "PHONE");
  const socials = channels.filter((item) => item.kind === "SOCIAL");
  const directContacts = [...emails, ...phones];

  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-heading`}
      className="scroll-mt-20"
    >
      <div className="max-w-[66ch]">
        <p
          className="m-0 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: "var(--label)" }}
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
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

      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {directContacts.map((item) => {
          const isEmail = item.kind === "EMAIL";
          const Icon = isEmail ? Mail : Phone;
          const href = buildContactHref(item);

          return (
            <a
              key={item.id}
              href={href}
              className="glass-card flex flex-col justify-between p-5 no-underline transition-colors hover:border-[var(--label)]"
            >
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                  }}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {isEmail ? "Email" : "Phone"}
                </span>
                <h3
                  className="font-editorial mt-3 mb-1 text-[16px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {item.label}
                </h3>
                <p
                  className="m-0 break-all text-[13.5px] font-semibold"
                  style={{ color: "var(--label)" }}
                >
                  {item.value}
                </p>
                {item.handle ? (
                  <p
                    className="mt-1.5 mb-0 text-[12.5px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.handle}
                  </p>
                ) : null}
              </div>
              <span
                className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                <Icon
                  className="h-3.5 w-3.5"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
                <span>{isEmail ? "Send Email" : "Call Now"}</span>
              </span>
            </a>
          );
        })}

        {socials.map((item) => {
          const href = buildContactHref(item);
          return (
            <a
              key={item.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card flex flex-col justify-between p-5 no-underline transition-colors hover:border-[var(--label)]"
            >
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    color: "var(--label)",
                  }}
                >
                  <SocialPlatformIcon
                    platform={item.platform}
                    className="h-3 w-3"
                  />
                  {item.platform}
                </span>
                <h3
                  className="font-editorial mt-3 mb-1 text-[16px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {item.label}
                </h3>
                {item.handle ? (
                  <p
                    className="m-0 text-[13px] font-semibold"
                    style={{ color: "var(--label)" }}
                  >
                    {item.handle}
                  </p>
                ) : null}
              </div>
              <span
                className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                <span>Open {item.platform}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function FooterContactSocialsRow({
  channels,
}: {
  channels: readonly PublicContactChannel[];
}) {
  if (channels.length === 0) {
    return null;
  }

  const direct = channels.filter(
    (item) => item.kind === "EMAIL" || item.kind === "PHONE",
  );
  const socials = channels.filter((item) => item.kind === "SOCIAL");

  return (
    <div
      className="mb-6 flex flex-col gap-3 pb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      {direct.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px]">
          {direct.map((item) => {
            const Icon = item.kind === "EMAIL" ? Mail : Phone;
            return (
              <a
                key={item.id}
                href={buildContactHref(item)}
                className="inline-flex items-center gap-1.5 font-medium no-underline hover:underline"
                style={{ color: "var(--text)" }}
              >
                <Icon
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--label)" }}
                  aria-hidden="true"
                />
                <span style={{ color: "var(--muted)" }}>{item.label}:</span>
                <span>{item.value}</span>
              </a>
            );
          })}
        </div>
      ) : null}

      {socials.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {socials.map((item) => (
            <a
              key={item.id}
              href={buildContactHref(item)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold no-underline transition-colors hover:border-[var(--label)]"
              style={{
                backgroundColor: "var(--input)",
                color: "var(--text)",
                border: "1px solid var(--line)",
              }}
            >
              <SocialPlatformIcon
                platform={item.platform}
                className="h-3.5 w-3.5"
              />
              <span>{item.label}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
