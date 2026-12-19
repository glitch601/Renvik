import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { issueOtpForUser, OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/otp";
import { consumeOtpSendLimit } from "@/lib/rate-limit";
import { otpResendSchema } from "@/lib/validators";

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

  const parsed = otpResendSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message =
      firstIssue?.code === "unrecognized_keys"
        ? "Unexpected fields in request."
        : firstIssue?.message || "Please enter a valid email address.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }

  const { email } = parsed.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, emailVerified: true },
    });

    if (!user || user.emailVerified) {
      // Enforce same cooldown/hourly rate limits without exposing account state.
      const limit = await consumeOtpSendLimit(email);
      if (!limit.allowed) {
        return NextResponse.json(
          { ok: false, message: limit.message },
          {
            status: 429,
            headers: { "Retry-After": String(limit.retryAfterSeconds) },
          },
        );
      }

      return NextResponse.json(
        {
          ok: true,
          cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
          message:
            "If an unverified account exists for this email, a new 6-digit code has been sent.",
        },
        { status: 200 },
      );
    }

    const result = await issueOtpForUser({
      userId: user.id,
      email,
      name: user.name || "Trader",
    });

    if (!result.ok && result.deliveryFailed) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: 502 },
      );
    }

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          message:
            result.message ||
            "Please wait before requesting another verification code.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              result.retryAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS,
            ),
          },
        },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: "A fresh 6-digit code has been sent to your email.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[resend-otp] Failed to resend code:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Could not resend the verification code. Please try again.",
      },
      { status: 500 },
    );
  }
}
