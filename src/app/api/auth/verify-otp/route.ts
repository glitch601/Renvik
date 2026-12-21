import { NextResponse } from "next/server";
import { createOtpSignInProof, signIn } from "@/lib/auth";
import { consumeReturnToCookie } from "@/lib/class-cookies";
import { verifyUserOtp } from "@/lib/otp";
import { consumeOtpVerifyRateLimit, extractClientIp } from "@/lib/rate-limit";
import { otpVerifySchema } from "@/lib/validators";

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

  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message =
      firstIssue?.code === "unrecognized_keys"
        ? "Unexpected fields in request."
        : firstIssue?.message || "Please enter a valid 6-digit code.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }

  const { email, code } = parsed.data;
  const ip = extractClientIp(request.headers);

  try {
    const rate = await consumeOtpVerifyRateLimit(ip, email);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, message: rate.message },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const result = await verifyUserOtp({ email, code });
    if (!result.ok || !result.userId) {
      return NextResponse.json(
        {
          ok: false,
          locked: Boolean(result.locked),
          remainingAttempts: result.remainingAttempts,
          message: result.message,
        },
        { status: result.locked ? 423 : 400 },
      );
    }

    const otpProof = createOtpSignInProof(result.userId);
    await signIn("credentials", {
      otpProof,
      redirect: false,
    });

    const returnTo = await consumeReturnToCookie();
    // Always direct newly verified students to their Student Portal rather than back to /classes
    const finalRedirect =
      returnTo && !returnTo.startsWith("/classes") ? returnTo : "/dashboard";

    return NextResponse.json(
      {
        ok: true,
        redirectTo: finalRedirect,
        message: "Email verified! Taking you to your student portal...",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[verify-otp] Verification failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Could not verify your code right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
