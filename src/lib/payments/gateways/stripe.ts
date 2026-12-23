import crypto from "node:crypto";
import { timingSafeEqualHex } from "@/lib/payments/crypto";
import { PAYMENT_LIMITS } from "@/lib/payments/validation";
import type { PaymentCurrency, PaymentMode } from "@/lib/payments/types";

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const STRIPE_WEBHOOK_TOLERANCE_SECONDS = 300; // 5 minutes replay window

export interface StripeCredentials {
  secretKey: string;
  webhookSecret?: string;
  statementDescriptor?: string;
  mode: PaymentMode;
}

export interface StripeCheckoutResult {
  sessionId: string;
  url: string;
}

export interface StripeSessionStatus {
  id: string;
  paymentStatus: string; // paid | unpaid | no_payment_required
  status: string; // open | complete | expired
  amountTotal: number | null;
  currency: string | null;
  paymentIntentId: string | null;
  clientReferenceId: string | null;
  metadataReference: string | null;
}

function buildStripeAuthHeader(secretKey: string): string {
  return `Bearer ${secretKey.trim()}`;
}

export function validateStripeKeyMatchesMode(
  secretKey: string,
  mode: PaymentMode,
): { ok: boolean; message?: string } {
  const trimmed = secretKey.trim();
  const isLiveKey =
    trimmed.startsWith("sk_live_") || trimmed.startsWith("rk_live_");
  const isTestKey =
    trimmed.startsWith("sk_test_") || trimmed.startsWith("rk_test_");

  if (!isLiveKey && !isTestKey) {
    return {
      ok: false,
      message: "Stripe secret key must start with sk_test_, sk_live_, rk_test_, or rk_live_.",
    };
  }
  if (mode === "live" && isTestKey) {
    return {
      ok: false,
      message: "Stripe is set to Live mode, but a Test key is configured.",
    };
  }
  if (mode === "sandbox" && isLiveKey) {
    return {
      ok: false,
      message: "Stripe is set to Sandbox mode, but a Live key is configured.",
    };
  }
  return { ok: true };
}

export async function createStripeCheckoutSession(params: {
  credentials: StripeCredentials;
  reference: string;
  customerEmail: string;
  itemTitle: string;
  itemDescription: string;
  amountMinor: number;
  currency: PaymentCurrency;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}): Promise<StripeCheckoutResult> {
  const keyCheck = validateStripeKeyMatchesMode(
    params.credentials.secretKey,
    params.credentials.mode,
  );
  if (!keyCheck.ok) {
    throw new Error(keyCheck.message || "Stripe key mode mismatch.");
  }

  if (params.currency === "USD" && params.amountMinor < PAYMENT_LIMITS.CARD_MIN_USD_CENTS) {
    throw new Error("Stripe minimum charge is $0.50 USD.");
  }
  if (params.currency === "KES" && params.amountMinor < PAYMENT_LIMITS.CARD_MIN_KES_MINOR) {
    throw new Error("Minimum KES card charge is KES 70.");
  }

  const form = new URLSearchParams({
    mode: "payment",
    "payment_method_types[0]": "card",
    // Required billing address + postal code collection for issuing-bank AVS & 3DS2 SCA approval
    billing_address_collection: "required",
    // Immediate automatic capture so funds are authorized and deducted right away
    "payment_intent_data[capture_method]": "automatic",
    "payment_intent_data[description]": params.itemTitle.slice(0, 120),
    client_reference_id: params.reference,
    customer_email: params.customerEmail,
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    "line_items[0][price_data][currency]": params.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(params.amountMinor),
    "line_items[0][price_data][product_data][name]": params.itemTitle.slice(0, 120),
    "line_items[0][price_data][product_data][description]": params.itemDescription.slice(0, 200),
    "line_items[0][quantity]": "1",
    "metadata[reference]": params.reference,
  });

  if (params.credentials.statementDescriptor?.trim()) {
    form.set(
      "payment_intent_data[statement_descriptor_suffix]",
      params.credentials.statementDescriptor.trim().replace(/[^A-Za-z0-9 ]/g, "").slice(0, 22),
    );
  }

  for (const [k, v] of Object.entries(params.metadata)) {
    if (k && v) {
      form.set(`metadata[${k}]`, v.slice(0, 200));
    }
  }

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: buildStripeAuthHeader(params.credentials.secretKey),
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": `checkout-${params.reference}`,
    },
    body: form.toString(),
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await response.json().catch(() => null)) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data?.id || !data?.url) {
    throw new Error(
      data?.error?.message || `Stripe Checkout creation failed (HTTP ${response.status}).`,
    );
  }

  return { sessionId: data.id, url: data.url };
}

export async function retrieveStripeCheckoutSession(
  credentials: StripeCredentials,
  sessionId: string,
): Promise<StripeSessionStatus> {
  const response = await fetch(
    `${STRIPE_API_BASE}/checkout/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: "GET",
      headers: {
        Authorization: buildStripeAuthHeader(credentials.secretKey),
      },
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    id?: string;
    payment_status?: string;
    status?: string;
    amount_total?: number | null;
    currency?: string | null;
    payment_intent?: string | { id?: string } | null;
    client_reference_id?: string | null;
    metadata?: Record<string, string>;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data?.id) {
    throw new Error(
      data?.error?.message || `Could not verify Stripe session (HTTP ${response.status}).`,
    );
  }

  const paymentIntentId =
    typeof data.payment_intent === "string"
      ? data.payment_intent
      : data.payment_intent?.id ?? null;

  return {
    id: data.id,
    paymentStatus: data.payment_status ?? "unpaid",
    status: data.status ?? "open",
    amountTotal: typeof data.amount_total === "number" ? data.amount_total : null,
    currency: typeof data.currency === "string" ? data.currency.toUpperCase() : null,
    paymentIntentId,
    clientReferenceId: data.client_reference_id ?? null,
    metadataReference: data.metadata?.reference ?? null,
  };
}

/**
 * Creates a Stripe PaymentIntent for inline PCI-DSS SAQ A Stripe Elements confirmation
 * (`cardNumber`, `cardExpiry`, `cardCvc` mounted directly from js.stripe.com iframes).
 */
export async function createStripePaymentIntent(params: {
  credentials: StripeCredentials;
  reference: string;
  customerEmail: string;
  itemTitle: string;
  amountMinor: number;
  currency: PaymentCurrency;
  metadata: Record<string, string>;
}): Promise<{ paymentIntentId: string; clientSecret: string }> {
  const keyCheck = validateStripeKeyMatchesMode(
    params.credentials.secretKey,
    params.credentials.mode,
  );
  if (!keyCheck.ok) {
    throw new Error(keyCheck.message || "Stripe key mode mismatch.");
  }

  if (params.currency === "USD" && params.amountMinor < PAYMENT_LIMITS.CARD_MIN_USD_CENTS) {
    throw new Error("Stripe minimum charge is $0.50 USD.");
  }
  if (params.currency === "KES" && params.amountMinor < PAYMENT_LIMITS.CARD_MIN_KES_MINOR) {
    throw new Error("Minimum KES card charge is KES 70.");
  }

  const form = new URLSearchParams({
    amount: String(params.amountMinor),
    currency: params.currency.toLowerCase(),
    capture_method: "automatic",
    "payment_method_types[0]": "card",
    receipt_email: params.customerEmail,
    description: params.itemTitle.slice(0, 120),
    "metadata[reference]": params.reference,
  });

  if (params.credentials.statementDescriptor?.trim()) {
    form.set(
      "statement_descriptor_suffix",
      params.credentials.statementDescriptor
        .trim()
        .replace(/[^A-Za-z0-9 ]/g, "")
        .slice(0, 22),
    );
  }

  for (const [k, v] of Object.entries(params.metadata)) {
    if (k && v) {
      form.set(`metadata[${k}]`, v.slice(0, 200));
    }
  }

  const response = await fetch(`${STRIPE_API_BASE}/payment_intents`, {
    method: "POST",
    headers: {
      Authorization: buildStripeAuthHeader(params.credentials.secretKey),
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": `intent-${params.reference}`,
    },
    body: form.toString(),
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await response.json().catch(() => null)) as {
    id?: string;
    client_secret?: string;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data?.id || !data?.client_secret) {
    throw new Error(
      data?.error?.message || `Stripe PaymentIntent creation failed (HTTP ${response.status}).`,
    );
  }

  return {
    paymentIntentId: data.id,
    clientSecret: data.client_secret,
  };
}

export async function retrieveStripePaymentIntent(
  credentials: StripeCredentials,
  paymentIntentId: string,
): Promise<{
  id: string;
  status: string;
  amount: number | null;
  currency: string | null;
  metadataReference: string | null;
  latestChargeId: string | null;
}> {
  const response = await fetch(
    `${STRIPE_API_BASE}/payment_intents/${encodeURIComponent(paymentIntentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: buildStripeAuthHeader(credentials.secretKey),
      },
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    id?: string;
    status?: string;
    amount?: number;
    currency?: string;
    latest_charge?: string | { id?: string } | null;
    metadata?: Record<string, string>;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data?.id) {
    throw new Error(
      data?.error?.message || `Could not verify Stripe PaymentIntent (HTTP ${response.status}).`,
    );
  }

  const latestChargeId =
    typeof data.latest_charge === "string"
      ? data.latest_charge
      : data.latest_charge?.id ?? null;

  return {
    id: data.id,
    status: data.status ?? "unknown",
    amount: typeof data.amount === "number" ? data.amount : null,
    currency: typeof data.currency === "string" ? data.currency.toUpperCase() : null,
    metadataReference: data.metadata?.reference ?? null,
    latestChargeId,
  };
}

/**
 * Verifies the `Stripe-Signature` header over the exact raw request body text
 * using HMAC-SHA256, checking all v1 signatures and enforcing a 5-minute replay window.
 */
export function verifyStripeWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  webhookSecret: string;
  nowEpochSeconds?: number;
  toleranceSeconds?: number;
}): { valid: boolean; reason?: string } {
  if (!params.signatureHeader) {
    return { valid: false, reason: "Missing Stripe-Signature header." };
  }
  if (!params.webhookSecret?.trim()) {
    return { valid: false, reason: "Stripe webhook signing secret is not configured." };
  }

  const parts = params.signatureHeader.split(",");
  let timestampStr = "";
  const v1Signatures: string[] = [];

  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key === "t" && !timestampStr) {
      timestampStr = val;
    } else if (key === "v1" && val) {
      v1Signatures.push(val);
    }
  }

  if (!timestampStr || v1Signatures.length === 0) {
    return { valid: false, reason: "Malformed Stripe-Signature header." };
  }

  const timestamp = Number(timestampStr);
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return { valid: false, reason: "Invalid Stripe signature timestamp." };
  }

  const nowSeconds = params.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const tolerance = params.toleranceSeconds ?? STRIPE_WEBHOOK_TOLERANCE_SECONDS;
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    return { valid: false, reason: "Stripe signature timestamp outside tolerance window." };
  }

  const signedPayload = `${timestampStr}.${params.rawBody}`;
  const expectedHex = crypto
    .createHmac("sha256", params.webhookSecret.trim())
    .update(signedPayload, "utf8")
    .digest("hex");

  const matched = v1Signatures.some((sig) => timingSafeEqualHex(expectedHex, sig));
  if (!matched) {
    return { valid: false, reason: "Stripe webhook HMAC signature mismatch." };
  }

  return { valid: true };
}

export async function testStripeConnection(credentials: StripeCredentials): Promise<{
  ok: boolean;
  message: string;
}> {
  const keyCheck = validateStripeKeyMatchesMode(
    credentials.secretKey,
    credentials.mode,
  );
  if (!keyCheck.ok) {
    return { ok: false, message: keyCheck.message || "Stripe key mode mismatch." };
  }

  const response = await fetch(`${STRIPE_API_BASE}/balance`, {
    method: "GET",
    headers: {
      Authorization: buildStripeAuthHeader(credentials.secretKey),
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (response.ok) {
    return {
      ok: true,
      message: `Connected to Stripe (${credentials.mode}) successfully.${
        credentials.webhookSecret ? "" : " Add Webhook Signing Secret before going live."
      }`,
    };
  }

  const data = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;

  // Restricted keys without balance:read still return 403 with a valid key.
  if (response.status === 403 && data?.error?.message?.toLowerCase().includes("permission")) {
    return {
      ok: true,
      message: `Stripe restricted key authenticated (${credentials.mode}). Key lacks balance:read (recommended least-privilege).`,
    };
  }

  return {
    ok: false,
    message: data?.error?.message || `Stripe connection failed (HTTP ${response.status}).`,
  };
}
