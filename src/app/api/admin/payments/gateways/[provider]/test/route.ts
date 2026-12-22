import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { getServerGatewayConfig } from "@/lib/payments/config";
import { logPaymentAudit } from "@/lib/payments/catalog";
import { PAYMENT_PROVIDERS, type PaymentProvider } from "@/lib/payments/types";
import { testStripeConnection } from "@/lib/payments/gateways/stripe";
import { testPayPalConnection } from "@/lib/payments/gateways/paypal";
import { testPaystackConnection } from "@/lib/payments/gateways/paystack";
import { testDarajaConnection } from "@/lib/payments/gateways/mpesa-daraja";

function isValidProvider(raw: string): raw is PaymentProvider {
  return (PAYMENT_PROVIDERS as readonly string[]).includes(raw);
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toUpperCase();
  if (!isValidProvider(provider)) {
    return NextResponse.json(
      { ok: false, message: "Unknown payment gateway provider." },
      { status: 400 },
    );
  }

  const cfg = await getServerGatewayConfig(provider);
  let result: { ok: boolean; message: string };

  try {
    if (!cfg.ready) {
      result = {
        ok: false,
        message: `Missing required fields: ${cfg.missingRequirements.join(", ")}.`,
      };
    } else if (provider === "STRIPE") {
      result = await testStripeConnection({
        secretKey: cfg.secrets.secretKey || "",
        webhookSecret: cfg.secrets.webhookSecret,
        mode: cfg.mode,
      });
    } else if (provider === "PAYPAL") {
      result = await testPayPalConnection({
        clientId: String(cfg.publicConfig.clientId || ""),
        clientSecret: cfg.secrets.clientSecret || "",
        webhookId: String(cfg.publicConfig.webhookId || ""),
        mode: cfg.mode,
      });
    } else if (provider === "PAYSTACK") {
      result = await testPaystackConnection({
        secretKey: cfg.secrets.secretKey || "",
        publicKey: String(cfg.publicConfig.publicKey || ""),
        mode: cfg.mode,
      });
    } else if (provider === "MPESA_DARAJA") {
      result = await testDarajaConnection({
        consumerKey: cfg.secrets.consumerKey || "",
        consumerSecret: cfg.secrets.consumerSecret || "",
        passkey: cfg.secrets.passkey || "",
        callbackSecret: cfg.secrets.callbackSecret || "",
        shortCode: String(cfg.publicConfig.shortCode || ""),
        partyB: String(cfg.publicConfig.partyB || ""),
        transactionType:
          cfg.publicConfig.transactionType === "CustomerBuyGoodsOnline"
            ? "CustomerBuyGoodsOnline"
            : "CustomerPayBillOnline",
        enforceIpAllowlist: Boolean(cfg.publicConfig.enforceIpAllowlist),
        mode: cfg.mode,
      });
    } else {
      result = {
        ok: true,
        message: `${cfg.displayName} instructions are complete and ready for manual verification.`,
      };
    }
  } catch (error) {
    result = {
      ok: false,
      message: error instanceof Error ? error.message : "Gateway connectivity test failed.",
    };
  }

  await prisma.paymentGatewayConfig.updateMany({
    where: { provider },
    data: {
      lastTestedAt: new Date(),
      lastTestStatus: result.ok ? "ok" : "error",
      lastTestMessage: result.message.slice(0, 300),
    },
  });

  await logPaymentAudit({
    actorType: "ADMIN",
    actorId: guard.admin.id,
    action: "GATEWAY_CONNECTION_TESTED",
    summary: `Tested ${provider} (${cfg.mode}): ${result.ok ? "PASS" : "FAIL"} — ${result.message.slice(0, 220)}`,
  });

  return NextResponse.json({
    ok: result.ok,
    status: result.ok ? "ok" : "error",
    message: result.message,
  });
}
