import { NextResponse } from "next/server";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import { CURRENT_TERMS_VERSION } from "@/lib/brand";
import { signUpSchema } from "@/lib/validators";
import {
  checkSignupLimits,
  consumeSignupLimits,
  extractClientIp,
} from "@/lib/rate-limit";
import { issueOtpForUser, OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/otp";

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

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message =
      firstIssue?.code === "unrecognized_keys"
        ? "Unexpected fields in request."
        : firstIssue?.message || "Please check your registration details.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  const ip = extractClientIp(request.headers);

  try {
    const precheck = await checkSignupLimits(ip);
    if (!precheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          message:
            precheck.message ||
            "Registrations are temporarily unavailable. Please try again later.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(precheck.retryAfterSeconds) },
        },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true, passwordHash: true },
    });

    if (existingUser?.emailVerified) {
      return NextResponse.json(
        {
          ok: false,
          message: existingUser.passwordHash
            ? "An account with this email already exists. Please sign in instead."
            : "This email is already registered with Google. Please use \"Continue with Google\" to sign in.",
        },
        { status: 409 },
      );
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    const now = new Date();
    let userId: string;

    if (existingUser) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name,
          passwordHash,
          termsVersion: CURRENT_TERMS_VERSION,
          termsAcceptedAt: now,
        },
      });
      userId = existingUser.id;
    } else {
      const consumed = await consumeSignupLimits(ip);
      if (!consumed.allowed) {
        return NextResponse.json(
          {
            ok: false,
            message:
              consumed.message ||
              "Registrations are full for today, please come back tomorrow.",
          },
          {
            status: 429,
            headers: { "Retry-After": String(consumed.retryAfterSeconds) },
          },
        );
      }

      const created = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          emailVerified: null,
          termsVersion: CURRENT_TERMS_VERSION,
          termsAcceptedAt: now,
        },
        select: { id: true },
      });
      userId = created.id;
    }

    const otpResult = await issueOtpForUser({ userId, email, name });
    if (!otpResult.ok && otpResult.deliveryFailed) {
      return NextResponse.json(
        { ok: false, message: otpResult.message },
        { status: 502 },
      );
    }
    if (!otpResult.ok) {
      // A code was sent very recently: keep the user moving to the code screen.
      return NextResponse.json(
        {
          ok: true,
          email,
          cooldownSeconds:
            otpResult.retryAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS,
          message:
            "We already sent a code to this email. Enter it below or resend when the timer ends.",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        email,
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: "We sent a 6-digit verification code to your email.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[signup] Failed to complete registration:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        ok: false,
        message:
          "We could not complete your registration right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
