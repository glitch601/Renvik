import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { systemSettingUpdateSchema } from "@/lib/admin-validators";
import { DEFAULT_SYSTEM_SETTING } from "@/lib/academy-content";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const settings = await prisma.systemSetting.findUnique({
    where: { key: "global" },
  });

  return NextResponse.json({
    ok: true,
    settings: settings ?? DEFAULT_SYSTEM_SETTING,
  });
}

export async function PATCH(request: Request) {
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

  const parsed = systemSettingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid system settings.",
      },
      { status: 400 },
    );
  }

  const updated = await prisma.systemSetting.upsert({
    where: { key: "global" },
    update: parsed.data,
    create: {
      key: "global",
      ...parsed.data,
    },
  });

  return NextResponse.json({ ok: true, settings: updated });
}
