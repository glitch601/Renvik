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
