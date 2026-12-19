import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getAdminManagementSnapshot } from "@/lib/admin-data";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const snapshot = await getAdminManagementSnapshot();

  return NextResponse.json({
    ok: true,
    admin: guard.admin,
    ...snapshot,
  });
}
