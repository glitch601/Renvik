import crypto from "node:crypto";

const WEAK_PLACEHOLDER_RE =
  /^(replace-with|changeme|dev-only|secret|password|123456|example)/i;

function isDevOrTest(): boolean {
  return (
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
  );
}

/**
 * Returns validated master AUTH_SECRET material.
 * Fails closed in production if missing, shorter than 32 chars, or left as a placeholder.
 */
export function getRequiredAuthSecret(): string {
  const raw = process.env.AUTH_SECRET?.trim() ?? "";

  if (raw.length >= 32 && !WEAK_PLACEHOLDER_RE.test(raw)) {
    return raw;
  }

  if (isDevOrTest()) {
    return raw || "dev-only-master-auth-secret-do-not-use-in-production-32ch";
  }

  throw new Error(
    "AUTH_SECRET must be configured with at least 32 random characters in production.",
  );
}

/**
 * Derives a domain-separated 256-bit key from AUTH_SECRET via HKDF-SHA256
 * so cookies, OTP sign-in proofs, rate-limit hashes, and 2FA challenges never share raw keys.
 */
export function derivePurposeKey(purpose: string): Buffer {
  const master = getRequiredAuthSecret();
  const salt = Buffer.from("the-traders-guild:security-hkdf-salt:v1", "utf8");
  const info = Buffer.from(`ttg:${purpose}:v1`, "utf8");
  return Buffer.from(crypto.hkdfSync("sha256", master, salt, info, 32));
}

export function derivePurposeHexKey(purpose: string): string {
  return derivePurposeKey(purpose).toString("hex");
}
