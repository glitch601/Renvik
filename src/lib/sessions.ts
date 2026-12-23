import { prisma } from "@/lib/prisma";
import { hashIdentifier } from "@/lib/rate-limit";

export const MAX_ACTIVE_DEVICES = 6;
const LAST_ACTIVE_TOUCH_INTERVAL_MS = 5 * 60 * 1000;

export interface CreatedDeviceSession {
  sessionId: string;
  revokedOldest: boolean;
}

export interface LiveDeviceSessionState {
  active: boolean;
  mfaVerified: boolean;
  role: "USER" | "ADMIN";
  termsVersion: string | null;
}

/**
 * Creates a new active device session for a user and enforces a strict cap of
 * 6 active devices by revoking the oldest active session(s) when exceeded.
 */
export async function createDeviceSession(params: {
  userId: string;
  userAgent?: string | null;
  ip?: string | null;
  mfaVerified?: boolean;
}): Promise<CreatedDeviceSession> {
  const safeUa = params.userAgent ? params.userAgent.slice(0, 255) : null;
  const ipHash = params.ip ? hashIdentifier(params.ip) : null;
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const created = await tx.userSession.create({
      data: {
        userId: params.userId,
        userAgent: safeUa,
        ipHash,
        mfaVerifiedAt: params.mfaVerified ? now : null,
      },
      select: { id: true },
    });

    const activeSessions = await tx.userSession.findMany({
      where: {
        userId: params.userId,
        revokedAt: null,
      },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    let revokedOldest = false;
    if (activeSessions.length > MAX_ACTIVE_DEVICES) {
      const overflowCount = activeSessions.length - MAX_ACTIVE_DEVICES;
      const toRevoke = activeSessions
        .slice(0, overflowCount)
        .map((s) => s.id);

      await tx.userSession.updateMany({
        where: { id: { in: toRevoke } },
        data: { revokedAt: now },
      });
      revokedOldest = true;
    }

    return {
      sessionId: created.id,
      revokedOldest,
    };
  });
}

/**
 * Checks device session validity AND loads live user role + termsVersion + MFA state
 * in a single indexed PostgreSQL query so role demotions take effect immediately.
 */
export async function getLiveDeviceSessionState(
  sessionId: string,
  expectedUserId?: string,
): Promise<LiveDeviceSessionState | null> {
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      lastActiveAt: true,
      mfaVerifiedAt: true,
      user: {
        select: {
          role: true,
          termsVersion: true,
        },
      },
    },
  });

  if (
    !session ||
    session.revokedAt !== null ||
    (expectedUserId && session.userId !== expectedUserId)
  ) {
    return null;
  }

  const now = Date.now();
  if (now - session.lastActiveAt.getTime() > LAST_ACTIVE_TOUCH_INTERVAL_MS) {
    await prisma.userSession
      .update({
        where: { id: session.id },
        data: { lastActiveAt: new Date(now) },
      })
      .catch(() => {
        // Non-critical activity timestamp update
      });
  }

  return {
    active: true,
    mfaVerified: session.mfaVerifiedAt !== null,
    role: session.user.role === "ADMIN" ? "ADMIN" : "USER",
    termsVersion: session.user.termsVersion ?? null,
  };
}

export async function isDeviceSessionActive(
  sessionId: string,
): Promise<boolean> {
  const state = await getLiveDeviceSessionState(sessionId);
  return Boolean(state?.active);
}

export async function revokeDeviceSession(sessionId: string): Promise<void> {
  await prisma.userSession
    .updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    .catch(() => {
      // Ignore if session already removed
    });
}

/**
 * Revokes all active device sessions (and NextAuth DB sessions if any) for a user,
 * e.g. upon password reset, role demotion, or administrative revocation.
 */
export async function revokeAllUserSessions(
  userId: string,
  exceptSessionId?: string,
): Promise<number> {
  const now = new Date();
  const [deviceRes] = await prisma.$transaction([
    prisma.userSession.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
      },
      data: { revokedAt: now },
    }),
    prisma.session.deleteMany({
      where: { userId },
    }),
  ]);
  return deviceRes.count;
}
