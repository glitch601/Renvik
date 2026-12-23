import crypto from "node:crypto";
import { consumeSingleUseNonce } from "@/lib/rate-limit";
import { derivePurposeKey } from "@/lib/security-secrets";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const TOTP_STEP_SECONDS = 30;
const TOTP_DIGITS = 6;
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function base32Encode(buffer: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32Decode(encoded: string): Buffer {
  const cleaned = encoded.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) {
      throw new Error("Invalid Base32 TOTP secret.");
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20));
}

export function formatTotpSecretGroups(secret: string): string {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

export function buildTotpOtpAuthUri(params: {
  secret: string;
  email: string;
  issuer: string;
}): string {
  const issuer = params.issuer.trim() || "The Trader's Guild";
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(params.email)}`;
  const query = new URLSearchParams({
    secret: params.secret,
    issuer,
    algorithm: "SHA1",
    digits: String(TOTP_DIGITS),
    period: String(TOTP_STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${query.toString()}`;
}

export function computeHotpCode(secretBase32: string, counter: number): string {
  const key = base32Decode(secretBase32);
  const counterBuf = Buffer.alloc(8);
  const high = Math.floor(counter / 0x1_0000_0000);
  const low = counter >>> 0;
  counterBuf.writeUInt32BE(high, 0);
  counterBuf.writeUInt32BE(low, 4);

  const hmac = crypto.createHmac("sha1", key).update(counterBuf).digest();
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const binary =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);

  const otp = binary % 10 ** TOTP_DIGITS;
  return String(otp).padStart(TOTP_DIGITS, "0");
}

function timingSafeCodeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a 6-digit RFC 6238 TOTP code (±1 30s step clock skew tolerance)
 * and atomically blocks replay of the same counter window for this user.
 */
export async function verifyAndConsumeTotpCode(params: {
  userId: string;
  secretBase32: string;
  code: string;
  nowMs?: number;
  windowSteps?: number;
}): Promise<boolean> {
  const normalized = params.code.trim();
  if (!/^\d{6}$/.test(normalized)) return false;

  const nowMs = params.nowMs ?? Date.now();
  const currentCounter = Math.floor(nowMs / 1000 / TOTP_STEP_SECONDS);
  const windowSteps = params.windowSteps ?? 1;

  let matchedCounter: number | null = null;
  for (let delta = -windowSteps; delta <= windowSteps; delta += 1) {
    const counter = currentCounter + delta;
    if (counter < 0) continue;
    const expected = computeHotpCode(params.secretBase32, counter);
    if (timingSafeCodeMatch(normalized, expected)) {
      matchedCounter = counter;
      break;
    }
  }

  if (matchedCounter === null) {
    return false;
  }

  // Single-use enforcement for this (userId, timeStep) across the full tolerance window
  const ttlSeconds = (windowSteps * 2 + 2) * TOTP_STEP_SECONDS;
  return consumeSingleUseNonce(
    "admin-totp-step",
    `${params.userId}:${matchedCounter}`,
    ttlSeconds,
  );
}

export function encryptTotpSecret(secretBase32: string, userId: string): string {
  const key = derivePurposeKey("admin-totp-vault");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv, {
    authTagLength: 16,
  });
  cipher.setAAD(Buffer.from(`admin-totp:${userId}`, "utf8"));
  const encrypted = Buffer.concat([
    cipher.update(secretBase32, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

export function decryptTotpSecret(encoded: string, userId: string): string {
  const parts = encoded.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted TOTP secret envelope.");
  }
  const [, ivB64, tagB64, cipherB64] = parts;
  if (!ivB64 || !tagB64 || cipherB64 === undefined) {
    throw new Error("Malformed encrypted TOTP secret envelope.");
  }

  const iv = Buffer.from(ivB64, "base64url");
  const tag = Buffer.from(tagB64, "base64url");
  const ciphertext = Buffer.from(cipherB64, "base64url");
  if (iv.length !== 12 || tag.length !== 16) {
    throw new Error("Invalid TOTP cipher IV or auth tag length.");
  }

  const key = derivePurposeKey("admin-totp-vault");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv, {
    authTagLength: 16,
  });
  decipher.setAAD(Buffer.from(`admin-totp:${userId}`, "utf8"));
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hashAdminRecoveryCode(userId: string, rawCode: string): string {
  const normalized = rawCode
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return crypto
    .createHmac("sha256", derivePurposeKey("admin-recovery-codes"))
    .update(`${userId}:${normalized}`)
    .digest("hex");
}

export function generateAdminRecoveryCodes(
  userId: string,
  count = 8,
): { plaintextCodes: string[]; codeHashes: string[] } {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const plaintextCodes: string[] = [];
  const codeHashes: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const bytes = crypto.randomBytes(12);
    let chars = "";
    for (const b of bytes) {
      chars += alphabet[b % alphabet.length];
    }
    const formatted = `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
    plaintextCodes.push(formatted);
    codeHashes.push(hashAdminRecoveryCode(userId, formatted));
  }

  return { plaintextCodes, codeHashes };
}

export function findMatchingRecoveryCodeIndex(
  userId: string,
  rawCode: string,
  storedHashes: readonly string[],
): number {
  const cleaned = rawCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length < 10 || cleaned.length > 16) return -1;

  const candidateHex = hashAdminRecoveryCode(userId, cleaned);
  const candidateBuf = Buffer.from(candidateHex, "hex");

  let matchedIdx = -1;
  for (let i = 0; i < storedHashes.length; i += 1) {
    const storedHex = storedHashes[i];
    if (!storedHex || !/^[0-9a-f]{64}$/i.test(storedHex)) continue;
    const storedBuf = Buffer.from(storedHex, "hex");
    if (
      storedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(storedBuf, candidateBuf)
    ) {
      matchedIdx = i;
    }
  }
  return matchedIdx;
}

export interface Admin2faChallengePayload {
  jti: string;
  userId: string;
  mode: "verify" | "enroll";
  pendingEncryptedSecret?: string;
  exp: number;
}

export function createAdmin2faChallengeToken(params: {
  userId: string;
  mode: "verify" | "enroll";
  pendingEncryptedSecret?: string;
}): string {
  const payload: Admin2faChallengePayload = {
    jti: crypto.randomBytes(16).toString("hex"),
    userId: params.userId,
    mode: params.mode,
    ...(params.pendingEncryptedSecret
      ? { pendingEncryptedSecret: params.pendingEncryptedSecret }
      : {}),
    exp: Date.now() + CHALLENGE_TTL_MS,
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", derivePurposeKey("admin-2fa-challenge"))
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdmin2faChallengeToken(
  token: string,
): Admin2faChallengePayload | null {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", derivePurposeKey("admin-2fa-challenge"))
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<Admin2faChallengePayload>;
    if (
      !parsed ||
      typeof parsed.jti !== "string" ||
      !/^[0-9a-f]{32}$/i.test(parsed.jti) ||
      typeof parsed.userId !== "string" ||
      !parsed.userId ||
      (parsed.mode !== "verify" && parsed.mode !== "enroll") ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    if (parsed.mode === "enroll" && !parsed.pendingEncryptedSecret) {
      return null;
    }
    return parsed as Admin2faChallengePayload;
  } catch {
    return null;
  }
}

export async function consumeAdmin2faChallengeJti(jti: string): Promise<boolean> {
  return consumeSingleUseNonce("admin-2fa-challenge", jti, 10 * 60);
}
