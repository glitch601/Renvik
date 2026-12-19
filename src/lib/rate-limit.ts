import crypto from "node:crypto";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  message?: string;
}

const DAILY_GLOBAL_SIGNUP_LIMIT = 100;
const DAILY_IP_SIGNUP_LIMIT = 5;
const LOGIN_FAIL_LIMIT = 5;
const LOGIN_FAIL_WINDOW_SECONDS = 15 * 60; // 15 minutes
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const OTP_HOURLY_LIMIT = 5;
const OTP_HOURLY_WINDOW_SECONDS = 60 * 60; // 1 hour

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

export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function hashIdentifier(value: string): string {
  const secret =
    process.env.AUTH_SECRET?.trim() || "dev-rate-limit-hash-salt";
  return crypto
    .createHmac("sha256", secret)
    .update(value)
    .digest("hex")
    .slice(0, 32);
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
 * Does not increment until `consumeSignupLimits` is called when creating a brand-new user.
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
  const key = `rl:login:fail:${hashIdentifier(`${ip}:${email.toLowerCase()}`)}`;
  const state = await getCounter(key);
  if (state.count >= LOGIN_FAIL_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: state.ttl || LOGIN_FAIL_WINDOW_SECONDS,
      message:
        "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }
  return {
    allowed: true,
    remaining: LOGIN_FAIL_LIMIT - state.count,
    retryAfterSeconds: 0,
  };
}

export async function recordFailedLogin(
  ip: string,
  email: string,
): Promise<RateLimitResult> {
  const key = `rl:login:fail:${hashIdentifier(`${ip}:${email.toLowerCase()}`)}`;
  const res = await incrementCounter(key, LOGIN_FAIL_WINDOW_SECONDS);
  if (res.count >= LOGIN_FAIL_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: res.ttl,
      message:
        "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }
  return {
    allowed: true,
    remaining: LOGIN_FAIL_LIMIT - res.count,
    retryAfterSeconds: 0,
  };
}

export async function clearFailedLogins(
  ip: string,
  email: string,
): Promise<void> {
  const key = `rl:login:fail:${hashIdentifier(`${ip}:${email.toLowerCase()}`)}`;
  await deleteKey(key);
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
