export const PAYMENT_PROVIDERS = [
  "STRIPE",
  "PAYPAL",
  "PAYSTACK",
  "MPESA_DARAJA",
  "PESALINK_DIRECT",
  "MPESA_MANUAL",
] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_CHANNELS = [
  "CARD",
  "PAYPAL",
  "MPESA_STK",
  "MPESA_MANUAL",
  "PESALINK",
] as const;

export type PaymentChannel = (typeof PAYMENT_CHANNELS)[number];

export const PAYMENT_CURRENCIES = ["USD", "KES"] as const;
export type PaymentCurrency = (typeof PAYMENT_CURRENCIES)[number];

export const CUSTOMER_PAYMENT_METHODS = [
  "mpesa",
  "card",
  "paypal",
  "pesalink",
] as const;
export type CustomerPaymentMethod = (typeof CUSTOMER_PAYMENT_METHODS)[number];

export const MPESA_SUB_OPTIONS = ["express", "manual"] as const;
export type MpesaSubOption = (typeof MPESA_SUB_OPTIONS)[number];

export interface CustomerMethodPublicMeta {
  id: CustomerPaymentMethod;
  label: string;
  subtitle: string;
  currencies: PaymentCurrency[];
  badges: string[];
  speedLabel: string;
}

export interface CustomerCheckoutConfig {
  defaultCurrency: PaymentCurrency;
  usdToKesRate: number;
  consentVersion: string;
  refundPolicySummary: string;
  inlineCardTokenKey?: string | null;
  methods: CustomerMethodPublicMeta[];
}

export interface AdminCustomerMethodStatus {
  id: CustomerPaymentMethod;
  label: string;
  status: "live" | "maintenance";
  activeBackendLabel: string | null;
  primaryProvider: PaymentProvider;
  fallbackProviders: PaymentProvider[];
}

export const CUSTOMER_METHOD_LABELS: Record<CustomerPaymentMethod, string> = {
  mpesa: "M-Pesa",
  card: "Credit or Debit Card",
  paypal: "PayPal",
  pesalink: "PesaLink Bank Transfer",
};

export const PAYMENT_MODES = ["sandbox", "live"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const PAYMENT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "AWAITING_VERIFICATION",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
  "EXPIRED",
  "REFUNDED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PURCHASABLE_ITEM_TYPES = [
  "CRASH_COURSE_MODULE",
  "MANAGED_COURSE",
  "MENTORSHIP",
] as const;

export type PurchasableItemType = (typeof PURCHASABLE_ITEM_TYPES)[number];

export const BILLING_INTERVALS = ["ONE_TIME", "MONTHLY", "QUARTERLY"] as const;
export type BillingInterval = (typeof BILLING_INTERVALS)[number];

export interface GatewayFieldSpec {
  key: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  type?: "text" | "password" | "url" | "select" | "boolean";
  options?: readonly { label: string; value: string }[];
}

export interface GatewayMetadata {
  provider: PaymentProvider;
  defaultDisplayName: string;
  shortLabel: string;
  description: string;
  channels: readonly PaymentChannel[];
  defaultCurrencies: readonly PaymentCurrency[];
  supportsSandbox: boolean;
  supportsAutoVerification: boolean;
  pciScopeLabel: string;
  webhookPath: string | null;
  publicFields: readonly GatewayFieldSpec[];
  secretFields: readonly GatewayFieldSpec[];
  docsUrl: string;
}

export const GATEWAY_METADATA: Record<PaymentProvider, GatewayMetadata> = {
  STRIPE: {
    provider: "STRIPE",
    defaultDisplayName: "Stripe (Cards & Global Checkout)",
    shortLabel: "Stripe",
    description:
      "PCI Level 1 hosted Checkout for Visa, Mastercard, Apple Pay, and Google Pay. Raw card data never touches our servers (SAQ A).",
    channels: ["CARD"],
    defaultCurrencies: ["USD", "KES"],
    supportsSandbox: true,
    supportsAutoVerification: true,
    pciScopeLabel: "PCI-DSS SAQ A (Hosted Redirect)",
    webhookPath: "/api/payments/webhooks/stripe",
    publicFields: [
      {
        key: "publishableKey",
        label: "Publishable Key",
        placeholder: "pk_test_... or pk_live_...",
        helpText: "Public identifier used for mode verification (never secret).",
        type: "text",
      },
      {
        key: "statementDescriptor",
        label: "Statement Descriptor",
        placeholder: "TRADERS GUILD",
        helpText: "Short label shown on the learner's card statement (max 22 chars).",
        type: "text",
      },
    ],
    secretFields: [
      {
        key: "secretKey",
        label: "Secret API Key",
        placeholder: "sk_test_... or sk_live_... (or rk_live_...)",
        helpText: "Prefer a restricted Stripe key with Checkout Sessions write access only.",
        required: true,
        type: "password",
      },
      {
        key: "webhookSecret",
        label: "Webhook Signing Secret",
        placeholder: "whsec_...",
        helpText: "Required for cryptographic HMAC-SHA256 verification of Stripe webhooks.",
        required: true,
        type: "password",
      },
    ],
    docsUrl: "https://dashboard.stripe.com/apikeys",
  },
  PAYPAL: {
    provider: "PAYPAL",
    defaultDisplayName: "PayPal (Orders v2)",
    shortLabel: "PayPal",
    description:
      "Global PayPal wallet & PayPal card checkout using server-side Orders v2 create/capture and PayPal webhook signature verification.",
    channels: ["PAYPAL"],
    defaultCurrencies: ["USD"],
    supportsSandbox: true,
    supportsAutoVerification: true,
    pciScopeLabel: "PCI-DSS SAQ A (Hosted Approval)",
    webhookPath: "/api/payments/webhooks/paypal",
    publicFields: [
      {
        key: "clientId",
        label: "Client ID",
        placeholder: "AaBbCc...",
        helpText: "From your PayPal Developer Dashboard app.",
        required: true,
        type: "text",
      },
      {
        key: "webhookId",
        label: "Webhook ID",
        placeholder: "WH-...",
        helpText: "Required to verify incoming PayPal webhook events.",
        type: "text",
      },
    ],
    secretFields: [
      {
        key: "clientSecret",
        label: "Client Secret",
        placeholder: "EEFfGg...",
        helpText: "Encrypted at rest with AES-256-GCM. Never exposed to the browser.",
        required: true,
        type: "password",
      },
    ],
    docsUrl: "https://developer.paypal.com/dashboard/applications",
  },
  PAYSTACK: {
    provider: "PAYSTACK",
    defaultDisplayName: "Paystack Kenya (Card, M-Pesa & PesaLink)",
    shortLabel: "Paystack KE",
    description:
      "Unified Kenyan aggregator supporting Visa/Mastercard, M-Pesa STK, and automated PesaLink bank transfers through a single hosted checkout with HMAC-SHA512 webhooks.",
    channels: ["CARD", "MPESA_STK", "PESALINK"],
    defaultCurrencies: ["KES", "USD"],
    supportsSandbox: true,
    supportsAutoVerification: true,
    pciScopeLabel: "PCI-DSS SAQ A (Hosted Checkout)",
    webhookPath: "/api/payments/webhooks/paystack",
    publicFields: [
      {
        key: "publicKey",
        label: "Public Key",
        placeholder: "pk_test_... or pk_live_...",
        helpText: "Identifies your Paystack Kenya merchant account.",
        type: "text",
      },
      {
        key: "enableCard",
        label: "Allow Card Payments via Paystack",
        type: "boolean",
      },
      {
        key: "enableMpesa",
        label: "Allow M-Pesa via Paystack",
        type: "boolean",
      },
      {
        key: "enablePesalink",
        label: "Allow PesaLink Bank Transfer via Paystack",
        type: "boolean",
      },
    ],
    secretFields: [
      {
        key: "secretKey",
        label: "Secret Key",
        placeholder: "sk_test_... or sk_live_...",
        helpText: "Used for server-side initialization, verification, and HMAC-SHA512 webhook signing.",
        required: true,
        type: "password",
      },
    ],
    docsUrl: "https://dashboard.paystack.com/#/settings/developers",
  },
  MPESA_DARAJA: {
    provider: "MPESA_DARAJA",
    defaultDisplayName: "Safaricom M-Pesa Daraja (STK Push)",
    shortLabel: "M-Pesa Daraja",
    description:
      "Direct Safaricom Daraja STK Push (Lipa na M-Pesa Online) supporting both Paybill and Buy Goods Till numbers with callback token, IP allowlist, and status query reconciliation.",
    channels: ["MPESA_STK"],
    defaultCurrencies: ["KES"],
    supportsSandbox: true,
    supportsAutoVerification: true,
    pciScopeLabel: "Direct Telco Prompt (No Card Data)",
    webhookPath: "/api/payments/webhooks/mpesa",
    publicFields: [
      {
        key: "transactionType",
        label: "Account Type",
        type: "select",
        options: [
          { label: "Paybill (CustomerPayBillOnline)", value: "CustomerPayBillOnline" },
          { label: "Buy Goods Till (CustomerBuyGoodsOnline)", value: "CustomerBuyGoodsOnline" },
        ],
      },
      {
        key: "shortCode",
        label: "Business Shortcode (Paybill / Store Number)",
        placeholder: "174379 (sandbox) or live Paybill/HO",
        helpText: "For Till payments, enter the Head Office / Store number here.",
        required: true,
        type: "text",
      },
      {
        key: "partyB",
        label: "Till / PartyB Number (Optional)",
        placeholder: "Leave blank to match Business Shortcode",
        helpText: "Required for Buy Goods Till when Till number differs from Store number.",
        type: "text",
      },
      {
        key: "accountReferencePrefix",
        label: "Account Reference Prefix",
        placeholder: "TTG",
        helpText: "Shown in the M-Pesa prompt (max 12 chars combined with reference).",
        type: "text",
      },
      {
        key: "enforceIpAllowlist",
        label: "Enforce Safaricom Official Callback IP Allowlist (Live)",
        helpText: "Restricts live callbacks to Safaricom CIDRs (196.201.212–214.0/24).",
        type: "boolean",
      },
    ],
    secretFields: [
      {
        key: "consumerKey",
        label: "Consumer Key",
        placeholder: "Daraja App Consumer Key",
        required: true,
        type: "password",
      },
      {
        key: "consumerSecret",
        label: "Consumer Secret",
        placeholder: "Daraja App Consumer Secret",
        required: true,
        type: "password",
      },
      {
        key: "passkey",
        label: "Lipa na M-Pesa Online Passkey",
        placeholder: "Passkey for STK Push password generation",
        required: true,
        type: "password",
      },
      {
        key: "callbackSecret",
        label: "Webhook Callback Secret Token",
        placeholder: "32+ char random secret appended as ?token=",
        helpText: "Required to reject spoofed callback requests to your M-Pesa webhook URL.",
        required: true,
        type: "password",
      },
    ],
    docsUrl: "https://developer.safaricom.co.ke/MyApps",
  },
  PESALINK_DIRECT: {
    provider: "PESALINK_DIRECT",
    defaultDisplayName: "PesaLink Direct Bank Transfer (Admin Verified)",
    shortLabel: "PesaLink Direct",
    description:
      "Display your Kenyan bank account / PesaLink details so learners transfer instantly using a unique TTG payment reference. Unlocked only after admin confirmation.",
    channels: ["PESALINK"],
    defaultCurrencies: ["KES", "USD"],
    supportsSandbox: false,
    supportsAutoVerification: false,
    pciScopeLabel: "Manual Bank Verification (No Card Data)",
    webhookPath: null,
    publicFields: [
      {
        key: "bankName",
        label: "Bank Name",
        placeholder: "e.g. Equity Bank Kenya / KCB / Co-operative Bank",
        required: true,
        type: "text",
      },
      {
        key: "accountName",
        label: "Account Name",
        placeholder: "The Trader's Guild Ltd",
        required: true,
        type: "text",
      },
      {
        key: "accountNumber",
        label: "Bank Account Number",
        placeholder: "Enter account number",
        required: true,
        type: "text",
      },
      {
        key: "pesalinkCode",
        label: "PesaLink Phone / Alias (Optional)",
        placeholder: "e.g. +2547... or linked alias",
        type: "text",
      },
      {
        key: "branchName",
        label: "Branch (Optional)",
        placeholder: "e.g. Nairobi Westlands",
        type: "text",
      },
      {
        key: "instructions",
        label: "Transfer Instructions",
        placeholder: "Send exact amount via PesaLink and paste your bank confirmation reference below.",
        type: "text",
      },
    ],
    secretFields: [],
    docsUrl: "https://ipsl.co.ke/",
  },
  MPESA_MANUAL: {
    provider: "MPESA_MANUAL",
    defaultDisplayName: "Other M-Pesa (Paybill / Till / Pochi Manual)",
    shortLabel: "M-Pesa Paybill/Till",
    description:
      "Accept manual Lipa na M-Pesa Paybill, Buy Goods Till, or Pochi la Biashara payments (e.g. Airtel-to-M-Pesa or offline users) verified by admin before unlocking.",
    channels: ["MPESA_MANUAL"],
    defaultCurrencies: ["KES"],
    supportsSandbox: false,
    supportsAutoVerification: false,
    pciScopeLabel: "Manual Receipt Verification (No Card Data)",
    webhookPath: null,
    publicFields: [
      {
        key: "optionType",
        label: "M-Pesa Payment Type",
        type: "select",
        options: [
          { label: "Paybill Number", value: "PAYBILL" },
          { label: "Buy Goods Till", value: "TILL" },
          { label: "Pochi la Biashara / Send Money", value: "POCHI" },
        ],
      },
      {
        key: "businessName",
        label: "Registered Business / Recipient Name",
        placeholder: "The Trader's Guild",
        required: true,
        type: "text",
      },
      {
        key: "paybillOrTillNumber",
        label: "Paybill / Till / Phone Number",
        placeholder: "e.g. 247247 or 5123456 or 07...",
        required: true,
        type: "text",
      },
      {
        key: "accountReferenceNote",
        label: "Account Number Instruction (for Paybill)",
        placeholder: "Use your unique TTG reference as the Account Number.",
        type: "text",
      },
      {
        key: "instructions",
        label: "Additional Instructions (Optional)",
        placeholder: "Also supports Airtel Money to M-Pesa interoperability where enabled.",
        type: "text",
      },
    ],
    secretFields: [],
    docsUrl: "https://www.safaricom.co.ke/main-mpesa/m-pesa-for-business",
  },
};

export interface PublicPaymentSettings {
  paymentsEnabled: boolean;
  defaultCurrency: PaymentCurrency;
  usdToKesRate: number;
  consentVersion: string;
  refundPolicySummary: string;
  mentorshipPaymentsEnabled: boolean;
  receiptEmailEnabled: boolean;
}

export interface AdminGatewayConfigView {
  provider: PaymentProvider;
  displayName: string;
  enabled: boolean;
  mode: PaymentMode;
  supportedCurrencies: PaymentCurrency[];
  publicConfig: Record<string, string | boolean>;
  secretConfigured: Record<string, boolean>;
  secretHints: Record<string, string>;
  ready: boolean;
  missingRequirements: string[];
  webhookUrl: string | null;
  lastTestedAt: string | null;
  lastTestStatus: "ok" | "error" | null;
  lastTestMessage: string | null;
  updatedAt: string | null;
}

export interface PublicPaymentOption {
  id: string; // e.g. "STRIPE:CARD"
  provider: PaymentProvider;
  channel: PaymentChannel;
  label: string;
  subtitle: string;
  badge: string;
  currencies: PaymentCurrency[];
  mode: PaymentMode;
  requiresPhone: boolean;
  isManual: boolean;
  manualDetails?: {
    title: string;
    rows: { label: string; value: string }[];
    instructions: string;
  };
}

export interface ResolvedPurchasableItem {
  itemType: PurchasableItemType;
  itemId: string;
  title: string;
  summary: string;
  productKind: "COURSE" | "MENTORSHIP";
  billingInterval: BillingInterval;
  priceUsdCents: number;
  priceKesMinor: number; // KES * 100
  amountMinor: number;
  currency: PaymentCurrency;
  usdToKesRate: number;
  returnPath: string;
}

export interface PaymentSecurityCheck {
  id: string;
  category: "Encryption" | "Transport" | "PCI-DSS" | "Webhooks" | "Fraud & Abuse" | "Consent & Privacy";
  title: string;
  status: "pass" | "warn" | "fail";
  detail: string;
  recommendation?: string;
}

export interface PaymentTransactionView {
  id: string;
  reference: string;
  itemType: string;
  itemId: string;
  itemTitle: string;
  provider: string;
  paymentChannel: string;
  mode: string;
  currency: string;
  amountMinor: number;
  usdEquivalentCents: number;
  status: string;
  providerRef: string | null;
  providerReceipt: string | null;
  payerPhoneMasked: string | null;
  customerNote: string | null;
  failureReason: string | null;
  consentVersion: string;
  consentAcceptedAt: string;
  verifiedAt: string | null;
  verifiedBy: string | null;
  adminReviewNote: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string | null;
    email: string;
  };
}
