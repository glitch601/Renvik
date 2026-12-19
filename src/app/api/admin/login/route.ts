import { NextResponse } from "next/server";
import { CredentialsSignin } from "next-auth";
import argon2 from "argon2";
import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  checkLoginRateLimit,
  extractClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/admin-validators";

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
        role: true,
        passwordHash: true,
        emailVerified: true,
      },
    });

    if (!user || !user.passwordHash || user.role !== "ADMIN" || !user.emailVerified) {
      await argon2.verify(DUMMY_HASH, password).catch(() => false);
      await recordFailedLogin(ip, email);
      return NextResponse.json(
        { ok: false, message: "Invalid administrator email or password." },
        { status: 401 },
      );
    }

    await signIn("credentials", {
      email,
      password,
      acceptTerms: "true",
      redirect: false,
    });

    return NextResponse.json(
      { ok: true, redirectTo: "/admin" },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return NextResponse.json(
        { ok: false, message: "Invalid administrator email or password." },
        { status: 401 },
      );
    }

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
