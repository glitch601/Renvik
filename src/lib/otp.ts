import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { EmailDeliveryError, sendOtpEmail } from "@/lib/email";
import { consumeOtpSendLimit, releaseOtpSendLimit } from "@/lib/rate-limit";

export const OTP_DELIVERY_FAILED_MESSAGE =
  "We couldn't send the verification email right now. Please check the address and try again in a moment.";

export const OTP_EXPIRY_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

function getOtpPepper(): string {
  const pepper =
    process.env.OTP_PEPPER?.trim() || process.env.AUTH_SECRET?.trim();
  if (pepper) return pepper;
  if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
    return "dev-only-otp-pepper-change-in-production";
  }
  throw new Error("OTP_PEPPER or AUTH_SECRET must be configured.");
}

export function generateOtpCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpPepper())
    .update(`${email.toLowerCase()}:${code}`)
    .digest("hex");
}

export function verifyOtpHash(
  email: string,
  code: string,
  storedHash: string,
): boolean {
  const computed = Buffer.from(hashOtpCode(email, code), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (computed.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(computed, expected);
}

export interface IssueOtpResult {
  ok: boolean;
  /** True when the code was stored but the email provider failed to deliver it. */
  deliveryFailed?: boolean;
  retryAfterSeconds?: number;
  message?: string;
}

export async function issueOtpForUser(params: {
  userId: string;
  email: string;
  name: string;
}): Promise<IssueOtpResult> {
  const email = params.email.toLowerCase();

  const limit = await consumeOtpSendLimit(email);
  if (!limit.allowed) {
    return {
      ok: false,
      retryAfterSeconds: limit.retryAfterSeconds,
      message: limit.message,
    };
  }

  const code = generateOtpCode();
  const codeHash = hashOtpCode(email, code);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

  const [, createdToken] = await prisma.$transaction([
    prisma.otpToken.updateMany({
      where: {
        userId: params.userId,
        consumedAt: null,
      },
      data: { consumedAt: now },
    }),
    prisma.otpToken.create({
      data: {
        userId: params.userId,
        email,
        codeHash,
        attempts: 0,
        expiresAt,
      },
      select: { id: true },
    }),
  ]);

  try {
    await sendOtpEmail({
      to: email,
      name: params.name,
      code,
    });
  } catch (error) {
    console.error("[otp] Verification email delivery failed:", {
      reason:
        error instanceof EmailDeliveryError || error instanceof Error
          ? error.message
          : String(error),
    });

    // The user never received this code: invalidate it and lift the cooldown
    // so they can retry straight away.
    await prisma.otpToken
      .update({ where: { id: createdToken.id }, data: { consumedAt: new Date() } })
      .catch(() => undefined);
    await releaseOtpSendLimit(email).catch(() => undefined);

    return {
      ok: false,
      deliveryFailed: true,
      retryAfterSeconds: 0,
      message: OTP_DELIVERY_FAILED_MESSAGE,
    };
  }

  return {
    ok: true,
    retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  };
}

export interface VerifyOtpResult {
  ok: boolean;
  locked?: boolean;
  remainingAttempts?: number;
  userId?: string;
  message: string;
}

export async function verifyUserOtp(params: {
  email: string;
  code: string;
}): Promise<VerifyOtpResult> {
  const email = params.email.toLowerCase();

  const token = await prisma.otpToken.findFirst({
    where: {
      email,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!token) {
    return {
      ok: false,
      message: "Verification code is invalid or has expired. Request a new code.",
    };
  }

  if (token.attempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      locked: true,
      remainingAttempts: 0,
      message:
        "Too many incorrect attempts. Please request a new 6-digit verification code.",
    };
  }

  const now = new Date();
  if (token.expiresAt.getTime() <= now.getTime()) {
    await prisma.otpToken.update({
      where: { id: token.id },
      data: { consumedAt: now },
    });
    return {
      ok: false,
      message: "This verification code has expired. Please request a new code.",
    };
  }

  const matches = verifyOtpHash(email, params.code, token.codeHash);
  if (!matches) {
    const updated = await prisma.otpToken.update({
      where: { id: token.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true },
    });

    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - updated.attempts);
    if (remaining === 0) {
      return {
        ok: false,
        locked: true,
        remainingAttempts: 0,
        message:
          "Too many incorrect attempts. This code is locked — please request a new code.",
      };
    }

    return {
      ok: false,
      remainingAttempts: remaining,
      message: `Incorrect code. You have ${remaining} ${remaining === 1 ? "attempt" : "attempts"} remaining.`,
    };
  }

  await prisma.$transaction([
    prisma.otpToken.update({
      where: { id: token.id },
      data: { consumedAt: now },
    }),
    prisma.user.update({
      where: { id: token.userId },
      data: { emailVerified: now },
    }),
  ]);

  return {
    ok: true,
    userId: token.userId,
    message: "Email verified successfully.",
  };
}
