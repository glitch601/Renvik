import crypto from "node:crypto";
import net from "node:net";
import { Redis } from "@upstash/redis";
import { derivePurposeKey } from "@/lib/security-secrets";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  message?: string;
}

const DAILY_GLOBAL_SIGNUP_LIMIT = 100;
const DAILY_IP_SIGNUP_LIMIT = 5;
const LOGIN_FAIL_LIMIT = 5;
const LOGIN_ACCOUNT_FAIL_LIMIT = 8;
const LOGIN_IP_SPRAY_LIMIT = 15;
const LOGIN_FAIL_WINDOW_SECONDS = 15 * 60; // 15 minutes
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const OTP_HOURLY_LIMIT = 5;
const OTP_IP_HOURLY_LIMIT = 10;
const OTP_HOURLY_WINDOW_SECONDS = 60 * 60; // 1 hour
const MPESA_PHONE_HOURLY_LIMIT = 3;
const MPESA_PHONE_DAILY_LIMIT = 6;
const MPESA_IP_HOURLY_LIMIT = 6;
const MPESA_GLOBAL_DAILY_LIMIT = 150;

interface MemoryBucket {
  count: number;
  expiresAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  rateLimitMemoryStore: Map<string, MemoryBucket> | undefined;
  upstashRedisClient: Redis | null | undefined;
};

function getMemoryStore(): Map<string, MemoryBucket> {
  if (!globalForRateLimit.rateLimitMemoryStore) {
    globalForRateLimit.rateLimitMemoryStore = new Map();
  }
  return globalForRateLimit.rateLimitMemoryStore;
}

function getRedisClient(): Redis | null {
  if (globalForRateLimit.upstashRedisClient !== undefined) {
    return globalForRateLimit.upstashRedisClient;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (url && token) {
    globalForRateLimit.upstashRedisClient = new Redis({ url, token });
    return globalForRateLimit.upstashRedisClient;
  }

  globalForRateLimit.upstashRedisClient = null;
  return null;
}

function ensureRateLimitBackend(): Redis | "memory" {
  const redis = getRedisClient();
  if (redis) {
    return redis;
  }
  if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
    return "memory";
  }
  throw new Error(
    "Upstash Redis credentials (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) are required for rate limiting in production.",
  );
}

/**
 * Returns the current date string (YYYY-MM-DD) in Africa/Nairobi (UTC+3)
 * and the number of seconds remaining until 00:00 Africa/Nairobi.
 */
export function getNairobiDayWindow(now: Date = new Date()): {
  dayKey: string;
  secondsUntilReset: number;
} {
  const nairobiOffsetMs = 3 * 60 * 60 * 1000;
  const shifted = new Date(now.getTime() + nairobiOffsetMs);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  const dayKey = `${year}-${month}-${day}`;

  const nextMidnightShiftedMs = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() + 1,
    0,
    0,
    0,
  );
  const nextMidnightUtcMs = nextMidnightShiftedMs - nairobiOffsetMs;
  const secondsUntilReset = Math.max(
    1,
    Math.ceil((nextMidnightUtcMs - now.getTime()) / 1000),
  );

  return { dayKey, secondsUntilReset };
}

function normalizeValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let candidate = raw.trim();
  if (!candidate) return null;

  const ipv4WithPort = candidate.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (ipv4WithPort?.[1]) {
    candidate = ipv4WithPort[1];
  } else if (candidate.startsWith("[") && candidate.includes("]")) {
    candidate = candidate.slice(1, candidate.indexOf("]"));
  }

  candidate = candidate.replace(/^::ffff:/i, "");
  return net.isIP(candidate) !== 0 ? candidate : null;
}

function getTrustedProxyHops(): number {
  const raw = process.env.TRUSTED_PROXY_HOPS?.trim();
  if (raw !== undefined && raw !== "") {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 10) {
      return parsed;
    }
  }
  return 1;
}

/**
 * Extracts the client IP without trusting client-spoofable leftmost X-Forwarded-For values.
 * - Uses an explicit edge-verified header when TRUSTED_IP_HEADER is set (e.g. cf-connecting-ip),
 *   or x-vercel-forwarded-for when running on Vercel.
 * - Otherwise selects the rightmost untrusted hop from X-Forwarded-For based on TRUSTED_PROXY_HOPS
 *   (default 1 reverse-proxy hop). If TRUSTED_PROXY_HOPS=0, X-Forwarded-For is ignored completely.
 */
export function extractClientIp(headers: Headers): string {
  const configuredHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (configuredHeader) {
    const val = headers.get(configuredHeader)?.split(",")[0]?.trim();
    const valid = normalizeValidIp(val);
    if (valid) return valid;
  }

  if (process.env.VERCEL === "1") {
    const vercelIp = normalizeValidIp(
      headers.get("x-vercel-forwarded-for")?.split(",")[0],
    );
    if (vercelIp) return vercelIp;
  }

  const hops = getTrustedProxyHops();
  if (hops > 0) {
    const forwardedFor = headers.get("x-forwarded-for");
    if (forwardedFor) {
      const parts = forwardedFor
        .split(",")
        .map((part) => normalizeValidIp(part))
        .filter((ip): ip is string => ip !== null);
      if (parts.length > 0) {
        const index = Math.max(0, parts.length - hops);
        const selected = parts[index];
        if (selected) return selected;
      }
    }

    const realIp = normalizeValidIp(headers.get("x-real-ip"));
    if (realIp) return realIp;
  }

  return process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1";
}

export function hashIdentifier(value: string): string {
  return crypto
    .createHmac("sha256", derivePurposeKey("rate-limit-identifier-hmac"))
    .update(value)
    .digest("hex")
    .slice(0, 32);
}

/**
 * Atomically consumes a single-use nonce (returns true on first use, false on replay).
 */
export async function consumeSingleUseNonce(
  namespace: string,
  nonce: string,
  ttlSeconds: number,
): Promise<boolean> {
  const key = `nonce:${namespace}:${hashIdentifier(nonce)}`;
  const backend = ensureRateLimitBackend();

  if (backend === "memory") {
    const store = getMemoryStore();
    const now = Date.now();
    const existing = store.get(key);
    if (existing && existing.expiresAt > now) {
      return false;
    }
    store.set(key, { count: 1, expiresAt: now + ttlSeconds * 1000 });
    return true;
  }

  const res = await backend.set(key, 1, { nx: true, ex: ttlSeconds });
  return res === "OK";
}

async function incrementCounter(
  key: string,
  ttlSeconds: number,
): Promise<{ count: number; ttl: number }> {
  const backend = ensureRateLimitBackend();

  if (backend === "memory") {
    const store = getMemoryStore();
    const now = Date.now();
    const existing = store.get(key);
    if (!existing || existing.expiresAt <= now) {
      const expiresAt = now + ttlSeconds * 1000;
      store.set(key, { count: 1, expiresAt });
      return { count: 1, ttl: ttlSeconds };
    }
    existing.count += 1;
    const ttl = Math.max(1, Math.ceil((existing.expiresAt - now) / 1000));
    return { count: existing.count, ttl };
  }

  const count = await backend.incr(key);
  let ttl = await backend.ttl(key);
  if (count === 1 || ttl < 0) {
    await backend.expire(key, ttlSeconds);
    ttl = ttlSeconds;
  }
  return { count, ttl: Math.max(1, ttl) };
}

async function getCounter(key: string): Promise<{ count: number; ttl: number }> {
  const backend = ensureRateLimitBackend();

  if (backend === "memory") {
    const store = getMemoryStore();
    const now = Date.now();
    const existing = store.get(key);
    if (!existing || existing.expiresAt <= now) {
      if (existing) store.delete(key);
      return { count: 0, ttl: 0 };
    }
    return {
      count: existing.count,
      ttl: Math.max(1, Math.ceil((existing.expiresAt - now) / 1000)),
    };
  }

  const [rawCount, rawTtl] = await Promise.all([
    backend.get<number>(key),
    backend.ttl(key),
  ]);
  const count = typeof rawCount === "number" ? rawCount : Number(rawCount ?? 0);
  const ttl = rawTtl > 0 ? rawTtl : 0;
  return { count: Number.isFinite(count) ? count : 0, ttl };
}

async function deleteKey(key: string): Promise<void> {
  const backend = ensureRateLimitBackend();
  if (backend === "memory") {
    getMemoryStore().delete(key);
    return;
  }
  await backend.del(key);
}

/**
 * Checks if daily global (100/day) and per-IP (5/day) sign-up limits allow a new sign-up.
 * Does not increment until `consumeSignupLimits` is called when creating or updating an unverified user.
 */
export async function checkSignupLimits(ip: string): Promise<RateLimitResult> {
  const { dayKey, secondsUntilReset } = getNairobiDayWindow();
  const ipKey = `rl:signup:ip:${dayKey}:${hashIdentifier(ip)}`;
  const globalKey = `rl:signup:global:${dayKey}`;

  const [globalState, ipState] = await Promise.all([
    getCounter(globalKey),
    getCounter(ipKey),
  ]);

  if (globalState.count >= DAILY_GLOBAL_SIGNUP_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: globalState.ttl || secondsUntilReset,
      message: "Registrations are full for today, please come back tomorrow.",
    };
  }

  if (ipState.count >= DAILY_IP_SIGNUP_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ipState.ttl || secondsUntilReset,
      message:
        "Too many sign-up attempts from this network today. Please try again tomorrow.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(
      DAILY_GLOBAL_SIGNUP_LIMIT - globalState.count,
      DAILY_IP_SIGNUP_LIMIT - ipState.count,
    ),
    retryAfterSeconds: 0,
  };
}

/**
 * Atomically consumes 1 slot from both per-IP and global daily sign-up counters.
 * Checks limits after increment so concurrent requests cannot exceed the cap.
 */
export async function consumeSignupLimits(
  ip: string,
): Promise<RateLimitResult> {
  const { dayKey, secondsUntilReset } = getNairobiDayWindow();
  const ipKey = `rl:signup:ip:${dayKey}:${hashIdentifier(ip)}`;
  const globalKey = `rl:signup:global:${dayKey}`;

  const ipRes = await incrementCounter(ipKey, secondsUntilReset);
  if (ipRes.count > DAILY_IP_SIGNUP_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ipRes.ttl,
      message:
        "Too many sign-up attempts from this network today. Please try again tomorrow.",
    };
  }

  const globalRes = await incrementCounter(globalKey, secondsUntilReset);
  if (globalRes.count > DAILY_GLOBAL_SIGNUP_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: globalRes.ttl,
      message: "Registrations are full for today, please come back tomorrow.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(
      DAILY_GLOBAL_SIGNUP_LIMIT - globalRes.count,
      DAILY_IP_SIGNUP_LIMIT - ipRes.count,
    ),
    retryAfterSeconds: 0,
  };
}

export async function checkLoginRateLimit(
  ip: string,
  email: string,
): Promise<RateLimitResult> {
  const normalizedEmail = email.toLowerCase();
  const pairKey = `rl:login:fail:${hashIdentifier(`${ip}:${normalizedEmail}`)}`;
  const accountKey = `rl:login:acct:${hashIdentifier(normalizedEmail)}`;
  const ipKey = `rl:login:ip:${hashIdentifier(ip)}`;

  const [pairState, accountState, ipState] = await Promise.all([
    getCounter(pairKey),
    getCounter(accountKey),
    getCounter(ipKey),
  ]);

  if (
    pairState.count >= LOGIN_FAIL_LIMIT ||
    accountState.count >= LOGIN_ACCOUNT_FAIL_LIMIT ||
    ipState.count >= LOGIN_IP_SPRAY_LIMIT
  ) {
    const retryAfter = Math.max(
      pairState.count >= LOGIN_FAIL_LIMIT ? pairState.ttl : 0,
      accountState.count >= LOGIN_ACCOUNT_FAIL_LIMIT ? accountState.ttl : 0,
      ipState.count >= LOGIN_IP_SPRAY_LIMIT ? ipState.ttl : 0,
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: retryAfter || LOGIN_FAIL_WINDOW_SECONDS,
      message:
        "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(
      LOGIN_FAIL_LIMIT - pairState.count,
      LOGIN_ACCOUNT_FAIL_LIMIT - accountState.count,
      LOGIN_IP_SPRAY_LIMIT - ipState.count,
    ),
    retryAfterSeconds: 0,
  };
}

export async function recordFailedLogin(
  ip: string,
  email: string,
): Promise<RateLimitResult> {
  const normalizedEmail = email.toLowerCase();
  const pairKey = `rl:login:fail:${hashIdentifier(`${ip}:${normalizedEmail}`)}`;
  const accountKey = `rl:login:acct:${hashIdentifier(normalizedEmail)}`;
  const ipKey = `rl:login:ip:${hashIdentifier(ip)}`;

  const [pairRes, accountRes, ipRes] = await Promise.all([
    incrementCounter(pairKey, LOGIN_FAIL_WINDOW_SECONDS),
    incrementCounter(accountKey, LOGIN_FAIL_WINDOW_SECONDS),
    incrementCounter(ipKey, LOGIN_FAIL_WINDOW_SECONDS),
  ]);

  if (
    pairRes.count >= LOGIN_FAIL_LIMIT ||
    accountRes.count >= LOGIN_ACCOUNT_FAIL_LIMIT ||
    ipRes.count >= LOGIN_IP_SPRAY_LIMIT
  ) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(pairRes.ttl, accountRes.ttl, ipRes.ttl),
      message:
        "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(
      LOGIN_FAIL_LIMIT - pairRes.count,
      LOGIN_ACCOUNT_FAIL_LIMIT - accountRes.count,
      LOGIN_IP_SPRAY_LIMIT - ipRes.count,
    ),
    retryAfterSeconds: 0,
  };
}

export async function clearFailedLogins(
  ip: string,
  email: string,
): Promise<void> {
  const normalizedEmail = email.toLowerCase();
  await Promise.all([
    deleteKey(`rl:login:fail:${hashIdentifier(`${ip}:${normalizedEmail}`)}`),
    deleteKey(`rl:login:acct:${hashIdentifier(normalizedEmail)}`),
  ]);
}

export async function consumeOtpSendLimit(
  email: string,
): Promise<RateLimitResult> {
  const emailHash = hashIdentifier(email.toLowerCase());
  const cooldownKey = `rl:otp:cooldown:${emailHash}`;
  const hourlyKey = `rl:otp:hour:${emailHash}`;

  const cooldown = await getCounter(cooldownKey);
  if (cooldown.count > 0) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: cooldown.ttl || OTP_RESEND_COOLDOWN_SECONDS,
      message: `Please wait ${cooldown.ttl || OTP_RESEND_COOLDOWN_SECONDS}s before requesting another verification code.`,
    };
  }

  const hourly = await getCounter(hourlyKey);
  if (hourly.count >= OTP_HOURLY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: hourly.ttl || OTP_HOURLY_WINDOW_SECONDS,
      message:
        "You have reached the maximum number of verification codes for this hour. Please try again later.",
    };
  }

  await Promise.all([
    incrementCounter(cooldownKey, OTP_RESEND_COOLDOWN_SECONDS),
    incrementCounter(hourlyKey, OTP_HOURLY_WINDOW_SECONDS),
  ]);

  return {
    allowed: true,
    remaining: Math.max(0, OTP_HOURLY_LIMIT - (hourly.count + 1)),
    retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  };
}

/**
 * Releases the resend cooldown (and refunds one hourly slot) after an OTP email
 * failed to send, so the user is not blocked from retrying immediately.
 */
export async function releaseOtpSendLimit(email: string): Promise<void> {
  const emailHash = hashIdentifier(email.toLowerCase());
  await deleteKey(`rl:otp:cooldown:${emailHash}`);

  const hourlyKey = `rl:otp:hour:${emailHash}`;
  const backend = ensureRateLimitBackend();
  if (backend === "memory") {
    const bucket = getMemoryStore().get(hourlyKey);
    if (bucket && bucket.count > 0) bucket.count -= 1;
    return;
  }
  const remaining = await backend.decr(hourlyKey);
  if (remaining <= 0) await backend.del(hourlyKey);
}

export async function consumeOtpVerifyRateLimit(
  ip: string,
  email: string,
): Promise<RateLimitResult> {
  const key = `rl:otp:verify:${hashIdentifier(`${ip}:${email.toLowerCase()}`)}`;
  const res = await incrementCounter(key, 10 * 60);
  if (res.count > 10) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: res.ttl,
      message:
        "Too many verification attempts. Please wait a few minutes or request a new code.",
    };
  }
  return {
    allowed: true,
    remaining: 10 - res.count,
    retryAfterSeconds: 0,
  };
}

const SUPPORT_TICKET_HOURLY_LIMIT = 5;
const SUPPORT_TICKET_WINDOW_SECONDS = 60 * 60;

/** Caps support-ticket submissions per IP (5 per hour) to prevent spam. */
export async function consumeSupportTicketLimit(
  ip: string,
): Promise<RateLimitResult> {
  const key = `rl:support:ticket:${hashIdentifier(ip)}`;
  const { count, ttl } = await incrementCounter(
    key,
    SUPPORT_TICKET_WINDOW_SECONDS,
  );
  if (count > SUPPORT_TICKET_HOURLY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message:
        "You have submitted several tickets recently. Please wait a while or email the support desk directly.",
    };
  }
  return {
    allowed: true,
    remaining: SUPPORT_TICKET_HOURLY_LIMIT - count,
    retryAfterSeconds: 0,
  };
}

/** Caps checkout session creations per user+IP (12 per 10 minutes). */
export async function consumeCheckoutRateLimit(
  userId: string,
  ip: string,
): Promise<RateLimitResult> {
  const key = `rl:pay:checkout:${hashIdentifier(`${userId}:${ip}`)}`;
  const { count, ttl } = await incrementCounter(key, 10 * 60);
  if (count > 12) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message: "Too many checkout attempts. Please wait a few minutes before trying again.",
    };
  }
  return { allowed: true, remaining: 12 - count, retryAfterSeconds: 0 };
}

/** Caps manual receipt submissions per user+IP (10 per hour). */
export async function consumeManualReceiptRateLimit(
  userId: string,
  ip: string,
): Promise<RateLimitResult> {
  const key = `rl:pay:manual:${hashIdentifier(`${userId}:${ip}`)}`;
  const { count, ttl } = await incrementCounter(key, 60 * 60);
  if (count > 10) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message: "Too many receipt submissions. Please wait before submitting again.",
    };
  }
  return { allowed: true, remaining: 10 - count, retryAfterSeconds: 0 };
}

/** Caps payment verification polls per user+IP (30 per 5 minutes). */
export async function consumePaymentVerifyRateLimit(
  userId: string,
  ip: string,
): Promise<RateLimitResult> {
  const key = `rl:pay:verify:${hashIdentifier(`${userId}:${ip}`)}`;
  const { count, ttl } = await incrementCounter(key, 5 * 60);
  if (count > 30) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message: "Too many verification checks. Please wait a moment.",
    };
  }
  return { allowed: true, remaining: 30 - count, retryAfterSeconds: 0 };
}

/** Caps admin payment configuration mutations (25 per 10 minutes). */
export async function consumeAdminPaymentConfigRateLimit(
  adminId: string,
): Promise<RateLimitResult> {
  const key = `rl:admin:paycfg:${hashIdentifier(adminId)}`;
  const { count, ttl } = await incrementCounter(key, 10 * 60);
  if (count > 25) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message: "Too many payment configuration changes. Please pause briefly.",
    };
  }
  return { allowed: true, remaining: 25 - count, retryAfterSeconds: 0 };
}

/** Caps OTP resend requests per IP (10 per hour) to stop email bombing across distinct targets. */
export async function consumeOtpResendIpLimit(
  ip: string,
): Promise<RateLimitResult> {
  const key = `rl:otp:ip:${hashIdentifier(ip)}`;
  const { count, ttl } = await incrementCounter(key, OTP_HOURLY_WINDOW_SECONDS);
  if (count > OTP_IP_HOURLY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message:
        "Too many verification code requests from this network. Please try again later.",
    };
  }
  return { allowed: true, remaining: OTP_IP_HOURLY_LIMIT - count, retryAfterSeconds: 0 };
}

/**
 * Caps M-Pesa STK Push prompts per phone number (hourly & daily), per IP, and per day globally
 * so attackers cannot harass phone numbers or exhaust Daraja quotas.
 */
export async function consumeMpesaStkRateLimits(params: {
  ip: string;
  normalizedPhone: string;
}): Promise<RateLimitResult> {
  const { dayKey, secondsUntilReset } = getNairobiDayWindow();
  const phoneHash = hashIdentifier(params.normalizedPhone);
  const ipHash = hashIdentifier(params.ip);

  const phoneHourKey = `rl:stk:phone:hr:${phoneHash}`;
  const phoneDayKey = `rl:stk:phone:day:${dayKey}:${phoneHash}`;
  const ipHourKey = `rl:stk:ip:hr:${ipHash}`;
  const globalDayKey = `rl:stk:global:${dayKey}`;

  const [phoneHr, phoneDay, ipHr, globalDay] = await Promise.all([
    incrementCounter(phoneHourKey, 60 * 60),
    incrementCounter(phoneDayKey, secondsUntilReset),
    incrementCounter(ipHourKey, 60 * 60),
    incrementCounter(globalDayKey, secondsUntilReset),
  ]);

  if (phoneHr.count > MPESA_PHONE_HOURLY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: phoneHr.ttl,
      message:
        "Too many M-Pesa prompts sent to this phone number recently. Please wait before retrying or use M-Pesa Paybill/Till.",
    };
  }

  if (phoneDay.count > MPESA_PHONE_DAILY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: phoneDay.ttl,
      message:
        "Daily M-Pesa Express prompt limit reached for this phone number. Please use M-Pesa Paybill/Till or try again tomorrow.",
    };
  }

  if (ipHr.count > MPESA_IP_HOURLY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ipHr.ttl,
      message:
        "Too many M-Pesa prompt requests from this network. Please wait before trying again.",
    };
  }

  if (globalDay.count > MPESA_GLOBAL_DAILY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: globalDay.ttl,
      message:
        "M-Pesa Express is experiencing high daily volume. Please use M-Pesa Paybill/Till or Card.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(
      MPESA_PHONE_HOURLY_LIMIT - phoneHr.count,
      MPESA_PHONE_DAILY_LIMIT - phoneDay.count,
    ),
    retryAfterSeconds: 0,
  };
}

/** Caps password-reset requests per email (3/hr) and per IP (8/hr). */
export async function consumePasswordResetRateLimit(
  ip: string,
  email: string,
): Promise<RateLimitResult> {
  const emailKey = `rl:pwreset:email:${hashIdentifier(email.toLowerCase())}`;
  const ipKey = `rl:pwreset:ip:${hashIdentifier(ip)}`;

  const [emailRes, ipRes] = await Promise.all([
    incrementCounter(emailKey, 60 * 60),
    incrementCounter(ipKey, 60 * 60),
  ]);

  if (emailRes.count > 3 || ipRes.count > 8) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(emailRes.ttl, ipRes.ttl),
      message:
        "Too many password reset requests. Please wait an hour before trying again.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(3 - emailRes.count, 8 - ipRes.count),
    retryAfterSeconds: 0,
  };
}

/** Caps admin 2FA verification attempts per admin user (5/15m) and per IP (10/15m). */
export async function consumeAdmin2faRateLimit(
  ip: string,
  adminId: string,
): Promise<RateLimitResult> {
  const userKey = `rl:admin:2fa:user:${hashIdentifier(adminId)}`;
  const ipKey = `rl:admin:2fa:ip:${hashIdentifier(ip)}`;

  const [userRes, ipRes] = await Promise.all([
    incrementCounter(userKey, 15 * 60),
    incrementCounter(ipKey, 15 * 60),
  ]);

  if (userRes.count > 5 || ipRes.count > 10) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(userRes.ttl, ipRes.ttl),
      message:
        "Too many 2FA verification attempts. Please wait 15 minutes and sign in again.",
    };
  }

  return {
    allowed: true,
    remaining: Math.min(5 - userRes.count, 10 - ipRes.count),
    retryAfterSeconds: 0,
  };
}

/** Caps admin media upload batches (20 per 10 minutes). */
export async function consumeAdminUploadRateLimit(
  adminId: string,
): Promise<RateLimitResult> {
  const key = `rl:admin:upload:${hashIdentifier(adminId)}`;
  const { count, ttl } = await incrementCounter(key, 10 * 60);
  if (count > 20) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: ttl,
      message: "Too many media uploads in a short window. Please wait a few minutes.",
    };
  }
  return { allowed: true, remaining: 20 - count, retryAfterSeconds: 0 };
}
