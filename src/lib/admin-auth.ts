import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface VerifiedAdmin {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN";
  sessionId: string;
}

/**
 * Verifies the active device session against PostgreSQL to ensure:
 * 1. The device session is unrevoked and belongs to the signed-in user.
 * 2. Two-factor authentication (TOTP) is enabled on the user and verified on this session (`mfaVerifiedAt`).
 * 3. The user currently holds the `ADMIN` role in PostgreSQL (protecting against stale JWTs).
 */
export async function getVerifiedAdminSession(): Promise<VerifiedAdmin | null> {
  const session = await auth().catch(() => null);
  if (!session?.user?.id || !session.sessionId) {
    return null;
  }

  const deviceRow = await prisma.userSession.findUnique({
    where: { id: session.sessionId },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      mfaVerifiedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          totpEnabledAt: true,
        },
      },
    },
  });

  if (
    !deviceRow ||
    deviceRow.revokedAt !== null ||
    deviceRow.userId !== session.user.id ||
    deviceRow.mfaVerifiedAt === null ||
    deviceRow.user.role !== "ADMIN" ||
    deviceRow.user.emailVerified === null ||
    deviceRow.user.totpEnabledAt === null
  ) {
    return null;
  }

  return {
    id: deviceRow.user.id,
    name: deviceRow.user.name,
    email: deviceRow.user.email,
    role: "ADMIN",
    sessionId: deviceRow.id,
  };
}

export async function requireAdminApi(): Promise<
  | { ok: true; admin: VerifiedAdmin }
  | { ok: false; response: NextResponse }
> {
  const session = await auth().catch(() => null);
  if (!session?.user?.id || !session.sessionId) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  const deviceRow = await prisma.userSession.findUnique({
    where: { id: session.sessionId },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      mfaVerifiedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          totpEnabledAt: true,
        },
      },
    },
  });

  if (!deviceRow || deviceRow.revokedAt !== null || deviceRow.userId !== session.user.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  if (deviceRow.user.role !== "ADMIN" || !deviceRow.user.emailVerified) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Administrator privileges required." },
        { status: 403 },
      ),
    };
  }

  if (!deviceRow.mfaVerifiedAt || !deviceRow.user.totpEnabledAt) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          code: "MFA_REQUIRED",
          message: "Two-factor administrator authentication required.",
        },
        { status: 403 },
      ),
    };
  }

  return {
    ok: true,
    admin: {
      id: deviceRow.user.id,
      name: deviceRow.user.name,
      email: deviceRow.user.email,
      role: "ADMIN",
      sessionId: deviceRow.id,
    },
  };
}
