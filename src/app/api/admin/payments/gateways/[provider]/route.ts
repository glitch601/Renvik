import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  consumeAdminPaymentConfigRateLimit,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";
import { adminGatewayConfigSchema } from "@/lib/payments/consent";
import { saveAdminGatewayConfig } from "@/lib/payments/config";
import { logPaymentAudit } from "@/lib/payments/catalog";
import { PAYMENT_PROVIDERS, type PaymentProvider } from "@/lib/payments/types";

function isValidProvider(raw: string): raw is PaymentProvider {
  return (PAYMENT_PROVIDERS as readonly string[]).includes(raw);
}

export async function PUT(
  request: Request,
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

  const rl = await consumeAdminPaymentConfigRateLimit(guard.admin.id);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, message: rl.message }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = adminGatewayConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Invalid gateway configuration.",
      },
      { status: 400 },
    );
  }

  try {
    const gateway = await saveAdminGatewayConfig({
      provider,
      displayName: parsed.data.displayName,
      enabled: parsed.data.enabled,
      mode: parsed.data.mode,
      supportedCurrencies: parsed.data.supportedCurrencies,
      publicConfig: parsed.data.publicConfig,
      secrets: parsed.data.secrets,
      clearSecrets: parsed.data.clearSecrets,
      adminUserId: guard.admin.id,
    });

    const updatedSecretKeys = Object.entries(parsed.data.secrets)
      .filter(([, v]) => v.trim().length > 0)
      .map(([k]) => k);

    await logPaymentAudit({
      actorType: "ADMIN",
      actorId: guard.admin.id,
      action: "GATEWAY_CONFIG_UPDATED",
      summary: `Updated ${provider}: enabled=${gateway.enabled}, mode=${gateway.mode}, rotatedSecrets=[${updatedSecretKeys.join(", ") || "none"}], cleared=[${parsed.data.clearSecrets.join(", ") || "none"}].`,
      ipHash: hashIdentifier(extractClientIp(request.headers)),
    });

    return NextResponse.json({ ok: true, gateway });
  } catch (error) {
    console.error(`[admin/payments/gateways/${provider}] Save error:`, error);
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Could not save gateway configuration.",
      },
      { status: 500 },
    );
  }
}
