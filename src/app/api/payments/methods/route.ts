import { NextResponse } from "next/server";
import { getCustomerCheckoutConfig } from "@/lib/payments/config";

export async function GET() {
  const checkoutConfig = await getCustomerCheckoutConfig();

  return NextResponse.json({
    ok: true,
    ...checkoutConfig,
  });
}
