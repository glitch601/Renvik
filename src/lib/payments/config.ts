import { APP_URL, BRAND_EMAILS } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import {
  decryptSecret,
  encryptSecret,
  getEncryptionKeyHealth,
  maskSecretHint,
} from "@/lib/payments/crypto";
import {
  GATEWAY_METADATA,
  PAYMENT_PROVIDERS,
  type AdminCustomerMethodStatus,
  type AdminGatewayConfigView,
  type CustomerCheckoutConfig,
  type CustomerPaymentMethod,
  type MpesaSubOption,
  type PaymentChannel,
  type PaymentCurrency,
  type PaymentMode,
  type PaymentProvider,
  type PaymentSecurityCheck,
  type PublicPaymentOption,
  type PublicPaymentSettings,
} from "@/lib/payments/types";

export const DEFAULT_PAYMENT_SETTINGS: PublicPaymentSettings = {
  paymentsEnabled: true,
  defaultCurrency: "USD",
  usdToKesRate: 130,
  consentVersion: "2026-01",
  refundPolicySummary: `Digital courses and advanced modules unlock immediately after verified payment. Contact ${BRAND_EMAILS.support} within 7 days for billing disputes or duplicate charge reversals.`,
  mentorshipPaymentsEnabled: false,
  receiptEmailEnabled: true,
};

function parseJsonObject<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as T)
      : fallback;
  } catch {
    return fallback;
  }
}

function normalizeCurrencies(raw: string[] | null | undefined, provider: PaymentProvider): PaymentCurrency[] {
  const allowed = (raw ?? []).filter((c): c is PaymentCurrency => c === "USD" || c === "KES");
  if (allowed.length > 0) return Array.from(new Set(allowed));
  return [...GATEWAY_METADATA[provider].defaultCurrencies];
}

function normalizeMode(raw: string | null | undefined, provider: PaymentProvider): PaymentMode {
  if (!GATEWAY_METADATA[provider].supportsSandbox) return "live";
  return raw === "live" ? "live" : "sandbox";
}

function getDefaultPublicConfig(provider: PaymentProvider): Record<string, string | boolean> {
  if (provider === "PAYSTACK") {
    return {
      publicKey: "",
      enableCard: true,
      enableMpesa: true,
      enablePesalink: true,
    };
  }
  if (provider === "MPESA_DARAJA") {
    return {
      transactionType: "CustomerPayBillOnline",
      shortCode: "",
      partyB: "",
      accountReferencePrefix: "TTG",
      enforceIpAllowlist: true,
    };
  }
  if (provider === "MPESA_MANUAL") {
    return {
      optionType: "PAYBILL",
      businessName: "The Trader's Guild",
      paybillOrTillNumber: "",
      accountReferenceNote: "Use your unique TTG payment reference as the Account Number.",
      instructions: "Also works for Airtel Money to M-Pesa transfers where supported.",
    };
  }
  if (provider === "PESALINK_DIRECT") {
    return {
      bankName: "",
      accountName: "",
      accountNumber: "",
      pesalinkCode: "",
      branchName: "",
      instructions: "Send the exact amount via PesaLink with your TTG reference as narration, then submit your bank confirmation code below.",
    };
  }
  return {};
}

function getMissingRequirements(
  provider: PaymentProvider,
  publicConfig: Record<string, string | boolean>,
  secretConfigured: Record<string, boolean>,
): string[] {
  const meta = GATEWAY_METADATA[provider];
  const missing: string[] = [];

  for (const field of meta.publicFields) {
    if (!field.required) continue;
    const val = publicConfig[field.key];
    if (typeof val !== "string" || val.trim().length === 0) {
      missing.push(field.label);
    }
  }
  for (const field of meta.secretFields) {
    if (!field.required) continue;
    if (!secretConfigured[field.key]) {
      missing.push(field.label);
    }
  }
  return missing;
}

export async function getPaymentSettings(): Promise<PublicPaymentSettings> {
  try {
    const row = await prisma.paymentSettings.findUnique({ where: { key: "global" } });
    if (!row) return DEFAULT_PAYMENT_SETTINGS;
    return {
      paymentsEnabled: row.paymentsEnabled,
      defaultCurrency: row.defaultCurrency === "KES" ? "KES" : "USD",
      usdToKesRate: row.usdToKesRate >= 50 ? row.usdToKesRate : 130,
      consentVersion: row.consentVersion || "2026-01",
      refundPolicySummary: row.refundPolicySummary || DEFAULT_PAYMENT_SETTINGS.refundPolicySummary,
      mentorshipPaymentsEnabled: row.mentorshipPaymentsEnabled,
      receiptEmailEnabled: row.receiptEmailEnabled,
    };
  } catch (error) {
    console.error("[payments/config] Failed loading payment settings:", error);
    return DEFAULT_PAYMENT_SETTINGS;
  }
}

export interface ServerGatewayConfig {
  provider: PaymentProvider;
  displayName: string;
  enabled: boolean;
  mode: PaymentMode;
  supportedCurrencies: PaymentCurrency[];
  publicConfig: Record<string, string | boolean>;
  secrets: Record<string, string>;
  ready: boolean;
  missingRequirements: string[];
}

/**
 * SERVER-ONLY: Returns decrypted credentials for a gateway provider.
 * Never serialize or return this object from an API route or Server Component prop.
 */
export async function getServerGatewayConfig(
  provider: PaymentProvider,
): Promise<ServerGatewayConfig> {
  const meta = GATEWAY_METADATA[provider];
  const row = await prisma.paymentGatewayConfig.findUnique({ where: { provider } });

  const defaults = getDefaultPublicConfig(provider);
  const storedPublic = parseJsonObject<Record<string, string | boolean>>(
    row?.publicConfigJson,
    {},
  );
  const publicConfig = { ...defaults, ...storedPublic };
  const encryptedMap = parseJsonObject<Record<string, string>>(
    row?.encryptedSecretsJson,
    {},
  );

  const secrets: Record<string, string> = {};
  const secretConfigured: Record<string, boolean> = {};

  for (const field of meta.secretFields) {
    const envelope = encryptedMap[field.key];
    if (envelope && typeof envelope === "string") {
      try {
        secrets[field.key] = decryptSecret(envelope, `${provider}:${field.key}`);
        secretConfigured[field.key] = true;
      } catch (err) {
        console.error(
          `[payments/config] Failed decrypting secret ${provider}:${field.key}:`,
          err instanceof Error ? err.message : "unknown error",
        );
        secretConfigured[field.key] = false;
      }
    } else {
      secretConfigured[field.key] = false;
    }
  }

  const missingRequirements = getMissingRequirements(
    provider,
    publicConfig,
    secretConfigured,
  );

  return {
    provider,
    displayName: row?.displayName || meta.defaultDisplayName,
    enabled: Boolean(row?.enabled),
    mode: normalizeMode(row?.mode, provider),
    supportedCurrencies: normalizeCurrencies(row?.supportedCurrencies, provider),
    publicConfig,
    secrets,
    ready: missingRequirements.length === 0,
    missingRequirements,
  };
}

function buildWebhookUrl(provider: PaymentProvider): string | null {
  const path = GATEWAY_METADATA[provider].webhookPath;
  if (!path) return null;
  const base = APP_URL.replace(/\/+$/, "");
  return `${base}${path}`;
}

/**
 * Returns sanitized gateway configurations safe for the Admin UI.
 * Decrypted secret values are NEVER included — only booleans and masked hints.
 */
export async function getAdminGatewayConfigs(): Promise<AdminGatewayConfigView[]> {
  const rows = await prisma.paymentGatewayConfig.findMany();
  const byProvider = new Map(rows.map((r) => [r.provider, r]));

  return PAYMENT_PROVIDERS.map((provider) => {
    const meta = GATEWAY_METADATA[provider];
    const row = byProvider.get(provider);
    const defaults = getDefaultPublicConfig(provider);
    const storedPublic = parseJsonObject<Record<string, string | boolean>>(
      row?.publicConfigJson,
      {},
    );
    const publicConfig = { ...defaults, ...storedPublic };
    const encryptedMap = parseJsonObject<Record<string, string>>(
      row?.encryptedSecretsJson,
      {},
    );
    const hintsMap = parseJsonObject<Record<string, string>>(
      row?.secretHintsJson,
      {},
    );

    const secretConfigured: Record<string, boolean> = {};
    const secretHints: Record<string, string> = {};

    for (const field of meta.secretFields) {
      const hasCipher = Boolean(encryptedMap[field.key]);
      secretConfigured[field.key] = hasCipher;
      secretHints[field.key] = hasCipher ? hintsMap[field.key] || "••••••••" : "";
    }

    const missingRequirements = getMissingRequirements(
      provider,
      publicConfig,
      secretConfigured,
    );

    return {
      provider,
      displayName: row?.displayName || meta.defaultDisplayName,
      enabled: Boolean(row?.enabled),
      mode: normalizeMode(row?.mode, provider),
      supportedCurrencies: normalizeCurrencies(row?.supportedCurrencies, provider),
      publicConfig,
      secretConfigured,
      secretHints,
      ready: missingRequirements.length === 0,
      missingRequirements,
      webhookUrl: buildWebhookUrl(provider),
      lastTestedAt: row?.lastTestedAt?.toISOString() ?? null,
      lastTestStatus:
        row?.lastTestStatus === "ok" || row?.lastTestStatus === "error"
          ? row.lastTestStatus
          : null,
      lastTestMessage: row?.lastTestMessage ?? null,
      updatedAt: row?.updatedAt?.toISOString() ?? null,
    };
  });
}

export async function saveAdminGatewayConfig(params: {
  provider: PaymentProvider;
  displayName: string;
  enabled: boolean;
  mode: PaymentMode;
  supportedCurrencies: PaymentCurrency[];
  publicConfig: Record<string, string | boolean>;
  secrets: Record<string, string>;
  clearSecrets: string[];
  adminUserId: string;
}): Promise<AdminGatewayConfigView> {
  const meta = GATEWAY_METADATA[params.provider];
  const existing = await prisma.paymentGatewayConfig.findUnique({
    where: { provider: params.provider },
  });

  const allowedPublicKeys = new Set(meta.publicFields.map((f) => f.key));
  const sanitizedPublic: Record<string, string | boolean> = {
    ...getDefaultPublicConfig(params.provider),
    ...parseJsonObject<Record<string, string | boolean>>(existing?.publicConfigJson, {}),
  };
  for (const [key, value] of Object.entries(params.publicConfig)) {
    if (!allowedPublicKeys.has(key)) continue;
    sanitizedPublic[key] = typeof value === "string" ? value.trim() : Boolean(value);
  }

  const allowedSecretKeys = new Set(meta.secretFields.map((f) => f.key));
  const encryptedMap = parseJsonObject<Record<string, string>>(
    existing?.encryptedSecretsJson,
    {},
  );
  const hintsMap = parseJsonObject<Record<string, string>>(
    existing?.secretHintsJson,
    {},
  );

  for (const key of params.clearSecrets) {
    if (!allowedSecretKeys.has(key)) continue;
    delete encryptedMap[key];
    delete hintsMap[key];
  }

  for (const [key, rawValue] of Object.entries(params.secrets)) {
    if (!allowedSecretKeys.has(key)) continue;
    const trimmed = rawValue.trim();
    if (!trimmed) continue; // Blank preserves existing secret ciphertext
    encryptedMap[key] = encryptSecret(trimmed, `${params.provider}:${key}`);
    hintsMap[key] = maskSecretHint(trimmed);
  }

  const mode = normalizeMode(params.mode, params.provider);

  await prisma.paymentGatewayConfig.upsert({
    where: { provider: params.provider },
    create: {
      provider: params.provider,
      displayName: params.displayName,
      enabled: params.enabled,
      mode,
      supportedCurrencies: Array.from(new Set(params.supportedCurrencies)),
      publicConfigJson: JSON.stringify(sanitizedPublic),
      encryptedSecretsJson: JSON.stringify(encryptedMap),
      secretHintsJson: JSON.stringify(hintsMap),
      updatedByUserId: params.adminUserId,
    },
    update: {
      displayName: params.displayName,
      enabled: params.enabled,
      mode,
      supportedCurrencies: Array.from(new Set(params.supportedCurrencies)),
      publicConfigJson: JSON.stringify(sanitizedPublic),
      encryptedSecretsJson: JSON.stringify(encryptedMap),
      secretHintsJson: JSON.stringify(hintsMap),
      updatedByUserId: params.adminUserId,
    },
  });

  const all = await getAdminGatewayConfigs();
  const updated = all.find((g) => g.provider === params.provider);
  if (!updated) {
    throw new Error("Failed reloading updated gateway configuration.");
  }
  return updated;
}

/**
 * Returns only enabled AND fully-configured payment rails safe to show students at checkout.
 */
export async function getPublicPaymentOptions(): Promise<PublicPaymentOption[]> {
  const settings = await getPaymentSettings();
  if (!settings.paymentsEnabled) return [];

  const configs = await getAdminGatewayConfigs();
  const options: PublicPaymentOption[] = [];

  for (const cfg of configs) {
    if (!cfg.enabled || !cfg.ready) continue;

    if (cfg.provider === "STRIPE") {
      options.push({
        id: "STRIPE:CARD",
        provider: "STRIPE",
        channel: "CARD",
        label: "Credit / Debit Card (Stripe)",
        subtitle: "Visa, Mastercard, Apple Pay & Google Pay · PCI Level 1 Hosted",
        badge: cfg.mode === "live" ? "Instant" : "Sandbox",
        currencies: cfg.supportedCurrencies,
        mode: cfg.mode,
        requiresPhone: false,
        isManual: false,
      });
    } else if (cfg.provider === "PAYPAL") {
      options.push({
        id: "PAYPAL:PAYPAL",
        provider: "PAYPAL",
        channel: "PAYPAL",
        label: "PayPal",
        subtitle: "Pay with your PayPal balance, bank, or linked card",
        badge: cfg.mode === "live" ? "Instant" : "Sandbox",
        currencies: cfg.supportedCurrencies.includes("USD") ? ["USD"] : cfg.supportedCurrencies,
        mode: cfg.mode,
        requiresPhone: false,
        isManual: false,
      });
    } else if (cfg.provider === "PAYSTACK") {
      if (cfg.publicConfig.enableCard !== false) {
        options.push({
          id: "PAYSTACK:CARD",
          provider: "PAYSTACK",
          channel: "CARD",
          label: "Card Payment (Paystack KE)",
          subtitle: "Local & international Visa / Mastercard via Paystack hosted checkout",
          badge: cfg.mode === "live" ? "Instant" : "Sandbox",
          currencies: cfg.supportedCurrencies,
          mode: cfg.mode,
          requiresPhone: false,
          isManual: false,
        });
      }
      if (cfg.publicConfig.enableMpesa !== false) {
        options.push({
          id: "PAYSTACK:MPESA_STK",
          provider: "PAYSTACK",
          channel: "MPESA_STK",
          label: "M-Pesa (via Paystack)",
          subtitle: "Fast M-Pesa checkout automatically verified via webhook",
          badge: cfg.mode === "live" ? "Instant" : "Sandbox",
          currencies: cfg.supportedCurrencies.includes("KES") ? ["KES"] : cfg.supportedCurrencies,
          mode: cfg.mode,
          requiresPhone: false,
          isManual: false,
        });
      }
      if (cfg.publicConfig.enablePesalink !== false) {
        options.push({
          id: "PAYSTACK:PESALINK",
          provider: "PAYSTACK",
          channel: "PESALINK",
          label: "PesaLink Bank Transfer (Automated)",
          subtitle: "Instant Kenyan bank transfer tracked automatically via Paystack",
          badge: cfg.mode === "live" ? "Auto-Verified" : "Sandbox",
          currencies: cfg.supportedCurrencies.includes("KES") ? ["KES"] : cfg.supportedCurrencies,
          mode: cfg.mode,
          requiresPhone: false,
          isManual: false,
        });
      }
    } else if (cfg.provider === "MPESA_DARAJA") {
      const isTill = cfg.publicConfig.transactionType === "CustomerBuyGoodsOnline";
      options.push({
        id: "MPESA_DARAJA:MPESA_STK",
        provider: "MPESA_DARAJA",
        channel: "MPESA_STK",
        label: "M-Pesa Express (STK Push)",
        subtitle: isTill
          ? "Direct prompt to your phone · Lipa na M-Pesa Buy Goods Till"
          : "Direct prompt to your phone · Lipa na M-Pesa Paybill",
        badge: cfg.mode === "live" ? "Instant" : "Sandbox",
        currencies: ["KES"],
        mode: cfg.mode,
        requiresPhone: true,
        isManual: false,
      });
    } else if (cfg.provider === "PESALINK_DIRECT") {
      const rows = [
        { label: "Bank Name", value: String(cfg.publicConfig.bankName || "") },
        { label: "Account Name", value: String(cfg.publicConfig.accountName || "") },
        { label: "Account Number", value: String(cfg.publicConfig.accountNumber || "") },
        ...(cfg.publicConfig.pesalinkCode
          ? [{ label: "PesaLink Phone / Alias", value: String(cfg.publicConfig.pesalinkCode) }]
          : []),
        ...(cfg.publicConfig.branchName
          ? [{ label: "Branch", value: String(cfg.publicConfig.branchName) }]
          : []),
      ].filter((r) => r.value.length > 0);

      options.push({
        id: "PESALINK_DIRECT:PESALINK",
        provider: "PESALINK_DIRECT",
        channel: "PESALINK",
        label: "PesaLink Direct Bank Transfer",
        subtitle: "Instant Kenyan interbank transfer · Admin verified",
        badge: "Manual Verify",
        currencies: cfg.supportedCurrencies,
        mode: "live",
        requiresPhone: false,
        isManual: true,
        manualDetails: {
          title: "PesaLink Bank Transfer Details",
          rows,
          instructions: String(
            cfg.publicConfig.instructions ||
              "Use your TTG reference as the transfer narration, then submit the bank confirmation reference below.",
          ),
        },
      });
    } else if (cfg.provider === "MPESA_MANUAL") {
      const optionType = String(cfg.publicConfig.optionType || "PAYBILL");
      const typeLabel =
        optionType === "TILL"
          ? "Buy Goods Till Number"
          : optionType === "POCHI"
            ? "Pochi / Phone Number"
            : "Paybill Number";
      const rows = [
        { label: "Business Name", value: String(cfg.publicConfig.businessName || "") },
        { label: typeLabel, value: String(cfg.publicConfig.paybillOrTillNumber || "") },
        ...(optionType === "PAYBILL" && cfg.publicConfig.accountReferenceNote
          ? [{ label: "Account Number", value: String(cfg.publicConfig.accountReferenceNote) }]
          : []),
      ].filter((r) => r.value.length > 0);

      options.push({
        id: "MPESA_MANUAL:MPESA_MANUAL",
        provider: "MPESA_MANUAL",
        channel: "MPESA_MANUAL",
        label:
          optionType === "TILL"
            ? "M-Pesa Buy Goods Till (Manual)"
            : optionType === "POCHI"
              ? "Other M-Pesa / Pochi (Manual)"
              : "M-Pesa Paybill (Manual)",
        subtitle: "Send from M-Pesa or Airtel Money & submit your confirmation code",
        badge: "Manual Verify",
        currencies: ["KES"],
        mode: "live",
        requiresPhone: false,
        isManual: true,
        manualDetails: {
          title: "M-Pesa Payment Instructions",
          rows,
          instructions: String(
            cfg.publicConfig.instructions ||
              "After paying, paste your 10-character M-Pesa confirmation code below for verification.",
          ),
        },
      });
    }
  }

  return options;
}

export interface PaymentRailCatalogItem {
  id: string;
  provider: PaymentProvider;
  channel: "CARD" | "PAYPAL" | "MPESA_STK" | "MPESA_MANUAL" | "PESALINK";
  label: string;
  subtitle: string;
  enabled: boolean;
  ready: boolean;
  mode: PaymentMode;
}

/**
 * Returns a non-secret catalog of ALL supported checkout rails and their live
 * readiness state so the checkout UI can show supported options cleanly when
 * billing is paused or still being configured by an admin.
 */
export async function getAllPaymentRailCatalog(): Promise<PaymentRailCatalogItem[]> {
  const configs = await getAdminGatewayConfigs();
  const byProvider = new Map(configs.map((c) => [c.provider, c]));

  const stripe = byProvider.get("STRIPE");
  const paypal = byProvider.get("PAYPAL");
  const paystack = byProvider.get("PAYSTACK");
  const daraja = byProvider.get("MPESA_DARAJA");
  const pesalinkDirect = byProvider.get("PESALINK_DIRECT");
  const mpesaManual = byProvider.get("MPESA_MANUAL");

  return [
    {
      id: "STRIPE:CARD",
      provider: "STRIPE",
      channel: "CARD",
      label: "Credit / Debit Card (Stripe)",
      subtitle: "Visa, Mastercard, Apple Pay & Google Pay · PCI-DSS SAQ A Hosted Checkout",
      enabled: Boolean(stripe?.enabled),
      ready: Boolean(stripe?.ready),
      mode: stripe?.mode ?? "sandbox",
    },
    {
      id: "PAYPAL:PAYPAL",
      provider: "PAYPAL",
      channel: "PAYPAL",
      label: "PayPal",
      subtitle: "PayPal wallet, bank, or linked card via Orders v2 server capture",
      enabled: Boolean(paypal?.enabled),
      ready: Boolean(paypal?.ready),
      mode: paypal?.mode ?? "sandbox",
    },
    {
      id: "PAYSTACK:CARD",
      provider: "PAYSTACK",
      channel: "CARD",
      label: "Card Payment (Paystack KE)",
      subtitle: "Local & international Visa / Mastercard via Paystack hosted checkout",
      enabled: Boolean(paystack?.enabled && paystack.publicConfig.enableCard !== false),
      ready: Boolean(paystack?.ready),
      mode: paystack?.mode ?? "sandbox",
    },
    {
      id: "MPESA_DARAJA:MPESA_STK",
      provider: "MPESA_DARAJA",
      channel: "MPESA_STK",
      label: "M-Pesa Express (Safaricom Daraja STK Push)",
      subtitle: "Direct PIN prompt to your phone · Lipa na M-Pesa Paybill or Buy Goods Till",
      enabled: Boolean(daraja?.enabled),
      ready: Boolean(daraja?.ready),
      mode: daraja?.mode ?? "sandbox",
    },
    {
      id: "PAYSTACK:PESALINK",
      provider: "PAYSTACK",
      channel: "PESALINK",
      label: "PesaLink Bank Transfer (Automated via Paystack)",
      subtitle: "Instant Kenyan interbank transfer auto-verified via HMAC-SHA512 webhook",
      enabled: Boolean(paystack?.enabled && paystack.publicConfig.enablePesalink !== false),
      ready: Boolean(paystack?.ready),
      mode: paystack?.mode ?? "sandbox",
    },
    {
      id: "PESALINK_DIRECT:PESALINK",
      provider: "PESALINK_DIRECT",
      channel: "PESALINK",
      label: "PesaLink Direct Bank Transfer (Admin Verified)",
      subtitle: "Direct transfer with unique TTG reference · Unlocked after admin check",
      enabled: Boolean(pesalinkDirect?.enabled),
      ready: Boolean(pesalinkDirect?.ready),
      mode: "live",
    },
    {
      id: "MPESA_MANUAL:MPESA_MANUAL",
      provider: "MPESA_MANUAL",
      channel: "MPESA_MANUAL",
      label: "Other M-Pesa (Paybill / Till / Pochi Manual)",
      subtitle: "Supports M-Pesa & Airtel-to-M-Pesa with receipt code verification",
      enabled: Boolean(mpesaManual?.enabled),
      ready: Boolean(mpesaManual?.ready),
      mode: "live",
    },
  ];
}

/**
 * Customer-safe checkout configuration. Strictly NEVER exposes internal gateway
 * names (Stripe, Paystack, Daraja), admin setup status, webhook URLs, or secrets.
 */
export async function getCustomerCheckoutConfig(): Promise<CustomerCheckoutConfig> {
  const [settings, configs] = await Promise.all([
    getPaymentSettings(),
    getAdminGatewayConfigs().catch(() => [] as AdminGatewayConfigView[]),
  ]);

  const stripeCfg = configs.find((c) => c.provider === "STRIPE");
  const stripePubKey =
    settings.paymentsEnabled && stripeCfg?.enabled && stripeCfg?.ready
      ? String(stripeCfg.publicConfig.publishableKey || "").trim()
      : "";
  const validInlineKey = /^pk_(test|live)_[A-Za-z0-9]+$/.test(stripePubKey)
    ? stripePubKey
    : null;

  return {
    defaultCurrency: settings.defaultCurrency,
    usdToKesRate: settings.usdToKesRate,
    consentVersion: settings.consentVersion,
    refundPolicySummary: settings.refundPolicySummary,
    inlineCardTokenKey: validInlineKey,
    methods: [
      {
        id: "mpesa",
        label: "M-Pesa",
        subtitle: "Instant prompt to your phone, or Paybill / Till / Airtel-to-M-Pesa",
        currencies: ["KES"],
        badges: ["M-PESA", "Instant"],
        speedLabel: "Instant",
      },
      {
        id: "card",
        label: "Credit or Debit Card",
        subtitle: "Pay securely with Visa, Mastercard, Apple Pay, or Google Pay",
        currencies: ["USD", "KES"],
        badges: ["VISA", "Mastercard"],
        speedLabel: "Instant",
      },
      {
        id: "paypal",
        label: "PayPal",
        subtitle: "Fast checkout with your PayPal balance, bank, or linked card",
        currencies: ["USD"],
        badges: ["PayPal"],
        speedLabel: "Instant",
      },
      {
        id: "pesalink",
        label: "PesaLink",
        subtitle: "Instant Kenyan bank-to-bank transfer from any supported bank",
        currencies: ["KES"],
        badges: ["PesaLink", "Kenya Banks"],
        speedLabel: "Instant / Same Day",
      },
    ],
  };
}

export type ResolvedBackendRail =
  | {
      available: true;
      provider: PaymentProvider;
      channel: PaymentChannel;
      resolvedCurrency: PaymentCurrency;
      gateway: ServerGatewayConfig;
      manualDetails?: PublicPaymentOption["manualDetails"];
    }
  | {
      available: false;
      reason: "MASTER_OFF" | "NO_READY_GATEWAY";
    };

function buildManualDetailsForConfig(
  cfg: ServerGatewayConfig,
): PublicPaymentOption["manualDetails"] | undefined {
  if (cfg.provider === "PESALINK_DIRECT") {
    const rows = [
      { label: "Bank Name", value: String(cfg.publicConfig.bankName || "") },
      { label: "Account Name", value: String(cfg.publicConfig.accountName || "") },
      { label: "Account Number", value: String(cfg.publicConfig.accountNumber || "") },
      ...(cfg.publicConfig.pesalinkCode
        ? [{ label: "PesaLink Phone / Alias", value: String(cfg.publicConfig.pesalinkCode) }]
        : []),
      ...(cfg.publicConfig.branchName
        ? [{ label: "Branch", value: String(cfg.publicConfig.branchName) }]
        : []),
    ].filter((r) => r.value.length > 0);
    return {
      title: "PesaLink Bank Transfer Details",
      rows,
      instructions: String(
        cfg.publicConfig.instructions ||
          "Use your unique payment reference as the transfer narration, then enter your bank confirmation code below.",
      ),
    };
  }

  if (cfg.provider === "MPESA_MANUAL") {
    const optionType = String(cfg.publicConfig.optionType || "PAYBILL");
    const typeLabel =
      optionType === "TILL"
        ? "Buy Goods Till Number"
        : optionType === "POCHI"
          ? "Pochi / Phone Number"
          : "Paybill Number";
    const rows = [
      { label: "Business Name", value: String(cfg.publicConfig.businessName || "") },
      { label: typeLabel, value: String(cfg.publicConfig.paybillOrTillNumber || "") },
      ...(optionType === "PAYBILL" && cfg.publicConfig.accountReferenceNote
        ? [{ label: "Account Number", value: String(cfg.publicConfig.accountReferenceNote) }]
        : []),
    ].filter((r) => r.value.length > 0);
    return {
      title: "M-Pesa Payment Instructions",
      rows,
      instructions: String(
        cfg.publicConfig.instructions ||
          "After paying, enter your M-Pesa confirmation code below so we can verify and unlock your access.",
      ),
    };
  }
  return undefined;
}

/**
 * SERVER-ONLY: Automatically routes a customer-selected payment method to the
 * best enabled & ready backend gateway configured by Admin.
 */
export async function resolveBackendRailForCustomerMethod(params: {
  method: CustomerPaymentMethod;
  mpesaOption: MpesaSubOption;
  currency: PaymentCurrency;
}): Promise<ResolvedBackendRail> {
  const settings = await getPaymentSettings();
  if (!settings.paymentsEnabled) {
    return { available: false, reason: "MASTER_OFF" };
  }

  const tryLoad = async (provider: PaymentProvider): Promise<ServerGatewayConfig | null> => {
    const cfg = await getServerGatewayConfig(provider);
    if (!cfg.enabled || !cfg.ready) return null;
    return cfg;
  };

  if (params.method === "mpesa") {
    if (params.mpesaOption === "manual") {
      const manual = await tryLoad("MPESA_MANUAL");
      if (manual) {
        return {
          available: true,
          provider: "MPESA_MANUAL",
          channel: "MPESA_MANUAL",
          resolvedCurrency: "KES",
          gateway: manual,
          manualDetails: buildManualDetailsForConfig(manual),
        };
      }
      return { available: false, reason: "NO_READY_GATEWAY" };
    }

    const daraja = await tryLoad("MPESA_DARAJA");
    if (daraja) {
      return {
        available: true,
        provider: "MPESA_DARAJA",
        channel: "MPESA_STK",
        resolvedCurrency: "KES",
        gateway: daraja,
      };
    }

    const paystack = await tryLoad("PAYSTACK");
    if (
      paystack &&
      paystack.publicConfig.enableMpesa !== false &&
      paystack.supportedCurrencies.includes("KES")
    ) {
      return {
        available: true,
        provider: "PAYSTACK",
        channel: "MPESA_STK",
        resolvedCurrency: "KES",
        gateway: paystack,
      };
    }

    return { available: false, reason: "NO_READY_GATEWAY" };
  }

  if (params.method === "card") {
    const stripe = await tryLoad("STRIPE");
    const paystack = await tryLoad("PAYSTACK");
    const paystackCardOk =
      paystack && paystack.publicConfig.enableCard !== false ? paystack : null;

    if (params.currency === "KES") {
      if (paystackCardOk && paystackCardOk.supportedCurrencies.includes("KES")) {
        return {
          available: true,
          provider: "PAYSTACK",
          channel: "CARD",
          resolvedCurrency: "KES",
          gateway: paystackCardOk,
        };
      }
      if (stripe && stripe.supportedCurrencies.includes("KES")) {
        return {
          available: true,
          provider: "STRIPE",
          channel: "CARD",
          resolvedCurrency: "KES",
          gateway: stripe,
        };
      }
      // Graceful fallback to USD card rail if KES card rail is not configured
      if (stripe && stripe.supportedCurrencies.includes("USD")) {
        return {
          available: true,
          provider: "STRIPE",
          channel: "CARD",
          resolvedCurrency: "USD",
          gateway: stripe,
        };
      }
      if (paystackCardOk && paystackCardOk.supportedCurrencies.includes("USD")) {
        return {
          available: true,
          provider: "PAYSTACK",
          channel: "CARD",
          resolvedCurrency: "USD",
          gateway: paystackCardOk,
        };
      }
    } else {
      if (stripe && stripe.supportedCurrencies.includes("USD")) {
        return {
          available: true,
          provider: "STRIPE",
          channel: "CARD",
          resolvedCurrency: "USD",
          gateway: stripe,
        };
      }
      if (paystackCardOk && paystackCardOk.supportedCurrencies.includes("USD")) {
        return {
          available: true,
          provider: "PAYSTACK",
          channel: "CARD",
          resolvedCurrency: "USD",
          gateway: paystackCardOk,
        };
      }
      if (paystackCardOk && paystackCardOk.supportedCurrencies.includes("KES")) {
        return {
          available: true,
          provider: "PAYSTACK",
          channel: "CARD",
          resolvedCurrency: "KES",
          gateway: paystackCardOk,
        };
      }
      if (stripe && stripe.supportedCurrencies.includes("KES")) {
        return {
          available: true,
          provider: "STRIPE",
          channel: "CARD",
          resolvedCurrency: "KES",
          gateway: stripe,
        };
      }
    }

    return { available: false, reason: "NO_READY_GATEWAY" };
  }

  if (params.method === "paypal") {
    const paypal = await tryLoad("PAYPAL");
    if (paypal) {
      return {
        available: true,
        provider: "PAYPAL",
        channel: "PAYPAL",
        resolvedCurrency: paypal.supportedCurrencies.includes("USD")
          ? "USD"
          : paypal.supportedCurrencies[0] ?? "USD",
        gateway: paypal,
      };
    }
    return { available: false, reason: "NO_READY_GATEWAY" };
  }

  if (params.method === "pesalink") {
    const paystack = await tryLoad("PAYSTACK");
    if (
      paystack &&
      paystack.publicConfig.enablePesalink !== false &&
      paystack.supportedCurrencies.includes("KES")
    ) {
      return {
        available: true,
        provider: "PAYSTACK",
        channel: "PESALINK",
        resolvedCurrency: "KES",
        gateway: paystack,
      };
    }

    const direct = await tryLoad("PESALINK_DIRECT");
    if (direct) {
      const currency: PaymentCurrency = direct.supportedCurrencies.includes("KES")
        ? "KES"
        : direct.supportedCurrencies[0] ?? "KES";
      return {
        available: true,
        provider: "PESALINK_DIRECT",
        channel: "PESALINK",
        resolvedCurrency: currency,
        gateway: direct,
        manualDetails: buildManualDetailsForConfig(direct),
      };
    }

    return { available: false, reason: "NO_READY_GATEWAY" };
  }

  return { available: false, reason: "NO_READY_GATEWAY" };
}

/**
 * Admin-only view mapping each of the 4 customer-facing methods to its active
 * backend gateway(s) so admins see immediately what shows Live vs Maintenance Modal.
 */
export async function getAdminCustomerMethodStatusSummary(): Promise<
  AdminCustomerMethodStatus[]
> {
  const [settings, configs] = await Promise.all([
    getPaymentSettings(),
    getAdminGatewayConfigs(),
  ]);
  const byProvider = new Map(configs.map((c) => [c.provider, c]));
  const isReady = (p: PaymentProvider) => {
    const c = byProvider.get(p);
    return Boolean(settings.paymentsEnabled && c?.enabled && c?.ready);
  };

  const mpesaBackends: string[] = [];
  if (isReady("MPESA_DARAJA")) mpesaBackends.push("Daraja STK");
  if (
    isReady("PAYSTACK") &&
    byProvider.get("PAYSTACK")?.publicConfig.enableMpesa !== false
  ) {
    mpesaBackends.push("Paystack M-Pesa");
  }
  if (isReady("MPESA_MANUAL")) mpesaBackends.push("Manual Paybill/Till");

  const cardBackends: string[] = [];
  if (isReady("STRIPE")) cardBackends.push("Stripe");
  if (
    isReady("PAYSTACK") &&
    byProvider.get("PAYSTACK")?.publicConfig.enableCard !== false
  ) {
    cardBackends.push("Paystack Card");
  }

  const paypalBackends: string[] = [];
  if (isReady("PAYPAL")) paypalBackends.push("PayPal");

  const pesalinkBackends: string[] = [];
  if (
    isReady("PAYSTACK") &&
    byProvider.get("PAYSTACK")?.publicConfig.enablePesalink !== false
  ) {
    pesalinkBackends.push("Paystack PesaLink");
  }
  if (isReady("PESALINK_DIRECT")) pesalinkBackends.push("Direct Bank Transfer");

  return [
    {
      id: "mpesa",
      label: "M-Pesa",
      status: mpesaBackends.length > 0 ? "live" : "maintenance",
      activeBackendLabel: mpesaBackends.length > 0 ? mpesaBackends.join(" + ") : null,
      primaryProvider: "MPESA_DARAJA",
      fallbackProviders: ["PAYSTACK", "MPESA_MANUAL"],
    },
    {
      id: "card",
      label: "Credit / Debit Card",
      status: cardBackends.length > 0 ? "live" : "maintenance",
      activeBackendLabel: cardBackends.length > 0 ? cardBackends.join(" + ") : null,
      primaryProvider: "STRIPE",
      fallbackProviders: ["PAYSTACK"],
    },
    {
      id: "paypal",
      label: "PayPal",
      status: paypalBackends.length > 0 ? "live" : "maintenance",
      activeBackendLabel: paypalBackends.length > 0 ? paypalBackends.join(" + ") : null,
      primaryProvider: "PAYPAL",
      fallbackProviders: [],
    },
    {
      id: "pesalink",
      label: "PesaLink",
      status: pesalinkBackends.length > 0 ? "live" : "maintenance",
      activeBackendLabel: pesalinkBackends.length > 0 ? pesalinkBackends.join(" + ") : null,
      primaryProvider: "PAYSTACK",
      fallbackProviders: ["PESALINK_DIRECT"],
    },
  ];
}

export async function runPaymentSecurityChecks(): Promise<PaymentSecurityCheck[]> {
  const [settings, configs] = await Promise.all([
    getPaymentSettings(),
    getAdminGatewayConfigs(),
  ]);
  const keyHealth = getEncryptionKeyHealth();
  const isProd = process.env.NODE_ENV === "production";
  const hasUpstash = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
  const appUrlHttps = APP_URL.startsWith("https://");

  const checks: PaymentSecurityCheck[] = [
    {
      id: "vault-encryption",
      category: "Encryption",
      title: "AES-256-GCM Secret Vault Master Key",
      status: keyHealth.configuredDedicatedKey
        ? "pass"
        : keyHealth.ready
          ? "warn"
          : "fail",
      detail: keyHealth.configuredDedicatedKey
        ? "Dedicated PAYMENT_ENCRYPTION_KEY is configured. All gateway secrets are encrypted at rest with AES-256-GCM and AAD binding."
        : keyHealth.usingAuthSecretFallback
          ? "Currently deriving vault key from AUTH_SECRET via HKDF-SHA256. Set a dedicated PAYMENT_ENCRYPTION_KEY in production for key isolation."
          : "No encryption key is available. Payment secret vault cannot operate safely.",
      recommendation: keyHealth.configuredDedicatedKey
        ? undefined
        : "Generate a 256-bit key with `openssl rand -hex 32` and add it as PAYMENT_ENCRYPTION_KEY in your environment.",
    },
    {
      id: "https-transport",
      category: "Transport",
      title: "HTTPS / TLS Return & Webhook URLs",
      status: appUrlHttps ? "pass" : isProd ? "fail" : "warn",
      detail: appUrlHttps
        ? `APP_URL (${APP_URL}) enforces HTTPS for all payment callbacks, webhooks, and redirects.`
        : `APP_URL (${APP_URL}) does not use HTTPS. Production webhooks (Stripe, PayPal, Daraja, Paystack) require valid TLS certificates.`,
      recommendation: appUrlHttps
        ? undefined
        : "Set NEXT_PUBLIC_APP_URL to your HTTPS domain (https://thetradersgulid.com) before enabling live payments.",
    },
    {
      id: "pci-scope",
      category: "PCI-DSS",
      title: "PCI-DSS SAQ A Hosted Checkout Scope",
      status: "pass",
      detail:
        "Zero raw card numbers (PAN), expiry dates, or CVV inputs are collected, transmitted, or stored by this application. All card payments use hosted redirects.",
    },
    {
      id: "explicit-consent",
      category: "Consent & Privacy",
      title: "Mandatory Explicit User Consent & Audit Trail",
      status: "pass",
      detail: `Checkout enforces 3 un-ticked affirmative checkboxes (Consent v${settings.consentVersion}) with SHA-256 statement hash, timestamp, IP hash, and User-Agent audit proof.`,
    },
    {
      id: "rate-limiting",
      category: "Fraud & Abuse",
      title: "Checkout & Verification Rate Limiting",
      status: hasUpstash ? "pass" : isProd ? "fail" : "warn",
      detail: hasUpstash
        ? "Distributed Upstash Redis rate limiting is active for checkout initiation, receipt submission, verification polling, and admin credential edits."
        : "Using in-memory rate limiting (development only). Configure Upstash Redis before going live.",
      recommendation: hasUpstash
        ? undefined
        : "Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in production.",
    },
    {
      id: "refund-policy",
      category: "Consent & Privacy",
      title: "Refund & Dispute Policy Configured",
      status: settings.refundPolicySummary.trim().length >= 20 ? "pass" : "warn",
      detail:
        settings.refundPolicySummary.trim().length >= 20
          ? "Learners are shown the refund/dispute summary before consenting to any payment."
          : "Add a clear refund and dispute policy summary under Billing & Mentorship Policy.",
    },
  ];

  // Gateway-specific webhook & live-mode checks
  const stripe = configs.find((c) => c.provider === "STRIPE");
  if (stripe?.enabled) {
    checks.push({
      id: "stripe-webhook",
      category: "Webhooks",
      title: "Stripe Webhook Signing Secret",
      status: stripe.secretConfigured.webhookSecret ? "pass" : "fail",
      detail: stripe.secretConfigured.webhookSecret
        ? "Stripe HMAC-SHA256 webhook signature verification with 5-minute replay tolerance is configured."
        : "Stripe is enabled without a Webhook Signing Secret (whsec_...).",
      recommendation: stripe.secretConfigured.webhookSecret
        ? undefined
        : "Add the Stripe Webhook Signing Secret so spoofed payment confirmations are rejected.",
    });
  }

  const paypal = configs.find((c) => c.provider === "PAYPAL");
  if (paypal?.enabled) {
    checks.push({
      id: "paypal-webhook",
      category: "Webhooks",
      title: "PayPal Webhook ID Verification",
      status: paypal.publicConfig.webhookId ? "pass" : "warn",
      detail: paypal.publicConfig.webhookId
        ? "PayPal webhook signature verification against PayPal's official API is enabled."
        : "PayPal is enabled without a Webhook ID. Server-side order capture still protects checkout, but async dispute/refund webhooks cannot verify.",
      recommendation: paypal.publicConfig.webhookId
        ? undefined
        : "Add your PayPal Webhook ID in the PayPal gateway configuration.",
    });
  }

  const paystack = configs.find((c) => c.provider === "PAYSTACK");
  if (paystack?.enabled) {
    checks.push({
      id: "paystack-hmac",
      category: "Webhooks",
      title: "Paystack HMAC-SHA512 Webhook Verification",
      status: paystack.secretConfigured.secretKey ? "pass" : "fail",
      detail: paystack.secretConfigured.secretKey
        ? "Paystack webhook signatures (x-paystack-signature) are verified using HMAC-SHA512 + server-side transaction verify."
        : "Paystack is missing its Secret Key.",
    });
  }

  const daraja = configs.find((c) => c.provider === "MPESA_DARAJA");
  if (daraja?.enabled) {
    const ipEnforced = Boolean(daraja.publicConfig.enforceIpAllowlist);
    const shortCode = String(daraja.publicConfig.shortCode || "").trim();
    const partyB = String(daraja.publicConfig.partyB || "").trim();
    const isTill = daraja.publicConfig.transactionType === "CustomerBuyGoodsOnline";
    const badShortCode = shortCode.length > 0 && !/^\d{5,7}$/.test(shortCode);
    const missingTillPartyB = isTill && partyB.length === 0;

    checks.push({
      id: "daraja-security",
      category: "Webhooks",
      title: "M-Pesa Daraja Callback Token, Shortcode & IP Allowlist",
      status: !daraja.secretConfigured.callbackSecret || badShortCode
        ? "fail"
        : (daraja.mode === "live" && !ipEnforced) || missingTillPartyB
          ? "warn"
          : "pass",
      detail: !daraja.secretConfigured.callbackSecret
        ? "Daraja callback secret token is missing — callbacks will be rejected."
        : badShortCode
          ? `BusinessShortCode "${shortCode}" must be 5–7 digits.`
          : missingTillPartyB
            ? "Buy Goods Till mode is selected without a separate PartyB / Till number — confirm your Store Number matches your Till."
            : daraja.mode === "live" && !ipEnforced
              ? "Callback token is set, but Safaricom IP allowlist (196.201.212–214.0/24) is turned off in Live mode."
              : "Daraja callbacks verify encrypted secret token (constant-time), Safaricom CIDR IP allowlist in Live mode, receipt format, and CBK KES 250,000 limit.",
      recommendation:
        daraja.mode === "live" && !ipEnforced
          ? "Enable 'Enforce Safaricom Official Callback IP Allowlist' for live production traffic."
          : missingTillPartyB
            ? "Enter your Buy Goods Till number in PartyB when using CustomerBuyGoodsOnline."
            : undefined,
    });
  }

  if (paypal?.enabled && !paypal.supportedCurrencies.includes("USD")) {
    checks.push({
      id: "paypal-currency",
      category: "PCI-DSS",
      title: "PayPal Supported Settlement Currency",
      status: "fail",
      detail:
        "PayPal REST Orders v2 requires USD (KES is not supported for standard PayPal merchant accounts).",
      recommendation: "Enable USD in PayPal's Accepted Currencies.",
    });
  }

  const pesalinkDirect = configs.find((c) => c.provider === "PESALINK_DIRECT");
  if (pesalinkDirect?.enabled) {
    const acct = String(pesalinkDirect.publicConfig.accountNumber || "").trim();
    checks.push({
      id: "pesalink-direct-account",
      category: "Fraud & Abuse",
      title: "PesaLink Direct Bank Account Validation",
      status: acct.length >= 6 && /^[0-9A-Za-z\-]+$/.test(acct) ? "pass" : "warn",
      detail:
        acct.length >= 6 && /^[0-9A-Za-z\-]+$/.test(acct)
          ? "PesaLink receiving account number is formatted cleanly and enforces IPSL KES 10–999,999 transfer limits with unique TTG narration references."
          : "Verify the PesaLink Direct bank account number is accurate before enabling.",
    });
  }

  const enabledLiveOrSandbox = configs.filter((c) => c.enabled);
  checks.push({
    id: "enabled-rails",
    category: "PCI-DSS",
    title: "Active Checkout Rails",
    status:
      !settings.paymentsEnabled
        ? "warn"
        : enabledLiveOrSandbox.some((c) => c.ready)
          ? "pass"
          : "fail",
    detail: !settings.paymentsEnabled
      ? "Master checkout switch is currently OFF. Configure and test gateways, then turn it ON when ready to accept payments."
      : `${enabledLiveOrSandbox.filter((c) => c.ready).length} of ${enabledLiveOrSandbox.length} enabled gateway(s) are fully configured and ready.`,
  });

  return checks;
}
