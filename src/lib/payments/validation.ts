import type {
  CustomerPaymentMethod,
  MpesaSubOption,
  PaymentCurrency,
} from "@/lib/payments/types";

/**
 * Authoritative bank/network transaction limits (in minor units: cents for USD, x100 for KES).
 */
export const PAYMENT_LIMITS = {
  CARD_MIN_USD_CENTS: 50, // Stripe $0.50 USD minimum
  CARD_MAX_USD_CENTS: 100_000_00, // $100,000 USD
  CARD_MIN_KES_MINOR: 70_00, // ~KES 70 minimum (meets ~$0.50 USD equivalent)
  CARD_MAX_KES_MINOR: 15_000_000_00, // KES 15,000,000

  MPESA_STK_MIN_KES_MINOR: 1_00, // KES 1
  MPESA_STK_MAX_KES_MINOR: 250_000_00, // CBK / Safaricom KES 250,000 single-tx limit

  PESALINK_MIN_KES_MINOR: 10_00, // KES 10
  PESALINK_MAX_KES_MINOR: 999_999_00, // IPSL KES 999,999 hard single-tx limit

  PAYPAL_MIN_USD_CENTS: 100, // $1.00 USD
  PAYPAL_MAX_USD_CENTS: 10_000_00, // $10,000 USD
} as const;

export const SAFARICOM_PREFIX_RE =
  /^254(70\d|71\d|72\d|74[0-3568]|75[7-9]|76[89]|79\d|11[0-5])\d{6}$/;

const GENERAL_KENYAN_MOBILE_RE = /^254(7|1)\d{8}$/;

export const MPESA_RECEIPT_RE = /^[A-Z0-9]{10,16}$/;
export const SHORTCODE_NUMERIC_RE = /^\d{5,7}$/;

export const BILLING_COUNTRIES = [
  { code: "KE", name: "Kenya" },
  { code: "UG", name: "Uganda" },
  { code: "TZ", name: "Tanzania" },
  { code: "RW", name: "Rwanda" },
  { code: "NG", name: "Nigeria" },
  { code: "ZA", name: "South Africa" },
  { code: "GH", name: "Ghana" },
  { code: "EG", name: "Egypt" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "NL", name: "Netherlands" },
  { code: "SG", name: "Singapore" },
  { code: "IN", name: "India" },
  { code: "ET", name: "Ethiopia" },
  { code: "ZM", name: "Zambia" },
  { code: "BW", name: "Botswana" },
  { code: "MU", name: "Mauritius" },
] as const;

const COUNTRY_CODE_SET = new Set<string>(BILLING_COUNTRIES.map((c) => c.code));

export function isValidBillingCountryCode(code: string): boolean {
  const upper = code.trim().toUpperCase();
  return COUNTRY_CODE_SET.has(upper) || /^[A-Z]{2}$/.test(upper);
}

export const PESALINK_BANKS = [
  "Equity Bank Kenya",
  "KCB Bank Kenya",
  "Co-operative Bank of Kenya",
  "NCBA Bank",
  "Absa Bank Kenya",
  "Stanbic Bank Kenya",
  "Diamond Trust Bank (DTB)",
  "I&M Bank Kenya",
  "Standard Chartered Kenya",
  "Family Bank",
  "HF Group (HFC)",
  "Sidian Bank",
  "Prime Bank",
  "Bank of Africa Kenya",
  "National Bank of Kenya",
  "Gulf African Bank",
  "Other PesaLink-Enabled Bank",
] as const;

export function normalizeKenyanMobileDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (GENERAL_KENYAN_MOBILE_RE.test(digits)) {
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

/**
 * Validates that a phone number is a valid Safaricom line eligible for M-Pesa STK Push.
 * Flags Airtel/Telkom numbers cleanly so users know to switch to Paybill / Till / Other.
 */
export function validateSafaricomMpesaPhone(raw: string):
  | { ok: true; normalized: string }
  | { ok: false; isOtherKenyanNetwork: boolean; message: string } {
  const normalized = normalizeKenyanMobileDigits(raw);
  if (!normalized) {
    return {
      ok: false,
      isOtherKenyanNetwork: false,
      message:
        "Enter a valid Kenyan Safaricom number (e.g. 0712 345 678, 0112 345 678, or 254712345678).",
    };
  }

  if (!SAFARICOM_PREFIX_RE.test(normalized)) {
    return {
      ok: false,
      isOtherKenyanNetwork: true,
      message:
        "This looks like a non-Safaricom number (Airtel/Telkom). Instant M-Pesa Express works on Safaricom lines (070x–072x, 074x, 0757–0759, 0768–0769, 079x, 0110–0115). Switch to 'Paybill / Till / Other' to pay from another network.",
    };
  }

  return { ok: true, normalized };
}

/**
 * Validates real-world network / issuer minimum & maximum transaction limits.
 */
export function validateMethodAmountLimits(params: {
  method: CustomerPaymentMethod;
  mpesaOption?: MpesaSubOption;
  amountMinor: number;
  currency: PaymentCurrency;
}): { ok: true } | { ok: false; message: string } {
  const { method, amountMinor, currency } = params;

  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    return { ok: false, message: "Invalid transaction amount." };
  }

  if (method === "card") {
    if (currency === "USD") {
      if (amountMinor < PAYMENT_LIMITS.CARD_MIN_USD_CENTS) {
        return { ok: false, message: "Minimum card payment is $0.50 USD." };
      }
      if (amountMinor > PAYMENT_LIMITS.CARD_MAX_USD_CENTS) {
        return { ok: false, message: "Card payment exceeds maximum single-transaction limit ($100,000 USD)." };
      }
    } else {
      if (amountMinor < PAYMENT_LIMITS.CARD_MIN_KES_MINOR) {
        return { ok: false, message: "Minimum KES card payment is KES 70." };
      }
      if (amountMinor > PAYMENT_LIMITS.CARD_MAX_KES_MINOR) {
        return { ok: false, message: "Card payment exceeds maximum single-transaction limit." };
      }
    }
    return { ok: true };
  }

  if (method === "paypal") {
    if (currency !== "USD") {
      return {
        ok: false,
        message: "PayPal transactions must be billed in USD (KES is not supported for direct PayPal checkout).",
      };
    }
    if (amountMinor < PAYMENT_LIMITS.PAYPAL_MIN_USD_CENTS) {
      return { ok: false, message: "Minimum PayPal payment is $1.00 USD." };
    }
    if (amountMinor > PAYMENT_LIMITS.PAYPAL_MAX_USD_CENTS) {
      return { ok: false, message: "PayPal payment exceeds maximum single-transaction limit ($10,000 USD)." };
    }
    return { ok: true };
  }

  if (method === "mpesa") {
    if (currency !== "KES") {
      return { ok: false, message: "M-Pesa payments must be billed in KES." };
    }
    if (amountMinor < PAYMENT_LIMITS.MPESA_STK_MIN_KES_MINOR) {
      return { ok: false, message: "Minimum M-Pesa payment is KES 1." };
    }
    if (amountMinor > PAYMENT_LIMITS.MPESA_STK_MAX_KES_MINOR) {
      return {
        ok: false,
        message:
          "Amount exceeds the M-Pesa single-transaction limit of KES 250,000. Please use PesaLink or Card instead.",
      };
    }
    return { ok: true };
  }

  if (method === "pesalink") {
    if (currency !== "KES") {
      return { ok: false, message: "PesaLink transfers must be billed in KES." };
    }
    if (amountMinor < PAYMENT_LIMITS.PESALINK_MIN_KES_MINOR) {
      return { ok: false, message: "Minimum PesaLink transfer is KES 10." };
    }
    if (amountMinor > PAYMENT_LIMITS.PESALINK_MAX_KES_MINOR) {
      return {
        ok: false,
        message:
          "Amount exceeds the PesaLink single-transfer limit of KES 999,999. Contact support for split bank invoices.",
      };
    }
    return { ok: true };
  }

  return { ok: true };
}

/* ============================================================================
   CARD VALIDATION HELPERS (STRICTLY CLIENT-SIDE ONLY — NEVER SEND PAN/CVV TO SERVER)
============================================================================ */

export type CardBrand =
  | "VISA"
  | "MASTERCARD"
  | "AMEX"
  | "DISCOVER"
  | "VERVE"
  | "UNKNOWN";

export function stripDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function detectCardBrand(rawOrDigits: string): CardBrand {
  const digits = stripDigits(rawOrDigits);
  if (!digits) return "UNKNOWN";
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return "MASTERCARD";
  }
  if (/^3[47]/.test(digits)) return "AMEX";
  if (/^(6011|65|64[4-9])/.test(digits)) return "DISCOVER";
  if (/^(506(099|1)|6500(02|0[3-9]|[1-9])|507(865|87|88|89|9))/.test(digits)) {
    return "VERVE";
  }
  return "UNKNOWN";
}

/**
 * ISO/IEC 7812 Luhn mod-10 checksum used by Visa, Mastercard, Amex & Discover.
 */
export function passesLuhnCheck(rawOrDigits: string): boolean {
  const digits = stripDigits(rawOrDigits);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (!Number.isInteger(digit)) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatCardNumberInput(raw: string): string {
  const digits = stripDigits(raw).slice(0, 19);
  const brand = detectCardBrand(digits);
  if (brand === "AMEX") {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function formatCardExpiryInput(raw: string): string {
  const digits = stripDigits(raw).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2, 4)}`;
}

export function validateCardNumber(raw: string):
  | { ok: true; brand: CardBrand; last4: string }
  | { ok: false; brand: CardBrand; message: string } {
  const digits = stripDigits(raw);
  const brand = detectCardBrand(digits);
  if (!digits) {
    return { ok: false, brand, message: "Enter your card number." };
  }
  if (brand === "AMEX" && digits.length !== 15) {
    return { ok: false, brand, message: "American Express card numbers must be 15 digits." };
  }
  if (brand !== "AMEX" && (digits.length < 13 || digits.length > 19)) {
    return { ok: false, brand, message: "Enter a valid card number (13–19 digits)." };
  }
  if (!passesLuhnCheck(digits)) {
    return { ok: false, brand, message: "Invalid card number. Please double-check the digits." };
  }
  return { ok: true, brand, last4: digits.slice(-4) };
}

export function validateCardExpiry(
  raw: string,
  now: Date = new Date(),
): { ok: true; month: number; year: number } | { ok: false; message: string } {
  const digits = stripDigits(raw);
  if (digits.length !== 4) {
    return { ok: false, message: "Enter expiry date as MM / YY." };
  }
  const month = Number(digits.slice(0, 2));
  const yy = Number(digits.slice(2, 4));
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return { ok: false, message: "Expiry month must be between 01 and 12." };
  }
  const year = 2000 + yy;
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { ok: false, message: "This card has expired. Please use a valid card." };
  }
  if (year > currentYear + 25) {
    return { ok: false, message: "Please check the expiry year on your card." };
  }
  return { ok: true, month, year };
}

export function validateCardCvv(
  raw: string,
  brand: CardBrand,
): { ok: true } | { ok: false; message: string } {
  const digits = stripDigits(raw);
  const expected = brand === "AMEX" ? 4 : 3;
  if (!digits) {
    return {
      ok: false,
      message:
        brand === "AMEX"
          ? "Enter the 4-digit security code (CID) on the front of your card."
          : "Enter the 3-digit CVV/CVC on the back of your card.",
    };
  }
  if (brand === "AMEX" ? digits.length !== 4 : digits.length !== 3) {
    return {
      ok: false,
      message:
        brand === "AMEX"
          ? "American Express security code must be 4 digits."
          : `CVV / CVC must be ${expected} digits.`,
    };
  }
  return { ok: true };
}

/* ============================================================================
   KENYAN PESALINK PER-BANK ACCOUNT & PHONE VALIDATION
============================================================================ */

export interface PesaLinkBankProfile {
  name: string;
  code: string;
  minDigits: number;
  maxDigits: number;
  hint: string;
}

export const PESALINK_BANK_PROFILES: readonly PesaLinkBankProfile[] = [
  { name: "Equity Bank Kenya", code: "68", minDigits: 10, maxDigits: 14, hint: "Typically 13 digits (e.g. 0240...)" },
  { name: "KCB Bank Kenya", code: "01", minDigits: 10, maxDigits: 12, hint: "Typically 10 digits" },
  { name: "Co-operative Bank of Kenya", code: "11", minDigits: 13, maxDigits: 14, hint: "Typically 13–14 digits (e.g. 011...)" },
  { name: "NCBA Bank", code: "07", minDigits: 10, maxDigits: 12, hint: "Typically 10 digits" },
  { name: "Absa Bank Kenya", code: "03", minDigits: 10, maxDigits: 12, hint: "Typically 10 digits" },
  { name: "Stanbic Bank Kenya", code: "31", minDigits: 10, maxDigits: 13, hint: "Typically 10–12 digits" },
  { name: "Diamond Trust Bank (DTB)", code: "63", minDigits: 10, maxDigits: 13, hint: "Typically 10–13 digits" },
  { name: "I&M Bank Kenya", code: "57", minDigits: 12, maxDigits: 14, hint: "Typically 12–14 digits" },
  { name: "Standard Chartered Kenya", code: "02", minDigits: 10, maxDigits: 14, hint: "Typically 10–13 digits" },
  { name: "Family Bank", code: "70", minDigits: 10, maxDigits: 14, hint: "Typically 12–13 digits" },
  { name: "HF Group (HFC)", code: "61", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "Sidian Bank", code: "66", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "Prime Bank", code: "10", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "Bank of Africa Kenya", code: "19", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "National Bank of Kenya", code: "12", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "Gulf African Bank", code: "72", minDigits: 8, maxDigits: 16, hint: "8–16 digits" },
  { name: "Other PesaLink-Enabled Bank", code: "99", minDigits: 8, maxDigits: 18, hint: "8–18 digits" },
] as const;

export function getPesaLinkBankProfile(bankName: string): PesaLinkBankProfile {
  return (
    PESALINK_BANK_PROFILES.find((b) => b.name === bankName) ??
    PESALINK_BANK_PROFILES[PESALINK_BANK_PROFILES.length - 1]!
  );
}

export function validatePesaLinkAccountNumber(
  bankName: string,
  rawAccount: string,
): { ok: true; masked: string } | { ok: false; message: string } {
  const digits = stripDigits(rawAccount);
  const profile = getPesaLinkBankProfile(bankName);

  if (!digits) {
    return {
      ok: false,
      message: `Enter your ${profile.name} bank account number.`,
    };
  }
  if (!/^\d+$/.test(digits)) {
    return {
      ok: false,
      message: "Bank account number must contain digits only.",
    };
  }
  if (digits.length < profile.minDigits || digits.length > profile.maxDigits) {
    return {
      ok: false,
      message: `${profile.name} account numbers should be ${profile.minDigits}–${profile.maxDigits} digits (${profile.hint}).`,
    };
  }
  return { ok: true, masked: `••••${digits.slice(-4)}` };
}

export function validatePesaLinkPhone(rawPhone: string):
  | { ok: true; normalized: string; masked: string }
  | { ok: false; message: string } {
  const normalized = normalizeKenyanMobileDigits(rawPhone);
  if (!normalized) {
    return {
      ok: false,
      message:
        "Enter the Kenyan mobile number linked to your bank / PesaLink (e.g. 0712 345 678).",
    };
  }
  return {
    ok: true,
    normalized,
    masked: `+${normalized.slice(0, 5)}••••${normalized.slice(-3)}`,
  };
}

/**
 * Translates Safaricom Daraja STK result codes into clear, actionable customer messages.
 */
export function mapDarajaResultCode(code: string | number): string {
  const c = String(code);
  switch (c) {
    case "0":
      return "Payment confirmed successfully.";
    case "1":
      return "Your M-Pesa balance is insufficient for this payment. Please top up and try again, or choose another payment method.";
    case "1001":
      return "Unable to lock your M-Pesa wallet — another transaction may be in progress. Wait a moment and retry.";
    case "1019":
      return "The M-Pesa prompt expired before it was completed. Tap Try Again to send a fresh prompt.";
    case "1025":
      return "An error occurred while sending the M-Pesa prompt to your phone. Please retry or use Paybill / Till.";
    case "1032":
      return "It looks like you cancelled the M-Pesa prompt. Ready to try again?";
    case "1037":
      return "We couldn't reach your phone — make sure your screen is unlocked and you have network signal, then retry.";
    case "2001":
      return "The M-Pesa PIN entered was incorrect. Please retry the prompt and check your PIN carefully.";
    default:
      return "The M-Pesa payment was not completed. Please try again or switch to another payment method.";
  }
}
