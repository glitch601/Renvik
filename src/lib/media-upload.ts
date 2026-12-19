export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_UPLOAD_FILES_PER_REQUEST = 10;
export const MAX_EVENT_GALLERY_IMAGES = 12;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const ACCEPTED_IMAGE_INPUT = "image/jpeg,image/png,image/webp,image/gif";

const SAFE_LOCAL_IMAGE_RE = /^\/images\/[A-Za-z0-9_\-./ ]+\.(jpg|jpeg|png|webp|gif)$/i;
const UPLOADED_MEDIA_URL_RE = /^\/api\/media\/[A-Za-z0-9_-]{8,40}$/;

const MIME_TO_EXT: Record<AllowedImageMimeType, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function isAllowedImageMimeType(
  value: string,
): value is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(value);
}

export function isUploadedMediaUrl(url: string): boolean {
  return UPLOADED_MEDIA_URL_RE.test(url.trim());
}

export function isSafeEventImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes("..")) return false;
  return SAFE_LOCAL_IMAGE_RE.test(trimmed) || UPLOADED_MEDIA_URL_RE.test(trimmed);
}

/**
 * Verifies image file headers via magic bytes so non-image payloads
 * (or SVGs containing scripts) cannot bypass content-type checks.
 */
export function detectImageMimeType(
  bytes: Uint8Array,
): AllowedImageMimeType | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function sanitizeUploadFilename(
  originalName: string,
  mimeType: AllowedImageMimeType,
): string {
  const baseOnly = originalName.split(/[/\\]/).pop() || "event-image";
  const withoutExt = baseOnly.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return `${cleaned || "event-image"}${MIME_TO_EXT[mimeType]}`;
}

export function buildEventPhotoList(
  coverUrl: string,
  galleryImages?: readonly string[] | null,
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  const pushUnique = (url: string | undefined | null) => {
    const trimmed = url?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    ordered.push(trimmed);
  };

  pushUnique(coverUrl);
  if (galleryImages) {
    for (const img of galleryImages) {
      pushUnique(img);
    }
  }

  return ordered;
}
