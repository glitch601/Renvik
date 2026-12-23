import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminMfaSignInProof, signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeAdmin2faRateLimit, extractClientIp } from "@/lib/rate-limit";
import { logSecurityAudit } from "@/lib/security-audit";
import {
  consumeAdmin2faChallengeJti,
  decryptTotpSecret,
  findMatchingRecoveryCodeIndex,
  generateAdminRecoveryCodes,
  verifyAdmin2faChallengeToken,
  verifyAndConsumeTotpCode,
} from "@/lib/totp";

const admin2faVerifySchema = z.strictObject({
  challengeToken: z.string().trim().min(20).max(2048),
  code: z
    .string()
    .trim()
    .min(6, "Enter your 6-digit authenticator code or recovery code.")
    .max(32, "Verification code is too long.")
    .regex(
      /^[A-Za-z0-9\-\s]+$/,
      "Enter a valid 6-digit authenticator code or recovery code.",
    ),
});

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

  const parsed = admin2faVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          parsed.error.issues[0]?.message ||
          "Please enter a valid authenticator or recovery code.",
      },
      { status: 400 },
    );
  }

  const ip = extractClientIp(request.headers);
  const challenge = verifyAdmin2faChallengeToken(parsed.data.challengeToken);
  if (!challenge) {
    return NextResponse.json(
      {
        ok: false,
        expired: true,
        message:
          "Your two-factor challenge has expired. Please enter your password again.",
      },
      { status: 401 },
    );
  }

  try {
    const rl = await consumeAdmin2faRateLimit(ip, challenge.userId);
    if (!rl.allowed) {
      await logSecurityAudit({
        event: "ADMIN_2FA_RATE_LIMITED",
        severity: "CRITICAL",
        actorType: "ADMIN",
        actorId: challenge.userId,
        ip,
        summary: `Rate-limited repeated 2FA verification failures for admin ${challenge.userId}.`,
      });
      return NextResponse.json(
        { ok: false, message: rl.message },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: challenge.userId },
      select: {
        id: true,
        email: true,
        role: true,
        emailVerified: true,
        totpEnabledAt: true,
        totpSecretEncrypted: true,
        totpRecoveryHashes: true,
      },
    });

    if (!user || user.role !== "ADMIN" || !user.emailVerified) {
      return NextResponse.json(
        { ok: false, message: "Administrator session could not be verified." },
        { status: 403 },
      );
    }

    const compactCode = parsed.data.code.replace(/\s+/g, "");

    if (challenge.mode === "enroll") {
      if (user.totpEnabledAt && user.totpSecretEncrypted) {
        return NextResponse.json(
          {
            ok: false,
            expired: true,
            message: "Two-factor authentication is already active. Please sign in again.",
          },
          { status: 409 },
        );
      }

      if (!/^\d{6}$/.test(compactCode) || !challenge.pendingEncryptedSecret) {
        return NextResponse.json(
          {
            ok: false,
            message: "Enter the 6-digit code shown in your authenticator app.",
          },
          { status: 400 },
        );
      }

      const secretBase32 = decryptTotpSecret(
        challenge.pendingEncryptedSecret,
        user.id,
      );
      const validTotp = await verifyAndConsumeTotpCode({
        userId: user.id,
        secretBase32,
        code: compactCode,
      });

      if (!validTotp) {
        await logSecurityAudit({
          event: "ADMIN_2FA_ENROLL_FAILED",
          severity: "WARN",
          actorType: "ADMIN",
          actorId: user.id,
          ip,
          summary: `Invalid 6-digit code during initial 2FA setup for admin ${user.id}.`,
        });
        return NextResponse.json(
          {
            ok: false,
            message:
              "Invalid 6-digit authenticator code. Check your device clock and try again.",
          },
          { status: 401 },
        );
      }

      const challengeUnused = await consumeAdmin2faChallengeJti(challenge.jti);
      if (!challengeUnused) {
        return NextResponse.json(
          {
            ok: false,
            expired: true,
            message: "This setup challenge was already used. Please sign in again.",
          },
          { status: 401 },
        );
      }

      const { plaintextCodes, codeHashes } = generateAdminRecoveryCodes(
        user.id,
      );

      await prisma.user.update({
        where: { id: user.id },
        data: {
          totpSecretEncrypted: challenge.pendingEncryptedSecret,
          totpEnabledAt: new Date(),
          totpRecoveryHashes: codeHashes,
        },
      });

      const adminMfaProof = createAdminMfaSignInProof(user.id);
      await signIn("credentials", {
        adminMfaProof,
        redirect: false,
      });

      await logSecurityAudit({
        event: "ADMIN_2FA_ENROLLED",
        severity: "INFO",
        actorType: "ADMIN",
        actorId: user.id,
        ip,
        summary: `Administrator ${user.id} enrolled TOTP 2FA and signed in.`,
      });

      return NextResponse.json(
        {
          ok: true,
          redirectTo: "/admin",
          recoveryCodes: plaintextCodes,
          message:
            "Two-factor authentication enabled! Save these recovery codes offline before continuing.",
        },
        { status: 200 },
      );
    }

    // Standard 2FA verification (TOTP 6-digit code OR 12-character recovery code)
    if (!user.totpEnabledAt || !user.totpSecretEncrypted) {
      return NextResponse.json(
        {
          ok: false,
          expired: true,
          message: "Two-factor setup is required. Please sign in again.",
        },
        { status: 401 },
      );
    }

    let verifiedVia: "totp" | "recovery" | null = null;
    if (/^\d{6}$/.test(compactCode)) {
      const secretBase32 = decryptTotpSecret(
        user.totpSecretEncrypted,
        user.id,
      );
      const ok = await verifyAndConsumeTotpCode({
        userId: user.id,
        secretBase32,
        code: compactCode,
      });
      if (ok) {
        verifiedVia = "totp";
      }
    } else {
      const matchIndex = findMatchingRecoveryCodeIndex(
        user.id,
        compactCode,
        user.totpRecoveryHashes,
      );
      if (matchIndex >= 0) {
        const remainingHashes = user.totpRecoveryHashes.filter(
          (_, idx) => idx !== matchIndex,
        );
        await prisma.user.update({
          where: { id: user.id },
          data: { totpRecoveryHashes: remainingHashes },
        });
        verifiedVia = "recovery";
      }
    }

    if (!verifiedVia) {
      await logSecurityAudit({
        event: "ADMIN_2FA_FAILED",
        severity: "WARN",
        actorType: "ADMIN",
        actorId: user.id,
        ip,
        summary: `Failed 2FA verification attempt for admin ${user.id}.`,
      });
      return NextResponse.json(
        {
          ok: false,
          message: "Invalid authenticator or recovery code.",
        },
        { status: 401 },
      );
    }

    const challengeUnused = await consumeAdmin2faChallengeJti(challenge.jti);
    if (!challengeUnused) {
      return NextResponse.json(
        {
          ok: false,
          expired: true,
          message: "This sign-in challenge was already used. Please sign in again.",
        },
        { status: 401 },
      );
    }

    const adminMfaProof = createAdminMfaSignInProof(user.id);
    await signIn("credentials", {
      adminMfaProof,
      redirect: false,
    });

    await logSecurityAudit({
      event:
        verifiedVia === "recovery"
          ? "ADMIN_LOGIN_RECOVERY_CODE_USED"
          : "ADMIN_LOGIN_SUCCEEDED",
      severity: verifiedVia === "recovery" ? "WARN" : "INFO",
      actorType: "ADMIN",
      actorId: user.id,
      ip,
      summary: `Administrator ${user.id} authenticated with password + ${verifiedVia === "recovery" ? "single-use recovery code" : "TOTP"}.`,
    });

    return NextResponse.json(
      { ok: true, redirectTo: "/admin" },
      { status: 200 },
    );
  } catch (error) {
    console.error("[admin/2fa] Verification error:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Unable to verify two-factor code right now.",
      },
      { status: 500 },
    );
  }
}
