import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { APP_URL, CURRENT_TERMS_VERSION } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import {
  consumeCheckoutRateLimit,
  consumeMpesaStkRateLimits,
  extractClientIp,
  hashIdentifier,
} from "@/lib/rate-limit";
import {
  buildPaymentConsentText,
  checkoutCreateSchema,
  hashConsentStatement,
} from "@/lib/payments/consent";
import {
  getPaymentSettings,
  resolveBackendRailForCustomerMethod,
} from "@/lib/payments/config";
import {
  hasUserEntitlement,
  logPaymentAudit,
  resolvePurchasableItem,
} from "@/lib/payments/catalog";
import { generatePaymentReference } from "@/lib/payments/crypto";
import { CUSTOMER_METHOD_LABELS } from "@/lib/payments/types";
import {
  createStripeCheckoutSession,
  createStripePaymentIntent,
} from "@/lib/payments/gateways/stripe";
import { createPayPalOrder } from "@/lib/payments/gateways/paypal";
import { initializePaystackTransaction } from "@/lib/payments/gateways/paystack";
import {
  initiateDarajaStkPush,
  maskKenyanPhone,
} from "@/lib/payments/gateways/mpesa-daraja";
import {
  validateMethodAmountLimits,
  validatePesaLinkAccountNumber,
  validatePesaLinkPhone,
  validateSafaricomMpesaPhone,
} from "@/lib/payments/validation";

const SAFE_LOCAL_DEV_ORIGIN_RE =
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
const SAFE_DEV_TUNNEL_ORIGIN_RE =
  /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.devtunnels\.ms$/i;

function getSafeBaseUrl(request: Request): string {
  const configured = APP_URL.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    return configured;
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  if (!host) return configured;

  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  const candidate = `${proto}://${host}`.replace(/\/+$/, "");

  if (
    SAFE_LOCAL_DEV_ORIGIN_RE.test(candidate) ||
    SAFE_DEV_TUNNEL_ORIGIN_RE.test(candidate)
  ) {
    return candidate;
  }

  return configured;
}

function maintenanceResponse(method: string, methodLabel: string) {
  return NextResponse.json(
    {
      ok: false,
      code: "METHOD_MAINTENANCE",
      method,
      methodLabel,
      message: `${methodLabel} is currently undergoing maintenance. No charge was made — please choose another payment method or try again shortly.`,
    },
    { status: 503 },
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json(
      { ok: false, message: "Please sign in to complete your payment." },
      { status: 401 },
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      emailVerified: true,
      termsVersion: true,
    },
  });

  if (!dbUser) {
    return NextResponse.json(
      { ok: false, message: "Account not found." },
      { status: 401 },
    );
  }

  if (!dbUser.emailVerified) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please verify your email address before making a payment.",
      },
      { status: 403 },
    );
  }

  if (dbUser.termsVersion !== CURRENT_TERMS_VERSION) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please accept the latest Terms and Risk Disclaimer first.",
      },
      { status: 403 },
    );
  }

  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIdentifier(clientIp);
  const rl = await consumeCheckoutRateLimit(dbUser.id, clientIp);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: rl.message },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = checkoutCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          parsed.error.issues[0]?.message ||
          "Please confirm all required checkout fields and consent checkboxes.",
      },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const friendlyMethodLabel =
    input.method === "mpesa" && input.mpesaOption === "manual"
      ? "M-Pesa Paybill / Till"
      : CUSTOMER_METHOD_LABELS[input.method];

  const settings = await getPaymentSettings();
  if (input.consentVersion !== settings.consentVersion) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Checkout consent terms were updated. Please reload this page to review and re-confirm.",
      },
      { status: 409 },
    );
  }

  if (input.itemType === "MENTORSHIP" && !settings.mentorshipPaymentsEnabled) {
    return maintenanceResponse(input.method, "Premium Mentorship checkout");
  }

  // Server-authoritative item & pricing lookup
  const checkItem = await resolvePurchasableItem({
    itemType: input.itemType,
    itemId: input.itemId,
    preferredCurrency: input.currency,
    usdToKesRate: settings.usdToKesRate,
  });

  if (!checkItem) {
    return NextResponse.json(
      {
        ok: false,
        message: "The requested item is not currently available for purchase.",
      },
      { status: 404 },
    );
  }

  const alreadyOwned = await hasUserEntitlement(
    dbUser.id,
    checkItem.itemType,
    checkItem.itemId,
  );
  if (alreadyOwned) {
    return NextResponse.json(
      {
        ok: false,
        alreadyUnlocked: true,
        message: "You already have active access to this item.",
        returnPath: checkItem.returnPath,
      },
      { status: 409 },
    );
  }

  // Validate real-world bank/network single-transaction limits before starting checkout
  const limitCheck = validateMethodAmountLimits({
    method: input.method,
    mpesaOption: input.mpesaOption,
    amountMinor: checkItem.amountMinor,
    currency: checkItem.currency,
  });
  if (!limitCheck.ok) {
    return NextResponse.json(
      { ok: false, message: limitCheck.message },
      { status: 400 },
    );
  }

  // Validate Safaricom M-Pesa phone number prefix before routing to STK Push
  let normalizedPhone: string | null = null;
  let maskedPhone: string | null = null;
  if (input.method === "mpesa" && input.mpesaOption === "express") {
    if (!input.phoneNumber || input.phoneNumber.trim().length < 9) {
      return NextResponse.json(
        { ok: false, message: "Please enter your Safaricom M-Pesa phone number (e.g. 0712 345 678)." },
        { status: 400 },
      );
    }
    const phoneCheck = validateSafaricomMpesaPhone(input.phoneNumber);
    if (!phoneCheck.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: phoneCheck.message,
        },
        { status: 400 },
      );
    }
    normalizedPhone = phoneCheck.normalized;
    maskedPhone = maskKenyanPhone(normalizedPhone);
    const stkLimit = await consumeMpesaStkRateLimits({
      ip: clientIp,
      normalizedPhone,
    });
    if (!stkLimit.allowed) {
      return NextResponse.json(
        { ok: false, message: stkLimit.message },
        {
          status: 429,
          headers: { "Retry-After": String(stkLimit.retryAfterSeconds) },
        },
      );
    }
  }

  let maskedPesaLinkAccount: string | null = null;
  let maskedPesaLinkPhone: string | null = null;
  if (input.method === "pesalink") {
    const acctRes = validatePesaLinkAccountNumber(
      input.senderBank || "Other PesaLink-Enabled Bank",
      input.senderAccountNumber || "",
    );
    if (!acctRes.ok) {
      return NextResponse.json({ ok: false, message: acctRes.message }, { status: 400 });
    }
    const phoneRes = validatePesaLinkPhone(input.senderPhone || "");
    if (!phoneRes.ok) {
      return NextResponse.json({ ok: false, message: phoneRes.message }, { status: 400 });
    }
    maskedPesaLinkAccount = acctRes.masked;
    maskedPesaLinkPhone = phoneRes.masked;
  }

  // Smart backend router — completely encapsulated from the client
  const resolved = await resolveBackendRailForCustomerMethod({
    method: input.method,
    mpesaOption: input.mpesaOption,
    currency: input.currency,
  });

  if (!resolved.available) {
    await logPaymentAudit({
      actorType: "SYSTEM",
      actorId: dbUser.id,
      action: "CHECKOUT_METHOD_UNAVAILABLE",
      summary: `Customer attempted ${input.method}:${input.mpesaOption} (${input.currency}) for ${checkItem.title}, routed to maintenance modal (reason: ${resolved.reason}).`,
      ipHash,
    });
    return maintenanceResponse(input.method, friendlyMethodLabel);
  }

  const item = await resolvePurchasableItem({
    itemType: input.itemType,
    itemId: input.itemId,
    preferredCurrency: resolved.resolvedCurrency,
    usdToKesRate: settings.usdToKesRate,
  });

  if (!item) {
    return maintenanceResponse(input.method, friendlyMethodLabel);
  }

  const reference = generatePaymentReference();
  const consentAcceptedAt = new Date();
  const consentStatement = buildPaymentConsentText({
    consentVersion: settings.consentVersion,
    itemTitle: item.title,
    amountMinor: item.amountMinor,
    currency: item.currency,
    method: input.method,
    mpesaOption: input.mpesaOption,
    refundPolicySummary: settings.refundPolicySummary,
  });
  const consentTextHash = hashConsentStatement(consentStatement);
  const userAgent = request.headers.get("user-agent")?.slice(0, 240) ?? null;
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  const txRow = await prisma.paymentTransaction.create({
    data: {
      reference,
      userId: dbUser.id,
      itemType: item.itemType,
      itemId: item.itemId,
      itemTitle: item.title,
      provider: resolved.provider,
      paymentChannel: resolved.channel,
      mode: resolved.gateway.mode,
      currency: item.currency,
      amountMinor: item.amountMinor,
      usdEquivalentCents: item.priceUsdCents,
      status: "PENDING",
      payerPhoneMasked: maskedPhone ?? maskedPesaLinkPhone,
      customerNote:
        input.method === "pesalink" && input.senderBank
          ? `${input.senderBank} · ${input.billingName || ""} · Acct ${maskedPesaLinkAccount || "••••"}`.slice(0, 280)
          : input.billingName
            ? `${input.billingName}${input.billingCountry ? ` (${input.billingCountry})` : ""}${input.billingPostalCode ? ` ${input.billingPostalCode}` : ""}`.slice(0, 280)
            : null,
      consentVersion: settings.consentVersion,
      consentAcceptedAt,
      consentTextHash,
      consentIpHash: ipHash,
      consentUserAgent: userAgent,
      expiresAt,
    },
  });

  await logPaymentAudit({
    transactionId: txRow.id,
    actorType: "USER",
    actorId: dbUser.id,
    action: "CHECKOUT_CREATED",
    summary: `Consent v${settings.consentVersion} (${consentTextHash.slice(0, 12)}...). Created ${reference} for ${item.title} via ${resolved.provider}:${resolved.channel} (${item.currency} ${(item.amountMinor / 100).toFixed(item.currency === "KES" ? 0 : 2)}).`,
    ipHash,
  });

  const baseUrl = getSafeBaseUrl(request);
  const returnBaseUrl = `${baseUrl}/checkout/return?ref=${encodeURIComponent(reference)}`;
  const cancelBaseUrl = `${baseUrl}/checkout?type=${encodeURIComponent(item.itemType)}&id=${encodeURIComponent(item.itemId)}&cancelled=1`;
  const gatewayCfg = resolved.gateway;

  try {
    if (resolved.provider === "STRIPE") {
      const pubKey = String(gatewayCfg.publicConfig.publishableKey || "").trim();
      const useInlineElements = /^pk_(test|live)_[A-Za-z0-9]+$/.test(pubKey);

      if (useInlineElements) {
        const intentRes = await createStripePaymentIntent({
          credentials: {
            secretKey: gatewayCfg.secrets.secretKey || "",
            webhookSecret: gatewayCfg.secrets.webhookSecret,
            statementDescriptor: String(gatewayCfg.publicConfig.statementDescriptor || ""),
            mode: gatewayCfg.mode,
          },
          reference,
          customerEmail: dbUser.email,
          itemTitle: item.title,
          amountMinor: item.amountMinor,
          currency: item.currency,
          metadata: {
            userId: dbUser.id,
            itemType: item.itemType,
            itemId: item.itemId,
            billingName: input.billingName || "",
            billingCountry: input.billingCountry || "",
            billingPostalCode: input.billingPostalCode || "",
            consentHash: consentTextHash.slice(0, 32),
          },
        });

        await prisma.paymentTransaction.update({
          where: { id: txRow.id },
          data: { providerRef: intentRes.paymentIntentId, status: "PROCESSING" },
        });

        return NextResponse.json({
          ok: true,
          flow: "stripe_intent",
          reference,
          clientSecret: intentRes.clientSecret,
          returnPath: item.returnPath,
        });
      }

      const sessionRes = await createStripeCheckoutSession({
        credentials: {
          secretKey: gatewayCfg.secrets.secretKey || "",
          webhookSecret: gatewayCfg.secrets.webhookSecret,
          statementDescriptor: String(gatewayCfg.publicConfig.statementDescriptor || ""),
          mode: gatewayCfg.mode,
        },
        reference,
        customerEmail: dbUser.email,
        itemTitle: item.title,
        itemDescription: item.summary,
        amountMinor: item.amountMinor,
        currency: item.currency,
        successUrl: `${returnBaseUrl}&provider=STRIPE&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: cancelBaseUrl,
        metadata: {
          userId: dbUser.id,
          itemType: item.itemType,
          itemId: item.itemId,
          billingName: input.billingName || "",
          billingCountry: input.billingCountry || "",
          consentHash: consentTextHash.slice(0, 32),
        },
      });

      await prisma.paymentTransaction.update({
        where: { id: txRow.id },
        data: { providerRef: sessionRes.sessionId, status: "PROCESSING" },
      });

      return NextResponse.json({
        ok: true,
        flow: "redirect",
        reference,
        redirectUrl: sessionRes.url,
      });
    }

    if (resolved.provider === "PAYPAL") {
      const orderRes = await createPayPalOrder({
        credentials: {
          clientId: String(gatewayCfg.publicConfig.clientId || ""),
          clientSecret: gatewayCfg.secrets.clientSecret || "",
          webhookId: String(gatewayCfg.publicConfig.webhookId || ""),
          mode: gatewayCfg.mode,
        },
        reference,
        itemTitle: item.title,
        payerEmail: dbUser.email,
        amountMinor: item.amountMinor,
        currency: item.currency,
        returnUrl: `${returnBaseUrl}&provider=PAYPAL`,
        cancelUrl: cancelBaseUrl,
      });

      await prisma.paymentTransaction.update({
        where: { id: txRow.id },
        data: { providerRef: orderRes.orderId, status: "PROCESSING" },
      });

      return NextResponse.json({
        ok: true,
        flow: "redirect",
        reference,
        redirectUrl: orderRes.approvalUrl,
      });
    }

    if (resolved.provider === "PAYSTACK") {
      const initRes = await initializePaystackTransaction({
        credentials: {
          secretKey: gatewayCfg.secrets.secretKey || "",
          publicKey: String(gatewayCfg.publicConfig.publicKey || ""),
          mode: gatewayCfg.mode,
        },
        reference,
        email: dbUser.email,
        amountMinor: item.amountMinor,
        currency: item.currency,
        channel: resolved.channel,
        callbackUrl: `${returnBaseUrl}&provider=PAYSTACK`,
        metadata: {
          reference,
          userId: dbUser.id,
          itemType: item.itemType,
          itemId: item.itemId,
          billing_name: input.billingName || dbUser.name || "",
          billing_country: input.billingCountry || "",
          sender_bank: input.senderBank || "",
          consentVersion: settings.consentVersion,
        },
      });

      await prisma.paymentTransaction.update({
        where: { id: txRow.id },
        data: { providerRef: initRes.reference, status: "PROCESSING" },
      });

      return NextResponse.json({
        ok: true,
        flow: "redirect",
        reference,
        redirectUrl: initRes.authorizationUrl,
      });
    }

    if (resolved.provider === "MPESA_DARAJA") {
      const callbackSecret = gatewayCfg.secrets.callbackSecret || "";
      const callbackUrlWithToken = `${baseUrl}/api/payments/webhooks/mpesa?token=${encodeURIComponent(callbackSecret)}`;
      const transactionType =
        gatewayCfg.publicConfig.transactionType === "CustomerBuyGoodsOnline"
          ? "CustomerBuyGoodsOnline"
          : "CustomerPayBillOnline";

      const stkRes = await initiateDarajaStkPush({
        credentials: {
          consumerKey: gatewayCfg.secrets.consumerKey || "",
          consumerSecret: gatewayCfg.secrets.consumerSecret || "",
          passkey: gatewayCfg.secrets.passkey || "",
          callbackSecret,
          shortCode: String(gatewayCfg.publicConfig.shortCode || ""),
          partyB: String(gatewayCfg.publicConfig.partyB || ""),
          transactionType,
          accountReferencePrefix: String(
            gatewayCfg.publicConfig.accountReferencePrefix || "TTG",
          ),
          enforceIpAllowlist: Boolean(gatewayCfg.publicConfig.enforceIpAllowlist),
          mode: gatewayCfg.mode,
        },
        phoneNumber: normalizedPhone!,
        amountKes: item.amountMinor / 100,
        reference,
        description: item.title,
        callbackUrlWithToken,
      });

      await prisma.paymentTransaction.update({
        where: { id: txRow.id },
        data: {
          providerRef: stkRes.checkoutRequestId,
          status: "PROCESSING",
        },
      });

      return NextResponse.json({
        ok: true,
        flow: "stk_push",
        reference,
        message: "We've sent an M-Pesa payment prompt to your phone. Enter your PIN to approve.",
        maskedPhone,
        amountMinor: item.amountMinor,
        currency: item.currency,
      });
    }

    // Manual rails: PESALINK_DIRECT or MPESA_MANUAL
    return NextResponse.json({
      ok: true,
      flow: "manual",
      reference,
      amountMinor: item.amountMinor,
      currency: item.currency,
      manualDetails: resolved.manualDetails,
    });
  } catch (error) {
    // Log exact internal error ONLY on the server — show friendly maintenance modal to users.
    const internalReason =
      error instanceof Error ? error.message : "Payment provider error.";
    await prisma.paymentTransaction.update({
      where: { id: txRow.id },
      data: {
        status: "FAILED",
        failureReason: internalReason.slice(0, 500),
      },
    });
    await logPaymentAudit({
      transactionId: txRow.id,
      actorType: "SYSTEM",
      action: "CHECKOUT_GATEWAY_ERROR",
      summary: `Gateway ${resolved.provider} failed for ${reference}: ${internalReason.slice(0, 300)}`,
      ipHash,
    });

    return maintenanceResponse(input.method, friendlyMethodLabel);
  }
}
