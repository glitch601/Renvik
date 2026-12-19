import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  contactChannelCreateSchema,
  contactChannelPatchSchema,
} from "@/lib/admin-validators";
import { normalizeContactKind } from "@/lib/contact-channels";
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
      { ok: false, message: "Contact channel ID is required." },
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

  const patchParsed = contactChannelPatchSchema.safeParse(body);
  if (!patchParsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          patchParsed.error.issues[0]?.message || "Invalid update payload.",
      },
      { status: 400 },
    );
  }

  const existing = await prisma.contactChannel.findUnique({
    where: { id },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Contact or social item not found." },
      { status: 404 },
    );
  }

  const merged = {
    kind: patchParsed.data.kind ?? normalizeContactKind(existing.kind),
    platform: patchParsed.data.platform ?? existing.platform,
    label: patchParsed.data.label ?? existing.label,
    value: patchParsed.data.value ?? existing.value,
    handle:
      patchParsed.data.handle !== undefined
        ? patchParsed.data.handle
        : existing.handle,
    isActive: patchParsed.data.isActive ?? existing.isActive,
    sortOrder: patchParsed.data.sortOrder ?? existing.sortOrder,
  };

  const validated = contactChannelCreateSchema.safeParse(merged);
  if (!validated.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          validated.error.issues[0]?.message ||
          "Please check the updated contact or social details.",
      },
      { status: 400 },
    );
  }

  const item = await prisma.contactChannel.update({
    where: { id },
    data: validated.data,
  });

  return NextResponse.json({
    ok: true,
    item: {
      ...item,
      kind: normalizeContactKind(item.kind),
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const existing = await prisma.contactChannel.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Contact or social item not found." },
      { status: 404 },
    );
  }

  await prisma.contactChannel.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
