import { NextResponse } from "next/server";
import { CredentialsSignin } from "next-auth";
import argon2 from "argon2";
import { signIn } from "@/lib/auth";
import { consumeReturnToCookie } from "@/lib/class-cookies";
import { issueOtpForUser, OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/otp";
import { prisma } from "@/lib/prisma";
import {
  checkLoginRateLimit,
  extractClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { signInSchema } from "@/lib/validators";
import { logSecurityAudit } from "@/lib/security-audit";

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

  const parsed = signInSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message =
      firstIssue?.code === "unrecognized_keys"
        ? "Unexpected fields in request."
        : firstIssue?.message || "Invalid email or password.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const ip = extractClientIp(request.headers);

  try {
    const rate = await checkLoginRateLimit(ip, email);
    if (!rate.allowed) {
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

    // Accounts that registered but never finished email verification, or that
    // were created with Google only, get a helpful next step instead of a
    // generic "invalid credentials" dead end.
    const account = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        role: true,
        passwordHash: true,
        emailVerified: true,
      },
    });

    if (account && !account.passwordHash) {
      await recordFailedLogin(ip, email);
      return NextResponse.json(
        {
          ok: false,
          message:
            'This account uses Google sign-in. Please use "Continue with Google".',
        },
        { status: 401 },
      );
    }

    if (account?.passwordHash && !account.emailVerified) {
      const passwordValid = await argon2
        .verify(account.passwordHash, password)
        .catch(() => false);

      if (!passwordValid) {
        await recordFailedLogin(ip, email);
        return NextResponse.json(
          { ok: false, message: "Invalid email or password." },
          { status: 401 },
        );
      }

      const otp = await issueOtpForUser({
        userId: account.id,
        email,
        name: account.name || "Trader",
      });

      if (!otp.ok && otp.deliveryFailed) {
        return NextResponse.json(
          { ok: false, message: otp.message },
          { status: 502 },
        );
      }

      return NextResponse.json(
        {
          ok: false,
          needsVerification: true,
          email,
          cooldownSeconds: otp.ok
            ? OTP_RESEND_COOLDOWN_SECONDS
            : (otp.retryAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS),
          message: otp.ok
            ? "Please verify your email first. We sent a 6-digit code to your inbox."
            : "Please verify your email first. Enter the code we sent you recently.",
        },
        { status: 403 },
      );
    }

    if (account?.role === "ADMIN") {
      const passwordValid = account.passwordHash
        ? await argon2.verify(account.passwordHash, password).catch(() => false)
        : false;
      if (!passwordValid) {
        await recordFailedLogin(ip, email);
        await logSecurityAudit({
          event: "ADMIN_LOGIN_FAILED",
          severity: "WARN",
          actorType: "ADMIN",
          actorId: account.id,
          ip,
          summary: `Failed password attempt for administrator ${account.id} on student login endpoint.`,
        });
        return NextResponse.json(
          { ok: false, message: "Invalid email or password." },
          { status: 401 },
        );
      }

      return NextResponse.json(
        {
          ok: false,
          requiresAdminPortal: true,
          redirectTo: "/admin/login",
          message:
            "Administrator accounts require two-factor sign-in at the Admin Control Portal.",
        },
        { status: 403 },
      );
    }

    await signIn("credentials", {
      email,
      password,
      acceptTerms: "true",
      redirect: false,
    });

    const returnTo = await consumeReturnToCookie();
    const defaultRedirect =
      account?.role === "ADMIN" ? "/admin" : "/dashboard";
    // Students enrolling in classes are directed to their Student Portal, not back to /classes
    const finalRedirect =
      returnTo && !returnTo.startsWith("/classes") ? returnTo : defaultRedirect;

    return NextResponse.json(
      { ok: true, redirectTo: finalRedirect },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      if (error.code === "rate_limited") {
        const rate = await checkLoginRateLimit(ip, email);
        return NextResponse.json(
          {
            ok: false,
            message:
              rate.message ||
              "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(rate.retryAfterSeconds || 900),
            },
          },
        );
      }

      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 },
      );
    }

    console.error("[login] Sign-in error:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        ok: false,
        message: "We couldn't sign you in right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
