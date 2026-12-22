import type { PaymentCurrency, PaymentMode } from "@/lib/payments/types";

export interface PayPalCredentials {
  clientId: string;
  clientSecret: string;
  webhookId?: string;
  mode: PaymentMode;
}

function getPayPalApiBase(mode: PaymentMode): string {
  return mode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

function isAllowedPayPalCertUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "api.paypal.com" || host.endsWith(".paypal.com");
  } catch {
    return false;
  }
}

export async function getPayPalAccessToken(
  credentials: PayPalCredentials,
): Promise<string> {
  const auth = Buffer.from(
    `${credentials.clientId.trim()}:${credentials.clientSecret.trim()}`,
    "utf8",
  ).toString("base64");

  const response = await fetch(
    `${getPayPalApiBase(credentials.mode)}/v1/oauth2/token`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    access_token?: string;
    error_description?: string;
  } | null;

  if (!response.ok || !data?.access_token) {
    throw new Error(
      data?.error_description || `PayPal OAuth failed (HTTP ${response.status}).`,
    );
  }

  return data.access_token;
}

export async function createPayPalOrder(params: {
  credentials: PayPalCredentials;
  reference: string;
  itemTitle: string;
  payerEmail?: string;
  amountMinor: number;
  currency: PaymentCurrency;
  returnUrl: string;
  cancelUrl: string;
}): Promise<{ orderId: string; approvalUrl: string }> {
  if (params.currency !== "USD") {
    throw new Error("PayPal Orders v2 checkout requires USD currency (KES is not supported).");
  }
  const accessToken = await getPayPalAccessToken(params.credentials);
  const amountValue = (params.amountMinor / 100).toFixed(2);

  const response = await fetch(
    `${getPayPalApiBase(params.credentials.mode)}/v2/checkout/orders`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": `order-${params.reference}`,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: params.reference,
            custom_id: params.reference,
            description: params.itemTitle.slice(0, 120),
            amount: {
              currency_code: params.currency,
              value: amountValue,
            },
          },
        ],
        payment_source: {
          paypal: {
            ...(params.payerEmail ? { email_address: params.payerEmail } : {}),
            experience_context: {
              brand_name: "The Trader's Guild",
              landing_page: "LOGIN",
              shipping_preference: "NO_SHIPPING",
              user_action: "PAY_NOW",
              return_url: params.returnUrl,
              cancel_url: params.cancelUrl,
            },
          },
        },
      }),
      signal: AbortSignal.timeout(15_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    id?: string;
    links?: { rel?: string; href?: string }[];
    message?: string;
    details?: { description?: string }[];
  } | null;

  const approvalUrl =
    data?.links?.find((l) => l.rel === "payer-action" || l.rel === "approve")
      ?.href ?? null;

  if (!response.ok || !data?.id || !approvalUrl) {
    throw new Error(
      data?.details?.[0]?.description ||
        data?.message ||
        `PayPal order creation failed (HTTP ${response.status}).`,
    );
  }

  return { orderId: data.id, approvalUrl };
}

export async function capturePayPalOrder(params: {
  credentials: PayPalCredentials;
  orderId: string;
  reference: string;
}): Promise<{
  status: string;
  captureId: string | null;
  currency: string | null;
  amountMinor: number | null;
  customId: string | null;
  statusReason?: string | null;
  declineIssue?: string | null;
}> {
  const accessToken = await getPayPalAccessToken(params.credentials);

  const response = await fetch(
    `${getPayPalApiBase(params.credentials.mode)}/v2/checkout/orders/${encodeURIComponent(params.orderId)}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": `capture-${params.reference}`,
      },
      body: "{}",
      signal: AbortSignal.timeout(15_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    status?: string;
    purchase_units?: {
      custom_id?: string;
      payments?: {
        captures?: {
          id?: string;
          status?: string;
          status_details?: { reason?: string };
          custom_id?: string;
          amount?: { currency_code?: string; value?: string };
        }[];
      };
    }[];
    message?: string;
    details?: { issue?: string; description?: string }[];
  } | null;

  if (!response.ok) {
    const issue = data?.details?.[0]?.issue ?? null;
    if (response.status === 422 && issue === "INSTRUMENT_DECLINED") {
      return {
        status: "INSTRUMENT_DECLINED",
        captureId: null,
        currency: null,
        amountMinor: null,
        customId: null,
        declineIssue: issue,
        statusReason:
          "Your bank or funding source declined this payment. Please try a different card or PayPal funding method.",
      };
    }
    throw new Error(
      data?.details?.[0]?.description ||
        data?.message ||
        `PayPal capture failed (HTTP ${response.status}).`,
    );
  }

  const unit = data?.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  const valueNum = capture?.amount?.value ? Number(capture.amount.value) : NaN;
  const amountMinor = Number.isFinite(valueNum) ? Math.round(valueNum * 100) : null;

  return {
    status: capture?.status ?? data?.status ?? "UNKNOWN",
    captureId: capture?.id ?? null,
    currency: capture?.amount?.currency_code?.toUpperCase() ?? null,
    amountMinor,
    customId: capture?.custom_id ?? unit?.custom_id ?? null,
    statusReason: capture?.status_details?.reason ?? null,
  };
}

export async function verifyPayPalWebhookSignature(params: {
  credentials: PayPalCredentials;
  headers: Headers;
  webhookEvent: unknown;
}): Promise<{ valid: boolean; reason?: string }> {
  if (!params.credentials.webhookId?.trim()) {
    return { valid: false, reason: "PayPal Webhook ID is not configured." };
  }

  const transmissionId = params.headers.get("paypal-transmission-id");
  const transmissionTime = params.headers.get("paypal-transmission-time");
  const certUrl = params.headers.get("paypal-cert-url");
  const authAlgo = params.headers.get("paypal-auth-algo");
  const transmissionSig = params.headers.get("paypal-transmission-sig");

  if (
    !transmissionId ||
    !transmissionTime ||
    !certUrl ||
    !authAlgo ||
    !transmissionSig
  ) {
    return { valid: false, reason: "Missing required PayPal signature headers." };
  }

  if (!isAllowedPayPalCertUrl(certUrl)) {
    return { valid: false, reason: "Untrusted PayPal certificate URL." };
  }

  const accessToken = await getPayPalAccessToken(params.credentials);

  const response = await fetch(
    `${getPayPalApiBase(params.credentials.mode)}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transmission_id: transmissionId,
        transmission_time: transmissionTime,
        cert_url: certUrl,
        auth_algo: authAlgo,
        transmission_sig: transmissionSig,
        webhook_id: params.credentials.webhookId.trim(),
        webhook_event: params.webhookEvent,
      }),
      signal: AbortSignal.timeout(12_000),
    },
  );

  const result = (await response.json().catch(() => null)) as {
    verification_status?: string;
  } | null;

  if (!response.ok || result?.verification_status !== "SUCCESS") {
    return { valid: false, reason: "PayPal webhook signature verification failed." };
  }

  return { valid: true };
}

export async function testPayPalConnection(credentials: PayPalCredentials): Promise<{
  ok: boolean;
  message: string;
}> {
  await getPayPalAccessToken(credentials);
  return {
    ok: true,
    message: `Connected to PayPal (${credentials.mode}) OAuth2 successfully.${
      credentials.webhookId ? "" : " Add Webhook ID to enable webhook verification."
    }`,
  };
}
