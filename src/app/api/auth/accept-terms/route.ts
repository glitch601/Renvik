import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { CURRENT_TERMS_VERSION } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { acceptTermsSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, message: "Authentication required." },
      { status: 401 },
    );
  }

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
          "Please accept the Terms, Privacy Policy and Risk Disclaimer to continue.",
      },
      { status: 400 },
    );
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      termsVersion: CURRENT_TERMS_VERSION,
      termsAcceptedAt: new Date(),
    },
  });

  return NextResponse.json(
    { ok: true, termsVersion: CURRENT_TERMS_VERSION },
    { status: 200 },
  );
}
