import { z } from "zod";
import { BRAND_NAME } from "@/lib/brand";
import { sanitizePlainText } from "@/lib/validators";
import { sha256Hex } from "@/lib/payments/crypto";
import {
  CUSTOMER_METHOD_LABELS,
  CUSTOMER_PAYMENT_METHODS,
  MPESA_SUB_OPTIONS,
  PAYMENT_CURRENCIES,
  PAYMENT_MODES,
  PURCHASABLE_ITEM_TYPES,
  type CustomerPaymentMethod,
  type MpesaSubOption,
  type PaymentCurrency,
} from "@/lib/payments/types";
import {
  isValidBillingCountryCode,
  validatePesaLinkAccountNumber,
  validatePesaLinkPhone,
} from "@/lib/payments/validation";

export const MANUAL_RECEIPT_CODE_RE = /^[A-Z0-9][A-Z0-9\-/]{5,39}$/;

export function formatConsentAmount(
  amountMinor: number,
  currency: PaymentCurrency,
): string {
  const major = (amountMinor / 100).toFixed(currency === "KES" ? 0 : 2);
  return currency === "KES" ? `KES ${Number(major).toLocaleString("en-KE")}` : `$${major} USD`;
}

/**
 * Generates the canonical explicit consent statement hashed (SHA-256) and stored
 * alongside each transaction as tamper-evident proof under Kenya DPA 2019 & GDPR.
 */
export function buildPaymentConsentText(params: {
  consentVersion: string;
  itemTitle: string;
  amountMinor: number;
  currency: PaymentCurrency;
  method: CustomerPaymentMethod;
  mpesaOption?: MpesaSubOption;
  refundPolicySummary: string;
}): string {
  const formattedAmount = formatConsentAmount(params.amountMinor, params.currency);
  const friendlyMethod =
    params.method === "mpesa"
      ? params.mpesaOption === "manual"
        ? "M-Pesa (Paybill / Till / Other M-Pesa)"
        : "M-Pesa Express"
      : CUSTOMER_METHOD_LABELS[params.method];
  return [
    `CONSENT_VERSION=${params.consentVersion}`,
    `MERCHANT=${BRAND_NAME}`,
    `AUTHORIZATION: I explicitly authorize a charge of ${formattedAmount} via ${friendlyMethod} for "${params.itemTitle}".`,
    `TERMS_AND_RISK: I have read and accept the Terms, Educational Risk Disclaimer, and Refund Policy (${params.refundPolicySummary}). I understand this is trading education only — not financial advice or guaranteed returns.`,
    `PRIVACY_AND_PCI: I consent to processing my order and billing metadata strictly to fulfill this purchase via secure third-party payment processors. No raw card numbers or CVV are stored by ${BRAND_NAME}.`,
  ].join("\n");
}

export function hashConsentStatement(statement: string): string {
  return sha256Hex(statement);
}

export const checkoutCreateSchema = z
  .strictObject({
    itemType: z.enum(PURCHASABLE_ITEM_TYPES),
    itemId: z
      .string()
      .trim()
      .min(2, "Invalid item identifier.")
      .max(80, "Invalid item identifier.")
      .regex(/^[a-zA-Z0-9_\-]+$/, "Invalid item identifier format."),
    method: z.enum(CUSTOMER_PAYMENT_METHODS),
    mpesaOption: z.enum(MPESA_SUB_OPTIONS).optional().default("express"),
    currency: z.enum(PAYMENT_CURRENCIES),
    phoneNumber: z
      .string()
      .trim()
      .max(24)
      .optional()
      .nullable(),
    billingName: z
      .string()
      .max(80)
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v) : null)),
    billingCountry: z
      .string()
      .trim()
      .max(4)
      .optional()
      .nullable()
      .transform((v) => (v ? v.toUpperCase() : null)),
    billingPostalCode: z
      .string()
      .max(20)
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v) : null)),
    senderBank: z
      .string()
      .max(64)
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v) : null)),
    senderAccountNumber: z
      .string()
      .max(32)
      .optional()
      .nullable()
      .transform((v) => (v ? v.replace(/\s+/g, "").trim() : null)),
    senderPhone: z
      .string()
      .max(24)
      .optional()
      .nullable()
      .transform((v) => (v ? v.trim() : null)),
    consentVersion: z
      .string()
      .trim()
      .min(2)
      .max(32),
    consentPaymentAuthorization: z.literal(true, {
      error: "You must explicitly authorize the payment amount and method before proceeding.",
    }),
    consentTermsAndRefund: z.literal(true, {
      error: "You must accept the Terms, Refund Policy, and Educational Risk Disclaimer.",
    }),
    consentPrivacyAndProcessor: z.literal(true, {
      error: "You must acknowledge the Privacy & secure payment processing notice.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.method === "card") {
      if (!data.billingName || data.billingName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["billingName"],
          message: "Please enter the cardholder full name as printed on your card.",
        });
      }
      if (!data.billingCountry || !isValidBillingCountryCode(data.billingCountry)) {
        ctx.addIssue({
          code: "custom",
          path: ["billingCountry"],
          message: "Please select your billing country for bank verification.",
        });
      }
    }

    if (data.method === "pesalink") {
      if (!data.senderBank || data.senderBank.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["senderBank"],
          message: "Please select the Kenyan bank you are transferring from.",
        });
      }
      if (!data.billingName || data.billingName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["billingName"],
          message: "Please enter the bank account holder name for transfer matching.",
        });
      }
      if (!data.senderAccountNumber) {
        ctx.addIssue({
          code: "custom",
          path: ["senderAccountNumber"],
          message: "Please enter your bank account number for PesaLink verification.",
        });
      } else {
        const acctCheck = validatePesaLinkAccountNumber(
          data.senderBank || "Other PesaLink-Enabled Bank",
          data.senderAccountNumber,
        );
        if (!acctCheck.ok) {
          ctx.addIssue({
            code: "custom",
            path: ["senderAccountNumber"],
            message: acctCheck.message,
          });
        }
      }
      if (!data.senderPhone) {
        ctx.addIssue({
          code: "custom",
          path: ["senderPhone"],
          message: "Please enter the phone number linked to your PesaLink bank account.",
        });
      } else {
        const phoneCheck = validatePesaLinkPhone(data.senderPhone);
        if (!phoneCheck.ok) {
          ctx.addIssue({
            code: "custom",
            path: ["senderPhone"],
            message: phoneCheck.message,
          });
        }
      }
    }

    if (data.method === "paypal" && data.currency !== "USD") {
      ctx.addIssue({
        code: "custom",
        path: ["currency"],
        message: "PayPal payments must be billed in USD.",
      });
    }
  });

export type CheckoutCreateInput = z.infer<typeof checkoutCreateSchema>;

export const paypalCaptureSchema = z.strictObject({
  reference: z
    .string()
    .trim()
    .regex(/^TTG-\d{6}-[A-F0-9]{8}$/, "Invalid payment reference."),
  orderId: z
    .string()
    .trim()
    .min(8, "Invalid PayPal order ID.")
    .max(64, "Invalid PayPal order ID.")
    .regex(/^[A-Z0-9]+$/i, "Invalid PayPal order ID format."),
});

export const manualReceiptSubmitSchema = z.strictObject({
  reference: z
    .string()
    .trim()
    .regex(/^TTG-\d{6}-[A-F0-9]{8}$/, "Invalid payment reference."),
  receiptCode: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase().replace(/\s+/g, ""))
    .pipe(
      z
        .string()
        .min(6, "Please enter the full M-Pesa or PesaLink confirmation code.")
        .max(40, "Confirmation code is too long.")
        .regex(
          MANUAL_RECEIPT_CODE_RE,
          "Confirmation code must contain only letters, numbers, hyphens, or slashes.",
        ),
    ),
  customerNote: z
    .string()
    .max(280)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v) : null)),
});

export const adminPaymentSettingsSchema = z.strictObject({
  paymentsEnabled: z.boolean(),
  defaultCurrency: z.enum(PAYMENT_CURRENCIES),
  usdToKesRate: z.number().int().min(50).max(500),
  consentVersion: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(32)),
  refundPolicySummary: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(20, "Refund policy summary must be at least 20 characters.").max(1000)),
  mentorshipPaymentsEnabled: z.boolean(),
  receiptEmailEnabled: z.boolean(),
});

export const adminGatewayConfigSchema = z.strictObject({
  displayName: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(80)),
  enabled: z.boolean(),
  mode: z.enum(PAYMENT_MODES),
  supportedCurrencies: z
    .array(z.enum(PAYMENT_CURRENCIES))
    .min(1, "Select at least one supported currency.")
    .max(2),
  publicConfig: z.record(z.string().max(64), z.union([z.string().max(400), z.boolean()])),
  secrets: z
    .record(z.string().max(64), z.string().max(600))
    .optional()
    .default({}),
  clearSecrets: z.array(z.string().max(64)).optional().default([]),
});

export const adminTransactionReviewSchema = z.strictObject({
  decision: z.enum(["APPROVE", "REJECT"]),
  adminReviewNote: z
    .string()
    .max(400)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v) : null)),
  verifiedReceiptCode: z
    .string()
    .max(40)
    .optional()
    .nullable()
    .transform((v) =>
      v ? sanitizePlainText(v).toUpperCase().replace(/\s+/g, "") : null,
    ),
});
