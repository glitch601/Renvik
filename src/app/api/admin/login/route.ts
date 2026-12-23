import { NextResponse } from "next/server";
import argon2 from "argon2";
import { BRAND_NAME } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  extractClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/admin-validators";
import { logSecurityAudit } from "@/lib/security-audit";
import {
  buildTotpOtpAuthUri,
  createAdmin2faChallengeToken,
  encryptTotpSecret,
  formatTotpSecretGroups,
  generateTotpSecret,
} from "@/lib/totp";

const DUMMY_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHRzb21lc2FsdA$RdescudvJCsgt3ub+b+dWRWJTmaaJObG";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid admin credentials.",
      },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;
  const ip = extractClientIp(request.headers);

  try {
    const rate = await checkLoginRateLimit(ip, email);
    if (!rate.allowed) {
      await logSecurityAudit({
        event: "ADMIN_LOGIN_RATE_LIMITED",
        severity: "WARN",
        actorType: "ANONYMOUS",
        ip,
        summary: `Rate-limited administrator sign-in attempt.`,
      });
      return NextResponse.json(
        {
          ok: false,
          message:
            rate.message ||
            "Too many failed sign-in attempts. Please wait before trying again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        passwordHash: true,
        emailVerified: true,
        totpEnabledAt: true,
        totpSecretEncrypted: true,
      },
    });

    if (
      !user ||
      !user.passwordHash ||
      user.role !== "ADMIN" ||
      !user.emailVerified
    ) {
      await argon2.verify(DUMMY_HASH, password).catch(() => false);
      await recordFailedLogin(ip, email);
      await logSecurityAudit({
        event: "ADMIN_LOGIN_FAILED",
        severity: "WARN",
        actorType: "ANONYMOUS",
        actorId: user?.id ?? null,
        ip,
        summary: `Failed administrator login attempt (non-admin or unknown account).`,
      });
      return NextResponse.json(
        { ok: false, message: "Invalid administrator email or password." },
        { status: 401 },
      );
    }

    const passwordValid = await argon2
      .verify(user.passwordHash, password)
      .catch(() => false);
    if (!passwordValid) {
      await recordFailedLogin(ip, email);
      await logSecurityAudit({
        event: "ADMIN_LOGIN_FAILED",
        severity: "WARN",
        actorType: "ADMIN",
        actorId: user.id,
        ip,
        summary: `Failed administrator password verification for admin ${user.id}.`,
      });
      return NextResponse.json(
        { ok: false, message: "Invalid administrator email or password." },
        { status: 401 },
      );
    }

    await clearFailedLogins(ip, email);

    // Mandatory second factor: never mint an admin session cookie on password alone.
    if (user.totpEnabledAt && user.totpSecretEncrypted) {
      const challengeToken = createAdmin2faChallengeToken({
        userId: user.id,
        mode: "verify",
      });
      return NextResponse.json(
        {
          ok: true,
          requiresTwoFactor: true,
          mode: "verify",
          challengeToken,
          message:
            "Enter the 6-digit code from your authenticator app (or a recovery code) to continue.",
        },
        { status: 200 },
      );
    }

    // First-time TOTP enrollment challenge (secret encrypted in signed challenge until confirmed)
    const freshSecret = generateTotpSecret();
    const pendingEncryptedSecret = encryptTotpSecret(freshSecret, user.id);
    const challengeToken = createAdmin2faChallengeToken({
      userId: user.id,
      mode: "enroll",
      pendingEncryptedSecret,
    });
    const otpauthUri = buildTotpOtpAuthUri({
      secret: freshSecret,
      email: user.email,
      issuer: BRAND_NAME,
    });

    return NextResponse.json(
      {
        ok: true,
        requiresTwoFactor: true,
        mode: "enroll",
        challengeToken,
        manualKey: formatTotpSecretGroups(freshSecret),
        otpauthUri,
        message:
          "Administrator accounts require two-factor authentication. Add this key to your authenticator app and enter the 6-digit code to activate.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[admin/login] Sign-in error:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Unable to complete administrator sign-in right now.",
      },
      { status: 500 },
    );
  }
}
