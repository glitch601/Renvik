"use client";

export const CLIENT_CLASS_PREFS_COOKIE = "ta_class_prefs";
export const CLIENT_RETURN_TO_COOKIE = "ta_return_to";

export interface ClientClassPrefs {
  activeCategory: string;
  activeTab: "all" | "course" | "webinars";
  lastLessonId: string | null;
  webinarFilter: "all" | "live" | "replay";
}

function getCookieSecurityFlags(): string {
  if (typeof window === "undefined") return "Path=/; SameSite=Lax";
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  return `Path=/; SameSite=Lax${secure}`;
}

export function writeClientClassPrefsCookie(prefs: ClientClassPrefs): void {
  if (typeof document === "undefined") return;
  try {
    const value = encodeURIComponent(JSON.stringify(prefs));
    const maxAge = 30 * 24 * 60 * 60; // 30 days
    document.cookie = `${CLIENT_CLASS_PREFS_COOKIE}=${value}; Max-Age=${maxAge}; ${getCookieSecurityFlags()}`;
  } catch {
    // Non-fatal if cookies are disabled by browser
  }
}

export function writeReturnToCookie(path: string): void {
  if (typeof document === "undefined") return;
  try {
    const value = encodeURIComponent(path);
    const maxAge = 15 * 60; // 15 minutes
    document.cookie = `${CLIENT_RETURN_TO_COOKIE}=${value}; Max-Age=${maxAge}; ${getCookieSecurityFlags()}`;
  } catch {
    // Non-fatal
  }
}

export function readClientCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.startsWith(prefix)) {
      try {
        return decodeURIComponent(part.slice(prefix.length));
      } catch {
        return part.slice(prefix.length);
      }
    }
  }
  return null;
}

export function deleteClientCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; Max-Age=0; ${getCookieSecurityFlags()}`;
}
