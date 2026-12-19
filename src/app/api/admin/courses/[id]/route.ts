import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { managedCourseUpdateSchema } from "@/lib/admin-validators";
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

  const parsed = managedCourseUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid course update.",
      },
      { status: 400 },
    );
  }

  const existing = await prisma.managedCourse.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Course not found." },
      { status: 404 },
    );
  }

  const item = await prisma.managedCourse.update({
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
  const existing = await prisma.managedCourse.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "Course not found." },
      { status: 404 },
    );
  }

  await prisma.managedCourse.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
