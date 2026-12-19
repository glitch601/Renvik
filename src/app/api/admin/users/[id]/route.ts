import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { adminUserUpdateSchema } from "@/lib/admin-validators";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid user update.",
      },
      { status: 400 },
    );
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true, email: true },
  });

  if (!target) {
    return NextResponse.json(
      { ok: false, message: "User not found." },
      { status: 404 },
    );
  }

  if (parsed.data.role && parsed.data.role !== "ADMIN" && target.id === guard.admin.id) {
    return NextResponse.json(
      {
        ok: false,
        message: "You cannot remove your own administrator access.",
      },
      { status: 400 },
    );
  }

  if (parsed.data.role) {
    await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
    });
  }

  let revokedCount = 0;
  if (parsed.data.revokeSessions) {
    const result = await prisma.userSession.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    revokedCount = result.count;
  }

  return NextResponse.json({
    ok: true,
    revokedCount,
  });
}
