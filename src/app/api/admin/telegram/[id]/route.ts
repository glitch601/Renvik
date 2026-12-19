import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { telegramCommunityUpdateSchema } from "@/lib/admin-validators";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { ok: false, message: "Community ID is required." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = telegramCommunityUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid update data.",
      },
      { status: 400 },
    );
  }

  const existing = await prisma.telegramCommunity.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Telegram community not found." },
      { status: 404 },
    );
  }

  if (parsed.data.isPrimary) {
    await prisma.telegramCommunity.updateMany({
      where: { isPrimary: true, id: { not: id } },
      data: { isPrimary: false },
    });
  }

  const item = await prisma.telegramCommunity.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ ok: true, item });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const existing = await prisma.telegramCommunity.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Telegram community not found." },
      { status: 404 },
    );
  }

  await prisma.telegramCommunity.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
