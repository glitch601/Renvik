import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { TERMS_INTENT_COOKIE } from "@/lib/auth";
import { CURRENT_TERMS_VERSION } from "@/lib/brand";
import { acceptTermsSchema } from "@/lib/validators";

const isProd = process.env.NODE_ENV === "production";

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

  const parsed = acceptTermsSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        message:
          firstIssue?.message ||
          "Please accept the Terms, Privacy Policy and Risk Disclaimer.",
      },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  cookieStore.set(TERMS_INTENT_COOKIE, CURRENT_TERMS_VERSION, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 5 * 60, // 5 minutes
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
