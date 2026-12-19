import { prisma } from "@/lib/prisma";
import { hashIdentifier } from "@/lib/rate-limit";

export const MAX_ACTIVE_DEVICES = 6;
const LAST_ACTIVE_TOUCH_INTERVAL_MS = 5 * 60 * 1000;

export interface CreatedDeviceSession {
  sessionId: string;
  revokedOldest: boolean;
}

/**
 * Creates a new active device session for a user and enforces a strict cap of
 * 6 active devices by revoking the oldest active session(s) when exceeded.
 */
export async function createDeviceSession(params: {
  userId: string;
  userAgent?: string | null;
  ip?: string | null;
}): Promise<CreatedDeviceSession> {
  const safeUa = params.userAgent ? params.userAgent.slice(0, 255) : null;
  const ipHash = params.ip ? hashIdentifier(params.ip) : null;

  return prisma.$transaction(async (tx) => {
    const created = await tx.userSession.create({
      data: {
        userId: params.userId,
        userAgent: safeUa,
        ipHash,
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
        data: { revokedAt: new Date() },
      });
      revokedOldest = true;
    }

    return {
      sessionId: created.id,
      revokedOldest,
    };
  });
}

export async function isDeviceSessionActive(
  sessionId: string,
): Promise<boolean> {
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: { id: true, revokedAt: true, lastActiveAt: true },
  });

  if (!session || session.revokedAt !== null) {
    return false;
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

  return true;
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
