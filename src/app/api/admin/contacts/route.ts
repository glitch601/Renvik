import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { contactChannelCreateSchema } from "@/lib/admin-validators";
import { normalizeContactKind } from "@/lib/contact-channels";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const rows = await prisma.contactChannel.findMany({
    orderBy: [{ kind: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    ok: true,
    items: rows.map((row) => ({
      ...row,
      kind: normalizeContactKind(row.kind),
    })),
  });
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

  const parsed = contactChannelCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          parsed.error.issues[0]?.message ||
          "Please check the contact or social details.",
      },
      { status: 400 },
    );
  }

  const item = await prisma.contactChannel.create({
    data: parsed.data,
  });

  return NextResponse.json(
    {
      ok: true,
      item: {
        ...item,
        kind: normalizeContactKind(item.kind),
      },
    },
    { status: 201 },
  );
}
