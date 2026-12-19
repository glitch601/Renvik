import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  slugify,
  telegramCommunityCreateSchema,
} from "@/lib/admin-validators";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const items = await prisma.telegramCommunity.findMany({
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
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

  const parsed = telegramCommunityCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid Telegram community data.",
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(data.name);
  const existing = await prisma.telegramCommunity.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  if (data.isPrimary) {
    await prisma.telegramCommunity.updateMany({
      where: { isPrimary: true },
      data: { isPrimary: false },
    });
  }

  const item = await prisma.telegramCommunity.create({
    data: {
      ...data,
      slug,
    },
  });

  return NextResponse.json({ ok: true, item }, { status: 201 });
}
