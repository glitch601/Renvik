import crypto from "node:crypto";

const CIPHER_PREFIX = "v1";
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const HEX_64_RE = /^[0-9a-fA-F]{64}$/;

export interface EncryptionKeyHealth {
  configuredDedicatedKey: boolean;
  usingAuthSecretFallback: boolean;
  ready: boolean;
}

function getRawKeyMaterial(): {
  material: string;
  dedicated: boolean;
  fallback: boolean;
} {
  const dedicated = process.env.PAYMENT_ENCRYPTION_KEY?.trim();
  if (dedicated) {
    return { material: dedicated, dedicated: true, fallback: false };
  }

  const authSecret = process.env.AUTH_SECRET?.trim();
  if (authSecret) {
    return { material: authSecret, dedicated: false, fallback: true };
  }

  if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
    return {
      material: "dev-only-payment-encryption-key-change-before-production",
      dedicated: false,
      fallback: true,
    };
  }

  throw new Error(
    "PAYMENT_ENCRYPTION_KEY (or AUTH_SECRET fallback) must be configured to encrypt/decrypt payment secrets.",
  );
}

export function getEncryptionKeyHealth(): EncryptionKeyHealth {
  const dedicated = process.env.PAYMENT_ENCRYPTION_KEY?.trim();
  if (dedicated && (HEX_64_RE.test(dedicated) || dedicated.length >= 32)) {
    return {
      configuredDedicatedKey: true,
      usingAuthSecretFallback: false,
      ready: true,
    };
  }

  const authSecret = process.env.AUTH_SECRET?.trim();
  if (authSecret && authSecret.length >= 16) {
    return {
      configuredDedicatedKey: false,
      usingAuthSecretFallback: true,
      ready: true,
    };
  }

  if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
    return {
      configuredDedicatedKey: false,
      usingAuthSecretFallback: true,
      ready: true,
    };
  }

  return {
    configuredDedicatedKey: false,
    usingAuthSecretFallback: false,
    ready: false,
  };
}

function deriveEncryptionKey(): Buffer {
  const { material, dedicated } = getRawKeyMaterial();
  const ikm =
    dedicated && HEX_64_RE.test(material)
      ? Buffer.from(material, "hex")
      : Buffer.from(material, "utf8");
  const salt = Buffer.from("the-traders-guild-payment-vault-salt-v1", "utf8");
  const info = Buffer.from("aes-256-gcm:gateway-secrets:v1", "utf8");
  const derived = crypto.hkdfSync("sha256", ikm, salt, info, 32);
  return Buffer.from(derived);
}

/**
 * Encrypts a secret value with AES-256-GCM using a fresh 12-byte IV and
 * domain-separated HKDF key, bound to `aad` (e.g. "STRIPE:secretKey") so
 * ciphertext cannot be transplanted across providers or fields.
 */
export function encryptSecret(plaintext: string, aad: string): string {
  const key = deriveEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    CIPHER_PREFIX,
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

/**
 * Decrypts a secret encrypted by `encryptSecret`, verifying both the GCM
 * authentication tag and the bound AAD string.
 */
export function decryptSecret(encoded: string, aad: string): string {
  const parts = encoded.split(":");
  if (parts.length !== 4 || parts[0] !== CIPHER_PREFIX) {
    throw new Error("Invalid encrypted secret envelope format.");
  }

  const [, ivB64, tagB64, cipherB64] = parts;
  if (!ivB64 || !tagB64 || cipherB64 === undefined) {
    throw new Error("Corrupted encrypted secret envelope.");
  }

  const iv = Buffer.from(ivB64, "base64url");
  const tag = Buffer.from(tagB64, "base64url");
  const ciphertext = Buffer.from(cipherB64, "base64url");

  if (iv.length !== IV_LENGTH || tag.length !== AUTH_TAG_LENGTH) {
    throw new Error("Invalid encrypted secret IV or authentication tag length.");
  }

  const key = deriveEncryptionKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAAD(Buffer.from(aad, "utf8"));
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/**
 * Returns a non-sensitive display hint for a saved secret (e.g. `sk_live_••••9a4f`).
 */
export function maskSecretHint(plaintext: string): string {
  const trimmed = plaintext.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 6) {
    return "••••••";
  }

  const knownPrefixes = ["sk_live_", "sk_test_", "rk_live_", "rk_test_", "whsec_"];
  for (const prefix of knownPrefixes) {
    if (trimmed.startsWith(prefix) && trimmed.length > prefix.length + 4) {
      return `${prefix}••••${trimmed.slice(-4)}`;
    }
  }

  return `••••${trimmed.slice(-4)}`;
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (!/^[0-9a-fA-F]+$/.test(a) || !/^[0-9a-fA-F]+$/.test(b)) {
    return false;
  }
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generatePaymentReference(): string {
  const now = new Date();
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TTG-${ym}-${randomPart}`;
}

function ipv4ToInt(ip: string): number | null {
  const cleaned = ip.trim().replace(/^::ffff:/i, "");
  const parts = cleaned.split(".");
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    result = ((result << 8) | octet) >>> 0;
  }
  return result >>> 0;
}

export function isIpInCidr(ip: string, cidr: string): boolean {
  const [range, bitsStr] = cidr.split("/");
  if (!range || !bitsStr) return false;
  const bits = Number(bitsStr);
  if (!Number.isInteger(bits) || bits < 0 || bits > 32) return false;

  const ipInt = ipv4ToInt(ip);
  const rangeInt = ipv4ToInt(range);
  if (ipInt === null || rangeInt === null) return false;

  if (bits === 0) return true;
  const mask = (~((1 << (32 - bits)) - 1)) >>> 0;
  return (ipInt & mask) === (rangeInt & mask);
}
