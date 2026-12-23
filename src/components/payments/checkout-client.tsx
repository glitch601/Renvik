"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  HeadphonesIcon,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import type {
  CustomerCheckoutConfig,
  CustomerPaymentMethod,
  MpesaSubOption,
  PaymentCurrency,
  PublicPaymentOption,
  ResolvedPurchasableItem,
} from "@/lib/payments/types";
import {
  BILLING_COUNTRIES,
  PESALINK_BANKS,
  detectCardBrand,
  formatCardExpiryInput,
  formatCardNumberInput,
  getPesaLinkBankProfile,
  stripDigits,
  validateCardCvv,
  validateCardExpiry,
  validateCardNumber,
  validatePesaLinkAccountNumber,
  validatePesaLinkPhone,
  validateSafaricomMpesaPhone,
} from "@/lib/payments/validation";
import {
  StripeCardElements,
  type StripeElementsHandle,
} from "@/components/payments/stripe-card-elements";

interface CheckoutClientProps {
  brandName: string;
  userEmail: string;
  userName?: string;
  item: ResolvedPurchasableItem;
  checkoutConfig: CustomerCheckoutConfig;
  cancelled: boolean;
}

function formatAmount(amountMinor: number, currency: PaymentCurrency): string {
  if (currency === "KES") {
    return `KES ${Math.round(amountMinor / 100).toLocaleString("en-KE")}`;
  }
  return `$${(amountMinor / 100).toFixed(2)} USD`;
}

function getMethodIcon(id: CustomerPaymentMethod) {
  switch (id) {
    case "mpesa":
      return Smartphone;
    case "card":
      return CreditCard;
    case "paypal":
      return Wallet;
    case "pesalink":
      return Building2;
  }
}

export function CheckoutClient({
  brandName,
  userEmail,
  userName = "",
  item,
  checkoutConfig,
  cancelled,
}: CheckoutClientProps) {
  const router = useRouter();
  const methods = checkoutConfig.methods;

  // M-Pesa default (Kenya mobile-money-first conversion best practice)
  const [selectedMethod, setSelectedMethod] =
    useState<CustomerPaymentMethod>("mpesa");
  const [mpesaOption, setMpesaOption] = useState<MpesaSubOption>("express");
  const [cardCurrency, setCardCurrency] = useState<PaymentCurrency>(
    checkoutConfig.defaultCurrency === "KES" ? "KES" : "USD",
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const [billingName, setBillingName] = useState(userName);
  const [billingCountry, setBillingCountry] = useState("KE");
  const [billingPostalCode, setBillingPostalCode] = useState("");

  // Inline card state (NEVER sent to our server — validated client-side only;
  // when Stripe Elements is configured, real js.stripe.com iframes replace these inputs)
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardTouched, setCardTouched] = useState({ num: false, exp: false, cvc: false });

  // Stripe Elements handle & status when active
  const stripeHandleRef = useRef<StripeElementsHandle | null>(null);
  const [stripeStatus, setStripeStatus] = useState<{
    allComplete: boolean;
    error: string | null;
  }>({ allComplete: false, error: null });
  const handleStripeReady = useCallback((h: StripeElementsHandle | null) => {
    stripeHandleRef.current = h;
  }, []);
  const handleStripeStatus = useCallback(
    (s: { allComplete: boolean; error: string | null }) => setStripeStatus(s),
    [],
  );

  // PesaLink required bank details
  const [senderBank, setSenderBank] = useState<string>(PESALINK_BANKS[0]);
  const [senderAccountNumber, setSenderAccountNumber] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [pesaTouched, setPesaTouched] = useState({ acct: false, phone: false });

  const phoneValidation = useMemo(() => {
    const cleaned = phoneNumber.trim();
    if (cleaned.length < 9) return null;
    return validateSafaricomMpesaPhone(cleaned);
  }, [phoneNumber]);

  const cardBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);
  const cardNumValidation = useMemo(
    () => (cardNumber ? validateCardNumber(cardNumber) : null),
    [cardNumber],
  );
  const cardExpValidation = useMemo(
    () => (cardExpiry ? validateCardExpiry(cardExpiry) : null),
    [cardExpiry],
  );
  const cardCvvValidation = useMemo(
    () => (cardCvv ? validateCardCvv(cardCvv, cardBrand) : null),
    [cardCvv, cardBrand],
  );

  const selectedBankProfile = useMemo(
    () => getPesaLinkBankProfile(senderBank),
    [senderBank],
  );
  const pesaAcctValidation = useMemo(
    () =>
      senderAccountNumber
        ? validatePesaLinkAccountNumber(senderBank, senderAccountNumber)
        : null,
    [senderBank, senderAccountNumber],
  );
  const pesaPhoneValidation = useMemo(
    () => (senderPhone ? validatePesaLinkPhone(senderPhone) : null),
    [senderPhone],
  );

  const usingStripeElements = Boolean(checkoutConfig.inlineCardTokenKey);

  // Mandatory explicit user consent — ALL un-ticked by default
  const [consentAuth, setConsentAuth] = useState(false);
  const [consentTerms, setConsentTerms] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState(
    cancelled
      ? "Checkout was cancelled. No charge was made — you can choose any payment method below to try again."
      : "",
  );

  // Maintenance in Progress Modal state
  const [maintenanceModal, setMaintenanceModal] = useState<{
    method: CustomerPaymentMethod;
    methodLabel: string;
    message: string;
  } | null>(null);

  // Active M-Pesa STK waiting state (45-second countdown)
  const [stkState, setStkState] = useState<{
    reference: string;
    message: string;
    maskedPhone: string;
    secondsLeft: number;
    status: "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED" | "TIMEOUT";
    detail?: string;
  } | null>(null);

  // Active manual transfer instructions state
  const [manualState, setManualState] = useState<{
    reference: string;
    amountMinor: number;
    currency: PaymentCurrency;
    manualDetails?: PublicPaymentOption["manualDetails"];
    submitted: boolean;
  } | null>(null);
  const [receiptCode, setReceiptCode] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [isSubmittingReceipt, setIsSubmittingReceipt] = useState(false);
  const [manualSuccess, setManualSuccess] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeCurrency: PaymentCurrency = useMemo(() => {
    if (selectedMethod === "mpesa" || selectedMethod === "pesalink") return "KES";
    if (selectedMethod === "paypal") return "USD";
    return cardCurrency;
  }, [selectedMethod, cardCurrency]);

  const activeAmountMinor =
    activeCurrency === "KES" ? item.priceKesMinor : item.priceUsdCents;

  const friendlyMethodName = useMemo(() => {
    if (selectedMethod === "mpesa") {
      return mpesaOption === "manual"
        ? "M-Pesa (Paybill / Till)"
        : "M-Pesa Express";
    }
    if (selectedMethod === "card") return "Credit or Debit Card";
    if (selectedMethod === "paypal") return "PayPal";
    return "PesaLink Bank Transfer";
  }, [selectedMethod, mpesaOption]);

  const allConsented = consentAuth && consentTerms && consentPrivacy;
  const activeStep: 1 | 2 | 3 =
    stkState || manualState ? 3 : allConsented ? 2 : 1;

  // Countdown timer for M-Pesa STK prompt
  useEffect(() => {
    if (!stkState || stkState.status !== "PROCESSING") return;
    const timer = window.setInterval(() => {
      setStkState((prev) => {
        if (!prev || prev.status !== "PROCESSING") return prev;
        if (prev.secondsLeft <= 1) {
          return {
            ...prev,
            secondsLeft: 0,
            status: "TIMEOUT",
            detail:
              "We didn't receive confirmation yet. If you already entered your PIN, check your Billing & Receipts page in a moment — otherwise tap Retry.",
          };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stkState]);

  // Automatic status polling for M-Pesa STK prompt
  useEffect(() => {
    if (!stkState || stkState.status !== "PROCESSING") return;
    let active = true;

    const poller = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/payments/transactions/${encodeURIComponent(stkState.reference)}?verify=1`,
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          transaction?: {
            status: string;
            failureReason?: string | null;
            providerReceipt?: string | null;
          };
        } | null;

        if (!active || !res.ok || !data?.ok || !data.transaction) return;

        if (data.transaction.status === "COMPLETED") {
          setStkState((prev) =>
            prev
              ? {
                  ...prev,
                  status: "COMPLETED",
                  detail: data.transaction?.providerReceipt || undefined,
                }
              : null,
          );
          window.clearInterval(poller);
        } else if (
          data.transaction.status === "FAILED" ||
          data.transaction.status === "CANCELLED"
        ) {
          setStkState((prev) =>
            prev
              ? {
                  ...prev,
                  status:
                    data.transaction?.status === "CANCELLED"
                      ? "CANCELLED"
                      : "FAILED",
                  detail:
                    data.transaction?.failureReason ||
                    "The M-Pesa prompt was not completed.",
                }
              : null,
          );
          window.clearInterval(poller);
        }
      } catch {
        // Ignore transient network polling errors
      }
    }, 4000);

    return () => {
      active = false;
      window.clearInterval(poller);
    };
  }, [stkState]);

  function handleSelectMethod(id: CustomerPaymentMethod) {
    setSelectedMethod(id);
    setInlineError("");
  }

  function handleSwitchFromMaintenance(id: CustomerPaymentMethod) {
    setMaintenanceModal(null);
    setSelectedMethod(id);
    setInlineError("");
  }

  function handleCopyValue(key: string, value: string) {
    void navigator.clipboard.writeText(value).then(() => {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    });
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setInlineError("");

    if (!allConsented) {
      setInlineError(
        "Please tick all three confirmation boxes before proceeding with your payment.",
      );
      return;
    }

    if (
      selectedMethod === "mpesa" &&
      mpesaOption === "express"
    ) {
      const check = validateSafaricomMpesaPhone(phoneNumber);
      if (!check.ok) {
        setInlineError(check.message);
        return;
      }
    }

    if (selectedMethod === "card") {
      if (billingName.trim().length < 2) {
        setInlineError("Please enter the cardholder full name as printed on your card.");
        return;
      }
      if (!billingCountry) {
        setInlineError("Please select your billing country for bank verification.");
        return;
      }
      if (usingStripeElements) {
        if (!stripeStatus.allComplete) {
          setInlineError(
            stripeStatus.error ||
              "Please complete your card number, expiry date, and CVV.",
          );
          return;
        }
      } else {
        setCardTouched({ num: true, exp: true, cvc: true });
        const nCheck = validateCardNumber(cardNumber);
        if (!nCheck.ok) {
          setInlineError(nCheck.message);
          return;
        }
        const eCheck = validateCardExpiry(cardExpiry);
        if (!eCheck.ok) {
          setInlineError(eCheck.message);
          return;
        }
        const cCheck = validateCardCvv(cardCvv, nCheck.brand);
        if (!cCheck.ok) {
          setInlineError(cCheck.message);
          return;
        }
      }
    }

    if (selectedMethod === "pesalink") {
      setPesaTouched({ acct: true, phone: true });
      if (!senderBank) {
        setInlineError("Please select the Kenyan bank you are transferring from.");
        return;
      }
      if (billingName.trim().length < 2) {
        setInlineError("Please enter the bank account holder name for transfer matching.");
        return;
      }
      const acctCheck = validatePesaLinkAccountNumber(senderBank, senderAccountNumber);
      if (!acctCheck.ok) {
        setInlineError(acctCheck.message);
        return;
      }
      const pCheck = validatePesaLinkPhone(senderPhone);
      if (!pCheck.ok) {
        setInlineError(pCheck.message);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      // SECURITY: Raw cardNumber, cardExpiry, and cardCvv are NEVER sent in this JSON payload!
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: item.itemType,
          itemId: item.itemId,
          method: selectedMethod,
          mpesaOption: selectedMethod === "mpesa" ? mpesaOption : "express",
          currency: activeCurrency,
          phoneNumber:
            selectedMethod === "mpesa" && mpesaOption === "express"
              ? phoneNumber.trim()
              : null,
          billingName:
            selectedMethod === "card" || selectedMethod === "pesalink"
              ? billingName.trim()
              : null,
          billingCountry:
            selectedMethod === "card" ? billingCountry : null,
          billingPostalCode:
            selectedMethod === "card" && billingPostalCode.trim()
              ? billingPostalCode.trim()
              : null,
          senderBank:
            selectedMethod === "pesalink" ? senderBank : null,
          senderAccountNumber:
            selectedMethod === "pesalink" ? stripDigits(senderAccountNumber) : null,
          senderPhone:
            selectedMethod === "pesalink" ? senderPhone.trim() : null,
          consentVersion: checkoutConfig.consentVersion,
          consentPaymentAuthorization: true,
          consentTermsAndRefund: true,
          consentPrivacyAndProcessor: true,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        method?: CustomerPaymentMethod;
        methodLabel?: string;
        flow?: "redirect" | "stripe_intent" | "stk_push" | "manual";
        reference?: string;
        clientSecret?: string;
        redirectUrl?: string;
        message?: string;
        maskedPhone?: string;
        amountMinor?: number;
        currency?: PaymentCurrency;
        manualDetails?: PublicPaymentOption["manualDetails"];
        alreadyUnlocked?: boolean;
        returnPath?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        if (data?.alreadyUnlocked && data.returnPath) {
          router.push(data.returnPath);
          return;
        }
        if (data?.code === "METHOD_MAINTENANCE") {
          setMaintenanceModal({
            method: data.method ?? selectedMethod,
            methodLabel: data.methodLabel ?? friendlyMethodName,
            message:
              data.message ||
              `${friendlyMethodName} is currently undergoing maintenance. No charge was made — please choose another payment method or try again shortly.`,
          });
          return;
        }
        setInlineError(
          data?.message ||
            "We couldn't start your payment right now. Please try again.",
        );
        return;
      }

      if (data.flow === "stripe_intent" && data.clientSecret && data.reference) {
        if (!stripeHandleRef.current) {
          setInlineError("Card fields are still loading. Please try again in a moment.");
          return;
        }
        const confirmed = await stripeHandleRef.current.confirmCardPayment({
          clientSecret: data.clientSecret,
          billingName: billingName.trim(),
          billingEmail: userEmail,
          billingCountry,
          billingPostalCode: billingPostalCode.trim() || undefined,
        });
        if (!confirmed.ok) {
          setInlineError(
            confirmed.error ||
              "Your bank declined the card payment. Please check details or try another method.",
          );
          return;
        }
        router.push(
          `/checkout/return?ref=${encodeURIComponent(data.reference)}&provider=STRIPE`,
        );
        return;
      }

      if (data.flow === "redirect" && data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }

      if (data.flow === "stk_push" && data.reference) {
        setStkState({
          reference: data.reference,
          message:
            data.message ||
            "We've sent an M-Pesa payment prompt to your phone. Enter your PIN to approve.",
          maskedPhone: data.maskedPhone || phoneNumber,
          secondsLeft: 45,
          status: "PROCESSING",
        });
        return;
      }

      if (data.flow === "manual" && data.reference) {
        setManualState({
          reference: data.reference,
          amountMinor: data.amountMinor ?? activeAmountMinor,
          currency: data.currency ?? activeCurrency,
          manualDetails: data.manualDetails,
          submitted: false,
        });
      }
    } catch {
      setMaintenanceModal({
        method: selectedMethod,
        methodLabel: friendlyMethodName,
        message:
          "We are experiencing a temporary connection interruption with this payment service. No charge was made — please try again shortly or pick another method.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleManualReceiptSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualState) return;
    setInlineError("");
    setManualSuccess("");
    setIsSubmittingReceipt(true);
    try {
      const res = await fetch("/api/payments/manual/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: manualState.reference,
          receiptCode: receiptCode.trim(),
          customerNote: customerNote.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setInlineError(data?.message || "Could not submit your confirmation code.");
        return;
      }
      setManualState((prev) => (prev ? { ...prev, submitted: true } : null));
      setManualSuccess(
        data.message ||
          "Confirmation code received. Your access will unlock once verified.",
      );
    } catch {
      setInlineError("Network error while submitting your confirmation code.");
    } finally {
      setIsSubmittingReceipt(false);
    }
  }

  const alternativeMethods = useMemo(
    () => methods.filter((m) => m.id !== (maintenanceModal?.method ?? selectedMethod)),
    [methods, maintenanceModal, selectedMethod],
  );

  return (
    <div className="mx-auto w-full max-w-[1080px] space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={item.returnPath}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold no-underline"
          style={{ color: "var(--label)" }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {item.productKind === "MENTORSHIP" ? "tracks" : "module"}
        </Link>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold"
          style={{
            backgroundColor: "rgba(60, 215, 157, 0.12)",
            border: "1px solid rgba(60, 215, 157, 0.28)",
            color: "var(--label)",
          }}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Secure Encrypted Checkout
        </span>
      </div>

      {/* 3-Step Progress Indicator */}
      <ol
        aria-label="Checkout progress"
        className="glass-card m-0 flex list-none flex-wrap items-center justify-between gap-3 px-5 py-3.5"
      >
        {(
          [
            { step: 1, label: "Choose Method" },
            { step: 2, label: "Details & Consent" },
            { step: 3, label: "Confirmation" },
          ] as const
        ).map((itemStep, idx) => {
          const isCurrent = activeStep === itemStep.step;
          const isDone = activeStep > itemStep.step;
          return (
            <li
              key={itemStep.step}
              className="flex flex-1 items-center gap-2.5 text-[12.5px] font-semibold"
            >
              <span
                className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold"
                style={{
                  backgroundColor: isDone
                    ? "#10B981"
                    : isCurrent
                      ? "var(--label)"
                      : "var(--input)",
                  color: isDone || isCurrent ? "#041522" : "var(--muted)",
                }}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : itemStep.step}
              </span>
              <span
                style={{
                  color: isCurrent || isDone ? "var(--text)" : "var(--muted)",
                }}
              >
                {itemStep.label}
              </span>
              {idx < 2 ? (
                <span
                  aria-hidden="true"
                  className="ml-auto hidden h-px flex-1 sm:block"
                  style={{ backgroundColor: "var(--line)" }}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Order Summary */}
        <aside className="space-y-5 lg:col-span-5">
          <section className="glass-card p-6">
            <p
              className="m-0 text-[11px] font-bold tracking-[0.16em] uppercase"
              style={{ color: "var(--label)" }}
            >
              {item.productKind === "MENTORSHIP"
                ? "Premium Mentorship"
                : "Course Access"}
            </p>
            <h1
              className="font-editorial mt-1.5 mb-2 text-[22px] font-semibold leading-[1.25]"
              style={{ color: "var(--text)" }}
            >
              {item.title}
            </h1>
            <p
              className="m-0 text-[13.5px] leading-[1.6]"
              style={{ color: "var(--muted)" }}
            >
              {item.summary}
            </p>

            <div
              className="mt-5 space-y-2.5 border-t pt-4 text-[13.5px]"
              style={{ borderColor: "var(--line)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--muted)" }}>Billing</span>
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {item.billingInterval === "ONE_TIME"
                    ? "One-time payment"
                    : item.billingInterval === "MONTHLY"
                      ? "Monthly access"
                      : "Quarterly access"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--muted)" }}>Account</span>
                <span
                  className="max-w-[200px] truncate font-medium"
                  style={{ color: "var(--text)" }}
                >
                  {userEmail}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--muted)" }}>Method</span>
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {friendlyMethodName}
                </span>
              </div>
              <div
                className="flex items-center justify-between border-t pt-3"
                style={{ borderColor: "var(--line)" }}
              >
                <span
                  className="text-[14px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Total Due
                </span>
                <div className="text-right">
                  <div
                    className="text-[24px] font-extrabold tabular-nums"
                    style={{ color: "var(--label)" }}
                  >
                    {formatAmount(activeAmountMinor, activeCurrency)}
                  </div>
                  <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                    {activeCurrency === "USD"
                      ? `Approx. ${formatAmount(item.priceKesMinor, "KES")}`
                      : `Approx. ${formatAmount(item.priceUsdCents, "USD")}`}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="glass-card p-5 text-[12.5px] leading-[1.6]">
            <div
              className="flex items-center gap-2 font-bold"
              style={{ color: "var(--text)" }}
            >
              <ShieldCheck
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--label)" }}
                aria-hidden="true"
              />
              Protected &amp; Private Checkout
            </div>
            <ul
              className="mt-2.5 mb-0 list-disc space-y-1.5 pl-5"
              style={{ color: "var(--muted)" }}
            >
              <li>
                Your card details and mobile PIN are never stored or visible to{" "}
                {brandName}.
              </li>
              <li>
                An official receipt is saved to your dashboard immediately after
                confirmation.
              </li>
              <li>
                No hidden fees — you authorize the exact total shown before
                paying.
              </li>
            </ul>
          </section>
        </aside>

        {/* Right: Payment Accordion OR Active Confirmation Flow */}
        <section className="glass-card p-6 lg:col-span-7">
          {stkState ? (
            <div className="space-y-5 py-2">
              <div className="flex items-center gap-3.5">
                {stkState.status === "COMPLETED" ? (
                  <CheckCircle2
                    className="h-9 w-9 shrink-0"
                    style={{ color: "#10B981" }}
                  />
                ) : stkState.status === "PROCESSING" ? (
                  <Loader2
                    className="h-9 w-9 shrink-0 animate-spin"
                    style={{ color: "var(--label)" }}
                  />
                ) : (
                  <AlertCircle
                    className="h-9 w-9 shrink-0"
                    style={{ color: "var(--status)" }}
                  />
                )}
                <div>
                  <h2
                    className="font-editorial m-0 text-[21px] font-semibold"
                    style={{ color: "var(--text)" }}
                  >
                    {stkState.status === "COMPLETED"
                      ? "Payment Confirmed!"
                      : stkState.status === "PROCESSING"
                        ? "Approve the Prompt on Your Phone"
                        : stkState.status === "CANCELLED"
                          ? "M-Pesa Prompt Cancelled"
                          : stkState.status === "TIMEOUT"
                            ? "Still Waiting for Confirmation"
                            : "Payment Not Completed"}
                  </h2>
                  <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
                    Phone: <strong style={{ color: "var(--text)" }}>{stkState.maskedPhone}</strong>{" "}
                    · Ref:{" "}
                    <span className="font-mono" style={{ color: "var(--label)" }}>
                      {stkState.reference}
                    </span>
                  </p>
                </div>
              </div>

              {stkState.status === "PROCESSING" ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span style={{ color: "var(--muted)" }}>
                      Enter your M-Pesa PIN when prompted
                    </span>
                    <span
                      className="font-mono font-bold tabular-nums"
                      style={{ color: "var(--label)" }}
                    >
                      {stkState.secondsLeft}s
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--input)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${Math.max(0, (stkState.secondsLeft / 45) * 100)}%`,
                        background: "linear-gradient(90deg, var(--p1), var(--p2))",
                      }}
                    />
                  </div>
                </div>
              ) : null}

              <div
                className="rounded-xl p-4 text-[13.5px] leading-[1.6]"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                  color: "var(--text)",
                }}
              >
                {stkState.status === "COMPLETED"
                  ? `Thank you! Your access is unlocked${stkState.detail ? ` (Receipt: ${stkState.detail})` : ""}.`
                  : stkState.detail || stkState.message}
              </div>

              <div className="flex flex-wrap gap-3">
                {stkState.status === "COMPLETED" ? (
                  <Link
                    href={item.returnPath}
                    className="btn-primary h-10 px-6 text-[13.5px] no-underline"
                  >
                    Open Unlocked Content
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setStkState(null)}
                      className="btn-primary h-10 px-5 text-[13.5px]"
                    >
                      Try Again or Change Method
                    </button>
                    <Link
                      href="/dashboard?section=billing"
                      className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
                    >
                      Check Billing &amp; Receipts
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : manualState ? (
            <div className="space-y-5">
              <div>
                <p
                  className="m-0 text-[11px] font-bold tracking-[0.16em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  Final Step · Send &amp; Confirm
                </p>
                <h2
                  className="font-editorial mt-1 mb-1 text-[21px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {manualState.manualDetails?.title || "Payment Instructions"}
                </h2>
                <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
                  Send exactly{" "}
                  <strong style={{ color: "var(--text)" }}>
                    {formatAmount(manualState.amountMinor, manualState.currency)}
                  </strong>{" "}
                  using your unique reference below, then enter your confirmation
                  code.
                </p>
              </div>

              <div
                className="divide-y rounded-xl"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line)",
                }}
              >
                {(manualState.manualDetails?.rows ?? []).map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div className="min-w-0">
                      <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                        {row.label}
                      </div>
                      <div
                        className="font-semibold break-all"
                        style={{ color: "var(--text)" }}
                      >
                        {row.value}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(row.label, row.value)}
                      className="btn-secondary h-8 shrink-0 px-2.5 text-[11.5px]"
                    >
                      {copiedKey === row.label ? (
                        <>
                          <Check className="h-3.5 w-3.5" style={{ color: "#10B981" }} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                  <div>
                    <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                      Unique Payment Reference
                    </div>
                    <div
                      className="font-mono font-bold"
                      style={{ color: "var(--label)" }}
                    >
                      {manualState.reference}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyValue("reference", manualState.reference)
                    }
                    className="btn-secondary h-8 shrink-0 px-2.5 text-[11.5px]"
                  >
                    {copiedKey === "reference" ? (
                      <>
                        <Check className="h-3.5 w-3.5" style={{ color: "#10B981" }} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {manualState.manualDetails?.instructions ? (
                <p
                  className="m-0 text-[12.5px] leading-[1.6]"
                  style={{ color: "var(--muted)" }}
                >
                  {manualState.manualDetails.instructions}
                </p>
              ) : null}

              {manualState.submitted ? (
                <div
                  className="space-y-3 rounded-xl p-4"
                  style={{
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    border: "1px solid rgba(16, 185, 129, 0.35)",
                  }}
                >
                  <p
                    className="m-0 flex items-center gap-2 text-[14px] font-bold"
                    style={{ color: "var(--label)" }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirmation Submitted
                  </p>
                  <p className="m-0 text-[13px]" style={{ color: "var(--text)" }}>
                    {manualSuccess}
                  </p>
                  <Link
                    href="/dashboard?section=billing"
                    className="btn-primary h-9 px-4 text-[13px] no-underline"
                  >
                    Track in Billing &amp; Receipts
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleManualReceiptSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="receipt-code"
                      className="mb-1.5 block text-[12.5px] font-semibold"
                    >
                      Confirmation / Transaction Code
                    </label>
                    <input
                      id="receipt-code"
                      type="text"
                      required
                      value={receiptCode}
                      onChange={(e) => setReceiptCode(e.target.value.toUpperCase())}
                      placeholder="e.g. UK82AB19CD or bank transfer reference"
                      className="field-input font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="customer-note"
                      className="mb-1.5 block text-[12.5px] font-semibold"
                    >
                      Sender Name (Optional)
                    </label>
                    <input
                      id="customer-note"
                      type="text"
                      maxLength={280}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Name on the M-Pesa or bank account used"
                      className="field-input"
                    />
                  </div>
                  {inlineError ? (
                    <p
                      role="alert"
                      className="m-0 text-[13px] font-medium"
                      style={{ color: "#FB7185" }}
                    >
                      {inlineError}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={isSubmittingReceipt}
                      className="btn-primary h-11 flex-1 text-[14px]"
                    >
                      {isSubmittingReceipt
                        ? "Submitting..."
                        : "Submit Confirmation Code"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualState(null)}
                      className="btn-secondary h-11 px-4 text-[13px]"
                    >
                      Change Method
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div>
                <h2
                  className="font-editorial m-0 text-[21px] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  Select Payment Method
                </h2>
                <p
                  className="mt-1 mb-0 text-[13px]"
                  style={{ color: "var(--muted)" }}
                >
                  Choose how you’d like to pay, enter the requested details, and
                  confirm below.
                </p>

                {/* Accordion Radio List */}
                <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Payment methods">
                  {methods.map((method) => {
                    const Icon = getMethodIcon(method.id);
                    const isSelected = selectedMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        className="overflow-hidden rounded-xl transition-all"
                        style={{
                          backgroundColor: isSelected
                            ? "rgba(60, 215, 157, 0.06)"
                            : "var(--input)",
                          border: `1px solid ${
                            isSelected ? "var(--label)" : "var(--line)"
                          }`,
                        }}
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectMethod(method.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent p-4 text-left"
                        >
                          <div className="flex items-center gap-3.5">
                            <span
                              className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2"
                              style={{
                                borderColor: isSelected
                                  ? "var(--label)"
                                  : "var(--line-strong)",
                              }}
                            >
                              {isSelected ? (
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: "var(--label)" }}
                                />
                              ) : null}
                            </span>

                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                backgroundColor: isSelected
                                  ? "rgba(60, 215, 157, 0.16)"
                                  : "var(--card)",
                                color: isSelected
                                  ? "var(--label)"
                                  : "var(--muted)",
                              }}
                            >
                              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>

                            <div>
                              <div
                                className="text-[14.5px] font-bold"
                                style={{ color: "var(--text)" }}
                              >
                                {method.label}
                              </div>
                              <div
                                className="text-[12px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {method.subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                            {method.badges.map((badge) => (
                              <span
                                key={badge}
                                className="rounded-md px-2 py-0.5 text-[10.5px] font-bold tracking-[0.02em]"
                                style={{
                                  backgroundColor: "var(--card)",
                                  border: "1px solid var(--line)",
                                  color: "var(--text)",
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        </button>

                        {/* Expanded Inline Details */}
                        {isSelected ? (
                          <div
                            className="space-y-4 border-t px-4 pt-3.5 pb-4 sm:pl-[56px]"
                            style={{ borderColor: "var(--line)" }}
                          >
                            {method.id === "mpesa" ? (
                              <>
                                <div
                                  className="grid grid-cols-2 gap-1.5 rounded-lg p-1"
                                  style={{ backgroundColor: "var(--card)" }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setMpesaOption("express")}
                                    className="cursor-pointer rounded-md border-0 py-2 text-[12px] font-bold transition-colors"
                                    style={{
                                      backgroundColor:
                                        mpesaOption === "express"
                                          ? "rgba(60, 215, 157, 0.18)"
                                          : "transparent",
                                      color:
                                        mpesaOption === "express"
                                          ? "var(--label)"
                                          : "var(--muted)",
                                    }}
                                  >
                                    Instant Prompt (STK)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setMpesaOption("manual")}
                                    className="cursor-pointer rounded-md border-0 py-2 text-[12px] font-bold transition-colors"
                                    style={{
                                      backgroundColor:
                                        mpesaOption === "manual"
                                          ? "rgba(60, 215, 157, 0.18)"
                                          : "transparent",
                                      color:
                                        mpesaOption === "manual"
                                          ? "var(--label)"
                                          : "var(--muted)",
                                    }}
                                  >
                                    Paybill / Till / Other
                                  </button>
                                </div>

                                {mpesaOption === "express" ? (
                                  <div>
                                    <label
                                      htmlFor="mpesa-phone-input"
                                      className="mb-1.5 block text-[12.5px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Safaricom M-Pesa Number
                                    </label>
                                    <input
                                      id="mpesa-phone-input"
                                      type="tel"
                                      inputMode="tel"
                                      autoComplete="tel"
                                      value={phoneNumber}
                                      onChange={(e) => setPhoneNumber(e.target.value)}
                                      placeholder="0712 345 678 or 0112 345 678"
                                      className="field-input"
                                    />
                                    {phoneValidation && !phoneValidation.ok ? (
                                      <p
                                        className="mt-1.5 mb-0 text-[11.5px] font-medium"
                                        style={{ color: "var(--status)" }}
                                      >
                                        {phoneValidation.message}
                                      </p>
                                    ) : (
                                      <p
                                        className="mt-1.5 mb-0 text-[11.5px]"
                                        style={{ color: "var(--muted)" }}
                                      >
                                        You’ll receive a PIN prompt on your phone for{" "}
                                        <strong style={{ color: "var(--text)" }}>
                                          {formatAmount(item.priceKesMinor, "KES")}
                                        </strong>
                                        . Single-transaction limit: KES 1 – KES 250,000.
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <p
                                    className="m-0 text-[12.5px] leading-[1.6]"
                                    style={{ color: "var(--muted)" }}
                                  >
                                    After confirming below, you’ll see our Paybill
                                    or Buy Goods Till details and a unique payment
                                    reference. Works with M-Pesa and Airtel Money
                                    transfers.
                                  </p>
                                )}
                              </>
                            ) : null}

                            {method.id === "card" ? (
                              <div className="space-y-3.5">
                                <div>
                                  <label
                                    htmlFor="card-holder-name"
                                    className="mb-1 block text-[12px] font-semibold"
                                    style={{ color: "var(--text)" }}
                                  >
                                    Cardholder Full Name
                                  </label>
                                  <input
                                    id="card-holder-name"
                                    type="text"
                                    autoComplete="cc-name"
                                    required
                                    value={billingName}
                                    onChange={(e) => setBillingName(e.target.value)}
                                    placeholder="Full name as printed on card"
                                    className="field-input field-input-compact"
                                  />
                                </div>

                                {usingStripeElements && checkoutConfig.inlineCardTokenKey ? (
                                  <StripeCardElements
                                    publishableKey={checkoutConfig.inlineCardTokenKey}
                                    onReady={handleStripeReady}
                                    onStatusChange={handleStripeStatus}
                                  />
                                ) : (
                                  <div className="space-y-3">
                                    <div>
                                      <div className="mb-1 flex items-center justify-between">
                                        <label
                                          htmlFor="card-number-input"
                                          className="text-[12px] font-semibold"
                                          style={{ color: "var(--text)" }}
                                        >
                                          Card Number
                                        </label>
                                        {cardBrand !== "UNKNOWN" ? (
                                          <span
                                            className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                                            style={{
                                              backgroundColor: "var(--card)",
                                              color: "var(--label)",
                                            }}
                                          >
                                            {cardBrand}
                                          </span>
                                        ) : null}
                                      </div>
                                      <input
                                        id="card-number-input"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="off"
                                        required
                                        value={cardNumber}
                                        onChange={(e) =>
                                          setCardNumber(
                                            formatCardNumberInput(e.target.value),
                                          )
                                        }
                                        onBlur={() =>
                                          setCardTouched((p) => ({ ...p, num: true }))
                                        }
                                        placeholder="1234 5678 9012 3456"
                                        className="field-input field-input-compact font-mono"
                                      />
                                      {cardTouched.num &&
                                      cardNumValidation &&
                                      !cardNumValidation.ok ? (
                                        <p
                                          className="mt-1 mb-0 text-[11.5px] font-medium"
                                          style={{ color: "#FB7185" }}
                                        >
                                          {cardNumValidation.message}
                                        </p>
                                      ) : null}
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                      <div>
                                        <label
                                          htmlFor="card-expiry-input"
                                          className="mb-1 block text-[12px] font-semibold"
                                          style={{ color: "var(--text)" }}
                                        >
                                          Expiry Date (MM / YY)
                                        </label>
                                        <input
                                          id="card-expiry-input"
                                          type="text"
                                          inputMode="numeric"
                                          autoComplete="off"
                                          required
                                          value={cardExpiry}
                                          onChange={(e) =>
                                            setCardExpiry(
                                              formatCardExpiryInput(e.target.value),
                                            )
                                          }
                                          onBlur={() =>
                                            setCardTouched((p) => ({ ...p, exp: true }))
                                          }
                                          placeholder="MM / YY"
                                          className="field-input field-input-compact font-mono"
                                        />
                                        {cardTouched.exp &&
                                        cardExpValidation &&
                                        !cardExpValidation.ok ? (
                                          <p
                                            className="mt-1 mb-0 text-[11.5px] font-medium"
                                            style={{ color: "#FB7185" }}
                                          >
                                            {cardExpValidation.message}
                                          </p>
                                        ) : null}
                                      </div>

                                      <div>
                                        <label
                                          htmlFor="card-cvv-input"
                                          className="mb-1 block text-[12px] font-semibold"
                                          style={{ color: "var(--text)" }}
                                        >
                                          CVV / CVC
                                        </label>
                                        <input
                                          id="card-cvv-input"
                                          type="password"
                                          inputMode="numeric"
                                          autoComplete="off"
                                          required
                                          maxLength={cardBrand === "AMEX" ? 4 : 3}
                                          value={cardCvv}
                                          onChange={(e) =>
                                            setCardCvv(
                                              stripDigits(e.target.value).slice(
                                                0,
                                                cardBrand === "AMEX" ? 4 : 3,
                                              ),
                                            )
                                          }
                                          onBlur={() =>
                                            setCardTouched((p) => ({ ...p, cvc: true }))
                                          }
                                          placeholder={cardBrand === "AMEX" ? "1234" : "123"}
                                          className="field-input field-input-compact font-mono"
                                        />
                                        {cardTouched.cvc &&
                                        cardCvvValidation &&
                                        !cardCvvValidation.ok ? (
                                          <p
                                            className="mt-1 mb-0 text-[11.5px] font-medium"
                                            style={{ color: "#FB7185" }}
                                          >
                                            {cardCvvValidation.message}
                                          </p>
                                        ) : null}
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <div className="grid gap-3 sm:grid-cols-2">
                                  <div>
                                    <label
                                      htmlFor="card-billing-country"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Billing Country
                                    </label>
                                    <select
                                      id="card-billing-country"
                                      autoComplete="country"
                                      value={billingCountry}
                                      onChange={(e) => setBillingCountry(e.target.value)}
                                      className="field-input field-input-compact"
                                    >
                                      {BILLING_COUNTRIES.map((c) => (
                                        <option key={c.code} value={c.code}>
                                          {c.name} ({c.code})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="card-postal-code"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Postal / ZIP Code (Optional)
                                    </label>
                                    <input
                                      id="card-postal-code"
                                      type="text"
                                      autoComplete="postal-code"
                                      maxLength={16}
                                      value={billingPostalCode}
                                      onChange={(e) => setBillingPostalCode(e.target.value)}
                                      placeholder="e.g. 00100"
                                      className="field-input field-input-compact"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <p
                                    className="m-0 mb-1.5 text-[12px] font-semibold"
                                    style={{ color: "var(--text)" }}
                                  >
                                    Choose Billing Currency
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {(["USD", "KES"] as PaymentCurrency[]).map((cur) => (
                                      <button
                                        key={cur}
                                        type="button"
                                        onClick={() => setCardCurrency(cur)}
                                        className="cursor-pointer rounded-lg px-4 py-2 text-[12.5px] font-bold transition-colors"
                                        style={{
                                          backgroundColor:
                                            cardCurrency === cur
                                              ? "rgba(60, 215, 157, 0.16)"
                                              : "var(--card)",
                                          border: `1px solid ${
                                            cardCurrency === cur
                                              ? "var(--label)"
                                              : "var(--line)"
                                          }`,
                                          color:
                                            cardCurrency === cur
                                              ? "var(--label)"
                                              : "var(--text)",
                                        }}
                                      >
                                        {cur} ·{" "}
                                        {formatAmount(
                                          cur === "KES"
                                            ? item.priceKesMinor
                                            : item.priceUsdCents,
                                          cur,
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <p
                                  className="m-0 text-[11.5px] leading-[1.55]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  Your card number and CVV are encrypted
                                  end-to-end and are never stored on our servers.
                                </p>
                              </div>
                            ) : null}

                            {method.id === "paypal" ? (
                              <div className="space-y-2">
                                <p
                                  className="m-0 text-[12.5px] leading-[1.6]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  Continue to PayPal to sign in securely and
                                  approve{" "}
                                  <strong style={{ color: "var(--text)" }}>
                                    {formatAmount(item.priceUsdCents, "USD")}
                                  </strong>{" "}
                                  using your PayPal balance, bank account, or
                                  linked card.
                                </p>
                                <p
                                  className="m-0 text-[11.5px]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  PayPal settles in USD (local currencies convert
                                  automatically). Balance &amp; card payments
                                  unlock instantly; bank eChecks unlock after
                                  clearance (3–5 business days).
                                </p>
                              </div>
                            ) : null}

                            {method.id === "pesalink" ? (
                              <div className="space-y-3">
                                <div className="grid gap-3 sm:grid-cols-2">
                                  <div>
                                    <label
                                      htmlFor="pesalink-bank"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Your Bank
                                    </label>
                                    <select
                                      id="pesalink-bank"
                                      value={senderBank}
                                      onChange={(e) => setSenderBank(e.target.value)}
                                      className="field-input field-input-compact"
                                    >
                                      {PESALINK_BANKS.map((bank) => (
                                        <option key={bank} value={bank}>
                                          {bank}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="pesalink-holder-name"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Account Holder Name
                                    </label>
                                    <input
                                      id="pesalink-holder-name"
                                      type="text"
                                      required
                                      value={billingName}
                                      onChange={(e) => setBillingName(e.target.value)}
                                      placeholder="Name on your bank account"
                                      className="field-input field-input-compact"
                                    />
                                  </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                  <div>
                                    <label
                                      htmlFor="pesalink-account-number"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      Bank Account Number
                                    </label>
                                    <input
                                      id="pesalink-account-number"
                                      type="text"
                                      inputMode="numeric"
                                      required
                                      value={senderAccountNumber}
                                      onChange={(e) =>
                                        setSenderAccountNumber(
                                          stripDigits(e.target.value).slice(0, 18),
                                        )
                                      }
                                      onBlur={() =>
                                        setPesaTouched((p) => ({ ...p, acct: true }))
                                      }
                                      placeholder={selectedBankProfile.hint}
                                      className="field-input field-input-compact font-mono"
                                    />
                                    {pesaTouched.acct &&
                                    pesaAcctValidation &&
                                    !pesaAcctValidation.ok ? (
                                      <p
                                        className="mt-1 mb-0 text-[11.5px] font-medium"
                                        style={{ color: "#FB7185" }}
                                      >
                                        {pesaAcctValidation.message}
                                      </p>
                                    ) : (
                                      <p
                                        className="mt-1 mb-0 text-[11px]"
                                        style={{ color: "var(--muted)" }}
                                      >
                                        {selectedBankProfile.hint} · Masked after verification
                                      </p>
                                    )}
                                  </div>
                                  <div>
                                    <label
                                      htmlFor="pesalink-phone"
                                      className="mb-1 block text-[12px] font-semibold"
                                      style={{ color: "var(--text)" }}
                                    >
                                      PesaLink-Linked Phone
                                    </label>
                                    <input
                                      id="pesalink-phone"
                                      type="tel"
                                      inputMode="tel"
                                      required
                                      value={senderPhone}
                                      onChange={(e) => setSenderPhone(e.target.value)}
                                      onBlur={() =>
                                        setPesaTouched((p) => ({ ...p, phone: true }))
                                      }
                                      placeholder="0712 345 678"
                                      className="field-input field-input-compact"
                                    />
                                    {pesaTouched.phone &&
                                    pesaPhoneValidation &&
                                    !pesaPhoneValidation.ok ? (
                                      <p
                                        className="mt-1 mb-0 text-[11.5px] font-medium"
                                        style={{ color: "#FB7185" }}
                                      >
                                        {pesaPhoneValidation.message}
                                      </p>
                                    ) : null}
                                  </div>
                                </div>

                                <p
                                  className="m-0 text-[11.5px] leading-[1.55]"
                                  style={{ color: "var(--muted)" }}
                                >
                                  Pay{" "}
                                  <strong style={{ color: "var(--text)" }}>
                                    {formatAmount(item.priceKesMinor, "KES")}
                                  </strong>{" "}
                                  via PesaLink (limit: KES 10 – KES 999,999).
                                  You’ll receive the receiving account details
                                  and a unique narration reference next.
                                </p>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mandatory Explicit User Consent (3 un-ticked checkboxes) */}
              <div
                className="space-y-3 rounded-xl p-4"
                style={{
                  backgroundColor: "var(--input)",
                  border: "1px solid var(--line-strong)",
                }}
              >
                <p
                  className="m-0 text-[11px] font-bold tracking-[0.14em] uppercase"
                  style={{ color: "var(--label)" }}
                >
                  Confirm Before Paying (Required)
                </p>

                <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.5]">
                  <input
                    type="checkbox"
                    checked={consentAuth}
                    onChange={(e) => setConsentAuth(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--p2)]"
                  />
                  <span style={{ color: "var(--text)" }}>
                    I authorize a payment of{" "}
                    <strong>
                      {formatAmount(activeAmountMinor, activeCurrency)}
                    </strong>{" "}
                    via <strong>{friendlyMethodName}</strong> for{" "}
                    <strong>{item.title}</strong>.
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.5]">
                  <input
                    type="checkbox"
                    checked={consentTerms}
                    onChange={(e) => setConsentTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--p2)]"
                  />
                  <span style={{ color: "var(--muted)" }}>
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                      style={{ color: "var(--label)" }}
                    >
                      Terms
                    </Link>
                    ,{" "}
                    <Link
                      href="/disclaimer"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                      style={{ color: "var(--label)" }}
                    >
                      Risk Disclaimer
                    </Link>
                    , and Refund Policy:{" "}
                    {checkoutConfig.refundPolicySummary}
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.5]">
                  <input
                    type="checkbox"
                    checked={consentPrivacy}
                    onChange={(e) => setConsentPrivacy(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--p2)]"
                  />
                  <span style={{ color: "var(--muted)" }}>
                    I agree to secure processing of my order details under the{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                      style={{ color: "var(--label)" }}
                    >
                      Privacy Policy
                    </Link>
                    . {brandName} never stores card numbers or mobile PINs.
                  </span>
                </label>
              </div>

              {inlineError ? (
                <p
                  role="alert"
                  className="m-0 flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-[13px] font-medium"
                  style={{
                    backgroundColor: "rgba(251, 113, 133, 0.12)",
                    border: "1px solid rgba(251, 113, 133, 0.35)",
                    color: "#FB7185",
                  }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{inlineError}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting || !allConsented}
                className="btn-primary h-12 w-full text-[14.5px] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Starting Secure Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>
                      Pay {formatAmount(activeAmountMinor, activeCurrency)} with{" "}
                      {friendlyMethodName}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Maintenance in Progress Modal */}
      {maintenanceModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="maintenance-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(4, 15, 26, 0.82)",
            backdropFilter: "blur(6px)",
          }}
        >
          <div
            className="glass-card relative w-full max-w-[460px] space-y-5 p-6 sm:p-7"
            style={{ borderColor: "rgba(252, 211, 77, 0.35)" }}
          >
            <button
              type="button"
              onClick={() => setMaintenanceModal(null)}
              aria-label="Close maintenance dialog"
              className="absolute top-4 right-4 cursor-pointer rounded-lg border-0 bg-transparent p-1.5"
              style={{ color: "var(--muted)" }}
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: "rgba(252, 211, 77, 0.14)",
                  border: "1px solid rgba(252, 211, 77, 0.35)",
                  color: "var(--status)",
                }}
              >
                <Wrench className="h-6 w-6" aria-hidden="true" />
              </span>

              <p
                className="mt-4 mb-0 text-[11px] font-bold tracking-[0.16em] uppercase"
                style={{ color: "var(--status)" }}
              >
                Maintenance in Progress
              </p>
              <h2
                id="maintenance-modal-title"
                className="font-editorial mt-1.5 mb-2 text-[22px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                {maintenanceModal.methodLabel} Temporarily Unavailable
              </h2>
              <p
                className="m-0 text-[13.5px] leading-[1.6]"
                style={{ color: "var(--muted)" }}
              >
                {maintenanceModal.message}
              </p>
            </div>

            {alternativeMethods.length > 0 ? (
              <div className="space-y-2">
                <p
                  className="m-0 text-[11.5px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: "var(--muted)" }}
                >
                  Try Another Payment Method
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {alternativeMethods.map((alt) => {
                    const AltIcon = getMethodIcon(alt.id);
                    return (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => handleSwitchFromMaintenance(alt.id)}
                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl px-3 py-3 text-center text-[12px] font-bold transition-colors"
                        style={{
                          backgroundColor: "var(--input)",
                          border: "1px solid var(--line)",
                          color: "var(--text)",
                        }}
                      >
                        <AltIcon
                          className="h-4 w-4"
                          style={{ color: "var(--label)" }}
                        />
                        <span>{alt.id === "card" ? "Card" : alt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setMaintenanceModal(null)}
                className="btn-primary h-10 flex-1 text-[13.5px]"
              >
                Okay, Got It
              </button>
              <Link
                href="/help"
                className="btn-secondary h-10 px-4 text-[13px] no-underline"
              >
                <HeadphonesIcon className="h-4 w-4" />
                <span>Contact Support</span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
