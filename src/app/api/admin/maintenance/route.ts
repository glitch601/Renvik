import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const maintenanceActionSchema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("cleanup_otps"),
  }),
  z.strictObject({
    action: z.literal("cleanup_revoked_sessions"),
  }),
  z.strictObject({
    action: z.literal("revoke_session"),
    sessionId: z.string().min(1).max(64),
  }),
]);

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = maintenanceActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid maintenance action." },
      { status: 400 },
    );
  }

  const payload = parsed.data;

  if (payload.action === "cleanup_otps") {
    const result = await prisma.otpToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { consumedAt: { not: null } },
        ],
      },
    });
    return NextResponse.json({
      ok: true,
      message: `Cleaned up ${result.count} expired or consumed OTP record(s).`,
      affected: result.count,
    });
  }

  if (payload.action === "cleanup_revoked_sessions") {
    const result = await prisma.userSession.deleteMany({
      where: {
        revokedAt: { not: null },
      },
    });
    return NextResponse.json({
      ok: true,
      message: `Purged ${result.count} revoked device session log(s).`,
      affected: result.count,
    });
  }

  if (payload.action === "revoke_session") {
    const result = await prisma.userSession.updateMany({
      where: {
        id: payload.sessionId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
    return NextResponse.json({
      ok: true,
      message:
        result.count > 0
          ? "Device session revoked immediately."
          : "Session was already revoked or not found.",
      affected: result.count,
    });
  }

  return NextResponse.json(
    { ok: false, message: "Unsupported action." },
    { status: 400 },
  );
}
