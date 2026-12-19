export const CONTACT_CHANNEL_KINDS = ["SOCIAL", "EMAIL", "PHONE"] as const;

export type ContactChannelKind = (typeof CONTACT_CHANNEL_KINDS)[number];

export const SOCIAL_PLATFORM_OPTIONS = [
  "WhatsApp",
  "Instagram",
  "X (Twitter)",
  "YouTube",
  "TikTok",
  "Facebook",
  "LinkedIn",
  "Telegram",
  "Discord",
  "Website",
] as const;

export type SocialPlatformOption = (typeof SOCIAL_PLATFORM_OPTIONS)[number];

export interface PublicContactChannel {
  id: string;
  kind: ContactChannelKind;
  platform: string;
  label: string;
  value: string;
  handle: string | null;
  sortOrder: number;
}

export function normalizeContactKind(kind: string): ContactChannelKind {
  if (kind === "EMAIL" || kind === "PHONE" || kind === "SOCIAL") {
    return kind;
  }
  return "SOCIAL";
}

export function formatTelHref(phone: string): string {
  const trimmed = phone.trim();
  const hasLeadingPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return `tel:${hasLeadingPlus ? "+" : ""}${digits}`;
}

export function buildContactHref(channel: {
  kind: ContactChannelKind;
  value: string;
}): string {
  if (channel.kind === "EMAIL") {
    return `mailto:${channel.value.trim()}`;
  }
  if (channel.kind === "PHONE") {
    return formatTelHref(channel.value);
  }
  return channel.value.trim();
}
