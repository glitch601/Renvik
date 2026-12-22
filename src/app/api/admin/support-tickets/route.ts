import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const REPEAT_THRESHOLD = 3;
const WINDOW_DAYS = 30;

/**
 * Lists tickets (newest first) plus a "repeat issues" digest: categories that
 * received >= 3 tickets in the last 30 days and emails that raised >= 2 tickets.
 */
export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const status = new URL(request.url).searchParams.get("status");
  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const [items, byTopic, byEmail] = await Promise.all([
    prisma.supportTicket.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.supportTicket.groupBy({
      by: ["topicKey", "category"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { topicKey: "desc" } },
    }),
    prisma.supportTicket.groupBy({
      by: ["email"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
      having: { email: { _count: { gte: 2 } } },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    items,
    digest: {
      windowDays: WINDOW_DAYS,
      topics: byTopic.map((row) => ({
        topicKey: row.topicKey,
        category: row.category,
        count: row._count._all,
        isRepeatIssue: row._count._all >= REPEAT_THRESHOLD,
      })),
      repeatRequesters: byEmail.map((row) => ({
        email: row.email,
        count: row._count._all,
      })),
    },
  });
}

const statusSchema = z
  .object({
    id: z.string().min(1),
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]),
  })
  .strict();

export async function PATCH(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Provide a ticket id and a valid status." },
      { status: 400 },
    );
  }

  try {
    const item = await prisma.supportTicket.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Ticket not found." },
      { status: 404 },
    );
  }
}
