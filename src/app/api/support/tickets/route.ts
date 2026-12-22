import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { BRAND_EMAILS } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { SUPPORT_TICKET_CATEGORIES } from "@/content/support";
import {
  consumeSupportTicketLimit,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";


const ticketSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your name.").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(160),
    category: z.enum(SUPPORT_TICKET_CATEGORIES),
    subject: z.string().trim().min(5, "Add a short subject (5+ characters).").max(120),
    message: z
      .string()
      .trim()
      .min(15, "Describe the issue in at least 15 characters.")
      .max(2000),
    userQuestion: z.string().trim().max(500).optional(),
  })
  .strict();

function buildTopicKey(category: string): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildReference(): string {
  const d = new Date();
  const stamp = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TG-${stamp}-${rand}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          parsed.error.issues[0]?.message || "Please check the ticket details.",
      },
      { status: 400 },
    );
  }

  const ip = extractClientIp(request.headers);

  try {
    const limit = await consumeSupportTicketLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: limit.message },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    const session = await auth().catch(() => null);
    const data = parsed.data;

    const ticket = await prisma.supportTicket.create({
      data: {
        reference: buildReference(),
        name: data.name,
        email: data.email,
        category: data.category,
        topicKey: buildTopicKey(data.category),
        subject: data.subject,
        message: data.message,
        userQuestion: data.userQuestion || null,
        userId: session?.user?.id ?? null,
        ipHash: hashIdentifier(ip),
      },
      select: { reference: true },
    });

    return NextResponse.json(
      {
        ok: true,
        reference: ticket.reference,
        supportEmail: BRAND_EMAILS.support,
        message: "Ticket received. Our support desk will reply by email.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[support-ticket] Failed to save ticket:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        ok: false,
        message: `We could not save your ticket right now. Please email ${BRAND_EMAILS.support} instead.`,
      },
      { status: 500 },
    );
  }
}
