import { z } from "zod";
import {
  isSafeEventImageUrl,
  MAX_EVENT_GALLERY_IMAGES,
} from "@/lib/media-upload";
import { emailSchema, sanitizePlainText, signInPasswordSchema } from "@/lib/validators";

const TELEGRAM_URL_RE = /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_+/\-?=&]+$/i;
const SAFE_PATH_OR_HTTPS_RE = /^(\/[A-Za-z0-9_\-./#?=&%]*|https:\/\/[^\s]+)$/i;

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
    .default("Nairobi In-Person"),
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
  primaryTelegramUrl: telegramUrlSchema,
  supportContact: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(3).max(120)),
});

export const adminUserUpdateSchema = z.strictObject({
  role: z.enum(["USER", "ADMIN"]).optional(),
  revokeSessions: z.boolean().optional(),
});
