import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { managedEventUpdateSchema } from "@/lib/admin-validators";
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

  const parsed = managedEventUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid event update.",
      },
      { status: 400 },
    );
  }

  const existing = await prisma.managedEvent.findUnique({
    where: { id },
    select: { id: true, imageUrl: true, galleryImages: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Event not found." },
      { status: 404 },
    );
  }

  const nextImageUrl = parsed.data.imageUrl ?? existing.imageUrl;
  const updateData = { ...parsed.data };
  if (
    parsed.data.galleryImages !== undefined ||
    parsed.data.imageUrl !== undefined
  ) {
    const sourceGallery = parsed.data.galleryImages ?? existing.galleryImages;
    updateData.galleryImages = sourceGallery.filter(
      (url) => url !== nextImageUrl,
    );
  }

  const item = await prisma.managedEvent.update({
    where: { id },
    data: updateData,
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
  const existing = await prisma.managedEvent.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Event not found." },
      { status: 404 },
    );
  }

  await prisma.managedEvent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
