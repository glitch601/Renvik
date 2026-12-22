import { z } from "zod";
import {
  isSafeEventImageUrl,
  MAX_EVENT_GALLERY_IMAGES,
} from "@/lib/media-upload";
import {
  CONTACT_CHANNEL_KINDS,
  type ContactChannelKind,
} from "@/lib/contact-channels";
import { emailSchema, sanitizePlainText, signInPasswordSchema } from "@/lib/validators";

const TELEGRAM_URL_RE = /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_+/\-?=&]+$/i;
const SAFE_PATH_OR_HTTPS_RE = /^(\/[A-Za-z0-9_\-./#?=&%]*|https:\/\/[^\s]+)$/i;
const HTTPS_URL_RE = /^https:\/\/[^\s]+$/i;
const PHONE_NUMBER_RE = /^[+0-9()\-\s.]{7,24}$/;

function isValidHttpsUrl(value: string): boolean {
  if (!HTTPS_URL_RE.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidPhoneNumber(value: string): boolean {
  if (!PHONE_NUMBER_RE.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 16;
}

export function slugify(input: string): string {
  const base = sanitizePlainText(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `item-${Date.now()}`;
}

export const telegramUrlSchema = z
  .string()
  .trim()
  .max(240, "Telegram link must be 240 characters or fewer.")
  .refine((val) => TELEGRAM_URL_RE.test(val), {
    message: "Please enter a valid Telegram link starting with https://t.me/",
  });

const optionalTelegramUrlSchema = z
  .string()
  .trim()
  .max(240)
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine((val) => val === null || TELEGRAM_URL_RE.test(val), {
    message: "Telegram link must start with https://t.me/",
  });

const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(240)
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine((val) => val === null || SAFE_PATH_OR_HTTPS_RE.test(val), {
    message: "Link must be an internal path (e.g. /events) or https:// URL.",
  });

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(240)
  .refine((val) => isSafeEventImageUrl(val), {
    message: "Image must be a valid preset (/images/...) or uploaded asset.",
  });

export const adminLoginSchema = z.strictObject({
  email: emailSchema,
  password: signInPasswordSchema,
});

export const telegramCommunityCreateSchema = z.strictObject({
  name: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2, "Community name is required.").max(80)),
  handle: z
    .string()
    .transform((v) => sanitizePlainText(v))
    .pipe(z.string().min(2, "Telegram handle is required.").max(64)),
  inviteUrl: telegramUrlSchema,
  description: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(8, "Please provide a brief description.").max(280)),
  category: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(50))
    .default("General Community"),
  memberLabel: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(40))
    .default("Active Community"),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const telegramCommunityUpdateSchema = telegramCommunityCreateSchema.partial();

export const managedEventCreateSchema = z.strictObject({
  title: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(3, "Event title is required.").max(120)),
  category: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(50))
    .default("Global Hybrid Summit"),
  badge: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(50))
    .default("Upcoming Event"),
  schedule: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(3, "Schedule is required.").max(100)),
  venue: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2, "Venue or format is required.").max(120)),
  attendance: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(60))
    .default("Open Registration"),
  summary: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(10, "Please provide an event summary.").max(500)),
  imageUrl: safeImageUrlSchema.default("/images/events/session-workshop.jpg"),
  galleryImages: z
    .array(safeImageUrlSchema)
    .max(
      MAX_EVENT_GALLERY_IMAGES,
      `You can attach up to ${MAX_EVENT_GALLERY_IMAGES} additional event images.`,
    )
    .default([])
    .transform((urls) => Array.from(new Set(urls))),
  telegramUrl: optionalTelegramUrlSchema,
  registrationUrl: optionalSafeUrlSchema,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const managedEventUpdateSchema = managedEventCreateSchema.partial();

export const managedCourseCreateSchema = z.strictObject({
  title: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(3, "Course title is required.").max(120)),
  code: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .pipe(z.string().min(2).max(20))
    .default("TRK-101"),
  category: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(50))
    .default("Specialization"),
  level: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(30))
    .default("Beginner"),
  duration: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(40))
    .default("4 Weeks"),
  format: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(60))
    .default("Online + Live Q&A"),
  summary: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(10, "Please provide a course summary.").max(500)),
  outcomes: z
    .string()
    .max(1000)
    .default("")
    .transform((val) =>
      val
        .split("\n")
        .map((line) => sanitizePlainText(line))
        .filter(Boolean)
        .join("\n"),
    ),
  imageUrl: safeImageUrlSchema.default("/images/programs/foundations-chart-study.jpg"),
  targetUrl: z
    .string()
    .trim()
    .max(240)
    .default("/classes")
    .refine((val) => SAFE_PATH_OR_HTTPS_RE.test(val), {
      message: "Course link must be an internal path (e.g. /classes) or https:// URL.",
    }),
  telegramUrl: optionalTelegramUrlSchema,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  productKind: z.enum(["COURSE", "MENTORSHIP"]).default("COURSE"),
  isPaid: z.boolean().default(false),
  priceUsdCents: z.number().int().min(0).max(500_000_00).default(0),
  priceKes: z.number().int().min(0).max(50_000_000).optional().nullable(),
  billingInterval: z.enum(["ONE_TIME", "MONTHLY", "QUARTERLY"]).default("ONE_TIME"),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const managedCourseUpdateSchema = managedCourseCreateSchema.partial();

export const systemSettingUpdateSchema = z.strictObject({
  dashboardHeadline: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(5).max(140)),
  dashboardSubheadline: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(10).max(320)),
  announcementEnabled: z.boolean(),
  announcementText: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(4).max(260)),
  announcementLink: optionalSafeUrlSchema,
  admissionsOpen: z.boolean(),
  primaryTelegramUrl: z
    .string()
    .trim()
    .max(240, "Telegram link must be 240 characters or fewer.")
    .refine((val) => val === "" || TELEGRAM_URL_RE.test(val), {
      message: "Enter a valid Telegram link starting with https://t.me/ or leave blank.",
    }),
  supportContact: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().max(120)),
});

export const contactChannelCreateSchema = z
  .strictObject({
    kind: z.enum(CONTACT_CHANNEL_KINDS),
    platform: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, "Platform is required.").max(40)),
    label: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, "Label is required.").max(80)),
    value: z.string().trim().min(3, "Contact value is required.").max(260),
    handle: z
      .string()
      .trim()
      .max(80)
      .optional()
      .nullable()
      .transform((val) => {
        if (!val) return null;
        const clean = sanitizePlainText(val);
        return clean.length > 0 ? clean : null;
      }),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(999).default(10),
  })
  .superRefine((data, ctx) => {
    const kind: ContactChannelKind = data.kind;
    if (kind === "EMAIL") {
      const check = emailSchema.safeParse(data.value);
      if (!check.success) {
        ctx.addIssue({
          code: "custom",
          path: ["value"],
          message: "Please enter a valid email address (e.g. info@domain.com).",
        });
      }
      return;
    }

    if (kind === "PHONE") {
      if (!isValidPhoneNumber(data.value)) {
        ctx.addIssue({
          code: "custom",
          path: ["value"],
          message: "Please enter a valid phone number (e.g. +254 700 123 456).",
        });
      }
      return;
    }

    if (!isValidHttpsUrl(data.value)) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "Social links must be a valid URL starting with https://",
      });
    }
  })
  .transform((data) => ({
    ...data,
    platform:
      data.kind === "EMAIL"
        ? "Email"
        : data.kind === "PHONE"
          ? "Phone"
          : data.platform,
    value:
      data.kind === "EMAIL"
        ? data.value.trim().toLowerCase()
        : data.kind === "PHONE"
          ? sanitizePlainText(data.value)
          : data.value.trim(),
  }));

export const contactChannelPatchSchema = z.strictObject({
  kind: z.enum(CONTACT_CHANNEL_KINDS).optional(),
  platform: z.string().optional(),
  label: z.string().optional(),
  value: z.string().optional(),
  handle: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const adminUserUpdateSchema = z.strictObject({
  role: z.enum(["USER", "ADMIN"]).optional(),
  revokeSessions: z.boolean().optional(),
});
