import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface VerifiedAdmin {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN";
}

/**
 * Verifies the active session against PostgreSQL to ensure the user currently holds
 * the ADMIN role (protecting against stale JWTs after role demotion).
 */
export async function getVerifiedAdminSession(): Promise<VerifiedAdmin | null> {
  const session = await auth().catch(() => null);
  if (!session?.user?.id) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    return null;
  }

  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: "ADMIN",
  };
}

export async function requireAdminApi(): Promise<
  | { ok: true; admin: VerifiedAdmin }
  | { ok: false; response: NextResponse }
> {
  const session = await auth().catch(() => null);
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Administrator privileges required." },
        { status: 403 },
      ),
    };
  }

  return {
    ok: true,
    admin: {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: "ADMIN",
    },
  };
}
