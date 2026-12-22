import crypto from "node:crypto";
import { timingSafeEqualHex } from "@/lib/payments/crypto";
import type {
  PaymentChannel,
  PaymentCurrency,
  PaymentMode,
} from "@/lib/payments/types";

const PAYSTACK_API_BASE = "https://api.paystack.co";

export interface PaystackCredentials {
  secretKey: string;
  publicKey?: string;
  mode: PaymentMode;
}

export function validatePaystackKeyMatchesMode(
  secretKey: string,
  mode: PaymentMode,
): { ok: boolean; message?: string } {
  const trimmed = secretKey.trim();
  const isLive = trimmed.startsWith("sk_live_");
  const isTest = trimmed.startsWith("sk_test_");

  if (!isLive && !isTest) {
    return {
      ok: false,
      message: "Paystack secret key must start with sk_test_ or sk_live_.",
    };
  }
  if (mode === "live" && isTest) {
    return {
      ok: false,
      message: "Paystack is set to Live mode, but a Test secret key is configured.",
    };
  }
  if (mode === "sandbox" && isLive) {
    return {
      ok: false,
      message: "Paystack is set to Sandbox mode, but a Live secret key is configured.",
    };
  }
  return { ok: true };
}

function mapChannelToPaystack(channel: PaymentChannel): string[] {
  switch (channel) {
    case "CARD":
      return ["card"];
    case "MPESA_STK":
      return ["mobile_money"];
    case "PESALINK":
      return ["bank_transfer"];
    default:
      return ["card", "mobile_money", "bank_transfer"];
  }
}

export async function initializePaystackTransaction(params: {
  credentials: PaystackCredentials;
  reference: string;
  email: string;
  amountMinor: number;
  currency: PaymentCurrency;
  channel: PaymentChannel;
  callbackUrl: string;
  metadata: Record<string, string>;
}): Promise<{ authorizationUrl: string; accessCode: string; reference: string }> {
  const keyCheck = validatePaystackKeyMatchesMode(
    params.credentials.secretKey,
    params.credentials.mode,
  );
  if (!keyCheck.ok) {
    throw new Error(keyCheck.message || "Paystack key mode mismatch.");
  }

  const customFields = Object.entries(params.metadata)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => ({
      display_name: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      variable_name: k,
      value: String(v).slice(0, 120),
    }));

  const response = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.credentials.secretKey.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountMinor,
      currency: params.currency,
      reference: params.reference,
      callback_url: params.callbackUrl,
      channels: mapChannelToPaystack(params.channel),
      metadata: {
        ...params.metadata,
        custom_fields: customFields,
      },
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await response.json().catch(() => null)) as {
    status?: boolean;
    message?: string;
    data?: {
      authorization_url?: string;
      access_code?: string;
      reference?: string;
    };
  } | null;

  if (!response.ok || !data?.status || !data.data?.authorization_url) {
    throw new Error(
      data?.message || `Paystack initialization failed (HTTP ${response.status}).`,
    );
  }

  return {
    authorizationUrl: data.data.authorization_url,
    accessCode: data.data.access_code ?? "",
    reference: data.data.reference ?? params.reference,
  };
}

export async function verifyPaystackTransaction(
  credentials: PaystackCredentials,
  reference: string,
): Promise<{
  status: string;
  amountMinor: number | null;
  currency: string | null;
  receipt: string | null;
  channel: string | null;
  reference: string;
}> {
  const response = await fetch(
    `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${credentials.secretKey.trim()}`,
      },
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    status?: boolean;
    message?: string;
    data?: {
      id?: number | string;
      status?: string;
      amount?: number;
      currency?: string;
      channel?: string;
      reference?: string;
      receipt_number?: string | null;
    };
  } | null;

  if (!response.ok || !data?.status || !data.data) {
    throw new Error(
      data?.message || `Paystack verification failed (HTTP ${response.status}).`,
    );
  }

  return {
    status: data.data.status ?? "unknown",
    amountMinor: typeof data.data.amount === "number" ? data.data.amount : null,
    currency: typeof data.data.currency === "string" ? data.data.currency.toUpperCase() : null,
    receipt: data.data.receipt_number ?? (data.data.id ? String(data.data.id) : null),
    channel: data.data.channel ?? null,
    reference: data.data.reference ?? reference,
  };
}

/**
 * Verifies the `x-paystack-signature` header using HMAC-SHA512 over the raw body
 * and constant-time hex comparison.
 */
export function verifyPaystackWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  secretKey: string;
}): { valid: boolean; reason?: string } {
  if (!params.signatureHeader) {
    return { valid: false, reason: "Missing x-paystack-signature header." };
  }
  if (!params.secretKey?.trim()) {
    return { valid: false, reason: "Paystack secret key is not configured." };
  }

  const computedHex = crypto
    .createHmac("sha512", params.secretKey.trim())
    .update(params.rawBody, "utf8")
    .digest("hex");

  if (!timingSafeEqualHex(computedHex, params.signatureHeader.trim())) {
    return { valid: false, reason: "Paystack webhook HMAC-SHA512 mismatch." };
  }

  return { valid: true };
}

export async function testPaystackConnection(credentials: PaystackCredentials): Promise<{
  ok: boolean;
  message: string;
}> {
  const keyCheck = validatePaystackKeyMatchesMode(
    credentials.secretKey,
    credentials.mode,
  );
  if (!keyCheck.ok) {
    return { ok: false, message: keyCheck.message || "Paystack key mode mismatch." };
  }

  const response = await fetch(`${PAYSTACK_API_BASE}/balance`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${credentials.secretKey.trim()}`,
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (response.ok) {
    return {
      ok: true,
      message: `Connected to Paystack Kenya (${credentials.mode}) successfully.`,
    };
  }

  const data = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;

  return {
    ok: false,
    message: data?.message || `Paystack connection failed (HTTP ${response.status}).`,
  };
}
