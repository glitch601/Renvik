import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { managedEventCreateSchema, slugify } from "@/lib/admin-validators";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const items = await prisma.managedEvent.findMany({
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, items });
}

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

  const parsed = managedEventCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid event details.",
      },
      { status: 400 },
    );
  }

  const baseSlug = slugify(parsed.data.title);
  const existing = await prisma.managedEvent.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  const galleryImages = parsed.data.galleryImages.filter(
    (url) => url !== parsed.data.imageUrl,
  );

  const item = await prisma.managedEvent.create({
    data: {
      ...parsed.data,
      galleryImages,
      slug,
    },
  });

  return NextResponse.json({ ok: true, item }, { status: 201 });
}
