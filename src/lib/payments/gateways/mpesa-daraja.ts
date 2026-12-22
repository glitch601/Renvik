import { isIpInCidr, timingSafeEqualString } from "@/lib/payments/crypto";
import {
  PAYMENT_LIMITS,
  SHORTCODE_NUMERIC_RE,
  validateSafaricomMpesaPhone,
} from "@/lib/payments/validation";
import type { PaymentMode } from "@/lib/payments/types";

/**
 * Official Safaricom Daraja callback egress CIDRs.
 */
export const SAFARICOM_CALLBACK_CIDRS = [
  "196.201.214.0/24",
  "196.201.213.0/24",
  "196.201.212.0/24",
] as const;

export interface DarajaCredentials {
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  callbackSecret: string;
  shortCode: string;
  partyB?: string;
  transactionType: "CustomerPayBillOnline" | "CustomerBuyGoodsOnline";
  accountReferencePrefix?: string;
  enforceIpAllowlist: boolean;
  mode: PaymentMode;
}

function getDarajaBaseUrl(mode: PaymentMode): string {
  return mode === "live"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

function getDarajaTimestamp(date: Date = new Date()): string {
  // Daraja expects EAT (UTC+3) YYYYMMDDHHmmss
  const eat = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    eat.getUTCFullYear(),
    pad(eat.getUTCMonth() + 1),
    pad(eat.getUTCDate()),
    pad(eat.getUTCHours()),
    pad(eat.getUTCMinutes()),
    pad(eat.getUTCSeconds()),
  ].join("");
}

/**
 * Normalizes a Kenyan M-Pesa phone number to 254XXXXXXXXX format.
 * Accepts 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX, 2547XXXXXXXX, 7XXXXXXXX, 1XXXXXXXX.
 */
export function normalizeKenyanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (/^254(7|1)\d{8}$/.test(digits)) {
    return digits;
  }
  if (/^0(7|1)\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  if (/^(7|1)\d{8}$/.test(digits)) {
    return `254${digits}`;
  }
  return null;
}

export function maskKenyanPhone(normalizedPhone: string): string {
  if (normalizedPhone.length < 7) return "••••";
  return `+${normalizedPhone.slice(0, 5)}••••${normalizedPhone.slice(-3)}`;
}

export function isSafaricomCallbackIp(ip: string): boolean {
  const cleaned = ip.trim();
  if (!cleaned) return false;
  return SAFARICOM_CALLBACK_CIDRS.some((cidr) => isIpInCidr(cleaned, cidr));
}

export async function getDarajaAccessToken(
  credentials: DarajaCredentials,
): Promise<string> {
  const basic = Buffer.from(
    `${credentials.consumerKey.trim()}:${credentials.consumerSecret.trim()}`,
    "utf8",
  ).toString("base64");

  const response = await fetch(
    `${getDarajaBaseUrl(credentials.mode)}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: "GET",
      headers: {
        Authorization: `Basic ${basic}`,
      },
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    access_token?: string;
    errorMessage?: string;
  } | null;

  if (!response.ok || !data?.access_token) {
    throw new Error(
      data?.errorMessage || `Daraja OAuth failed (HTTP ${response.status}).`,
    );
  }

  return data.access_token;
}

export async function initiateDarajaStkPush(params: {
  credentials: DarajaCredentials;
  phoneNumber: string;
  amountKes: number;
  reference: string;
  description: string;
  callbackUrlWithToken: string;
}): Promise<{
  checkoutRequestId: string;
  merchantRequestId: string;
  customerMessage: string;
}> {
  const phoneCheck = validateSafaricomMpesaPhone(params.phoneNumber);
  if (!phoneCheck.ok) {
    throw new Error(phoneCheck.message);
  }
  const normalizedPhone = phoneCheck.normalized;

  const amountWhole = Math.round(params.amountKes);
  if (amountWhole < PAYMENT_LIMITS.MPESA_STK_MIN_KES_MINOR / 100) {
    throw new Error("Minimum M-Pesa STK Push amount is KES 1.");
  }
  if (amountWhole > PAYMENT_LIMITS.MPESA_STK_MAX_KES_MINOR / 100) {
    throw new Error("Maximum M-Pesa single-transaction amount is KES 250,000.");
  }

  const shortCode = params.credentials.shortCode.trim();
  const partyB = params.credentials.partyB?.trim() || shortCode;
  if (!SHORTCODE_NUMERIC_RE.test(shortCode)) {
    throw new Error("Daraja BusinessShortCode must be a 5–7 digit numeric shortcode.");
  }
  if (!SHORTCODE_NUMERIC_RE.test(partyB)) {
    throw new Error("Daraja PartyB / Till number must be a 5–7 digit numeric shortcode.");
  }
  if (
    params.credentials.mode === "live" &&
    !params.callbackUrlWithToken.startsWith("https://")
  ) {
    throw new Error("Live Daraja STK Push requires an HTTPS CallBackURL.");
  }

  const accessToken = await getDarajaAccessToken(params.credentials);
  const timestamp = getDarajaTimestamp();
  const password = Buffer.from(
    `${shortCode}${params.credentials.passkey.trim()}${timestamp}`,
    "utf8",
  ).toString("base64");

  const refSuffix = params.reference.replace(/[^A-Z0-9]/gi, "").slice(-8);
  const prefix = (params.credentials.accountReferencePrefix || "TTG")
    .replace(/[^A-Z0-9]/gi, "")
    .slice(0, 4);
  const accountReference = `${prefix}${refSuffix}`.slice(0, 12);

  const response = await fetch(
    `${getDarajaBaseUrl(params.credentials.mode)}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: params.credentials.transactionType,
        Amount: amountWhole,
        PartyA: normalizedPhone,
        PartyB: partyB,
        PhoneNumber: normalizedPhone,
        CallBackURL: params.callbackUrlWithToken,
        AccountReference: accountReference,
        TransactionDesc: params.description.replace(/[^A-Za-z0-9 ]/g, "").slice(0, 13) || "TTG Course",
      }),
      signal: AbortSignal.timeout(15_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    ResponseCode?: string;
    ResponseDescription?: string;
    CustomerMessage?: string;
    CheckoutRequestID?: string;
    MerchantRequestID?: string;
    errorMessage?: string;
  } | null;

  if (
    !response.ok ||
    data?.ResponseCode !== "0" ||
    !data.CheckoutRequestID
  ) {
    throw new Error(
      data?.errorMessage ||
        data?.ResponseDescription ||
        `M-Pesa STK Push failed (HTTP ${response.status}).`,
    );
  }

  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID ?? "",
    customerMessage:
      data.CustomerMessage ||
      "Check your phone and enter your M-Pesa PIN to complete the payment.",
  };
}

export async function queryDarajaStkPushStatus(params: {
  credentials: DarajaCredentials;
  checkoutRequestId: string;
}): Promise<{
  resultCode: string;
  resultDesc: string;
}> {
  const accessToken = await getDarajaAccessToken(params.credentials);
  const timestamp = getDarajaTimestamp();
  const shortCode = params.credentials.shortCode.trim();
  const password = Buffer.from(
    `${shortCode}${params.credentials.passkey.trim()}${timestamp}`,
    "utf8",
  ).toString("base64");

  const response = await fetch(
    `${getDarajaBaseUrl(params.credentials.mode)}/mpesa/stkpushquery/v1/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: params.checkoutRequestId,
      }),
      signal: AbortSignal.timeout(12_000),
    },
  );

  const data = (await response.json().catch(() => null)) as {
    ResultCode?: string | number;
    ResultDesc?: string;
    errorMessage?: string;
  } | null;

  if (!response.ok || data?.ResultCode === undefined) {
    throw new Error(
      data?.errorMessage || `Daraja STK query failed (HTTP ${response.status}).`,
    );
  }

  return {
    resultCode: String(data.ResultCode),
    resultDesc: data.ResultDesc ?? "",
  };
}

export function verifyDarajaCallbackRequest(params: {
  providedToken: string | null;
  expectedToken: string;
  clientIp: string;
  mode: PaymentMode;
  enforceIpAllowlist: boolean;
}): { valid: boolean; reason?: string } {
  if (!params.expectedToken?.trim()) {
    return { valid: false, reason: "Daraja callback secret is not configured." };
  }
  if (!params.providedToken?.trim()) {
    return { valid: false, reason: "Missing callback secret token." };
  }
  if (!timingSafeEqualString(params.providedToken.trim(), params.expectedToken.trim())) {
    return { valid: false, reason: "Invalid callback secret token." };
  }

  if (params.mode === "live" && params.enforceIpAllowlist) {
    if (!isSafaricomCallbackIp(params.clientIp)) {
      return { valid: false, reason: "Callback source IP is not in Safaricom official CIDRs." };
    }
  }

  return { valid: true };
}

export async function testDarajaConnection(credentials: DarajaCredentials): Promise<{
  ok: boolean;
  message: string;
}> {
  await getDarajaAccessToken(credentials);
  return {
    ok: true,
    message: `Connected to Safaricom Daraja (${credentials.mode}) OAuth successfully.${
      credentials.mode === "live" && !credentials.enforceIpAllowlist
        ? " Enable Safaricom IP allowlist before accepting live payments."
        : ""
    }`,
  };
}
