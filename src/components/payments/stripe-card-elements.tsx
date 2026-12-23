"use client";

import { useEffect, useRef, useState } from "react";

export interface StripeElementsHandle {
  confirmCardPayment: (params: {
    clientSecret: string;
    billingName: string;
    billingEmail: string;
    billingCountry: string;
    billingPostalCode?: string;
  }) => Promise<{ ok: boolean; error?: string; paymentIntentId?: string }>;
}

interface StripeCardElementInstance {
  mount: (el: HTMLElement) => void;
  unmount: () => void;
  destroy: () => void;
  on: (
    event: "change",
    cb: (ev: { complete: boolean; error?: { message: string } }) => void,
  ) => void;
}

interface StripeInstance {
  elements: () => {
    create: (
      type: "cardNumber" | "cardExpiry" | "cardCvc",
      options: Record<string, unknown>,
    ) => StripeCardElementInstance;
  };
  confirmCardPayment: (
    clientSecret: string,
    data: {
      payment_method: {
        card: StripeCardElementInstance;
        billing_details: {
          name: string;
          email: string;
          address: { country: string; postal_code?: string };
        };
      };
    },
  ) => Promise<{
    error?: { message?: string };
    paymentIntent?: { id: string; status: string };
  }>;
}

declare global {
  interface Window {
    Stripe?: (publishableKey: string) => StripeInstance;
  }
}

function loadStripeJs(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Stripe) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://js.stripe.com/v3/"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Stripe)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Stripe));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

interface StripeCardElementsProps {
  publishableKey: string;
  onReady: (handle: StripeElementsHandle | null) => void;
  onStatusChange: (status: {
    allComplete: boolean;
    error: string | null;
  }) => void;
}

export function StripeCardElements({
  publishableKey,
  onReady,
  onStatusChange,
}: StripeCardElementsProps) {
  const numRef = useRef<HTMLDivElement | null>(null);
  const expRef = useRef<HTMLDivElement | null>(null);
  const cvcRef = useRef<HTMLDivElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let cardNumber: StripeCardElementInstance | null = null;
    let cardExpiry: StripeCardElementInstance | null = null;
    let cardCvc: StripeCardElementInstance | null = null;

    const completeState = { num: false, exp: false, cvc: false };
    const errorState: Record<"num" | "exp" | "cvc", string | null> = {
      num: null,
      exp: null,
      cvc: null,
    };

    const emit = () => {
      const firstErr = errorState.num || errorState.exp || errorState.cvc;
      onStatusChange({
        allComplete: completeState.num && completeState.exp && completeState.cvc,
        error: firstErr,
      });
    };

    void loadStripeJs().then((ok) => {
      if (!mounted) return;
      if (!ok || !window.Stripe || !numRef.current || !expRef.current || !cvcRef.current) {
        setLoadError("Could not initialize the secure card fields. Please refresh or try another method.");
        onReady(null);
        return;
      }

      const stripe = window.Stripe(publishableKey);
      const elements = stripe.elements();
      const style = {
        base: {
          color: "#E8F1EE",
          fontSize: "14px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          "::placeholder": { color: "#6F8B91" },
        },
        invalid: { color: "#FB7185" },
      };

      cardNumber = elements.create("cardNumber", { style, showIcon: true });
      cardExpiry = elements.create("cardExpiry", { style });
      cardCvc = elements.create("cardCvc", { style });

      cardNumber.mount(numRef.current);
      cardExpiry.mount(expRef.current);
      cardCvc.mount(cvcRef.current);

      cardNumber.on("change", (ev) => {
        completeState.num = ev.complete;
        errorState.num = ev.error?.message ?? null;
        emit();
      });
      cardExpiry.on("change", (ev) => {
        completeState.exp = ev.complete;
        errorState.exp = ev.error?.message ?? null;
        emit();
      });
      cardCvc.on("change", (ev) => {
        completeState.cvc = ev.complete;
        errorState.cvc = ev.error?.message ?? null;
        emit();
      });

      const numEl = cardNumber;
      onReady({
        async confirmCardPayment({
          clientSecret,
          billingName,
          billingEmail,
          billingCountry,
          billingPostalCode,
        }) {
          const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
              card: numEl,
              billing_details: {
                name: billingName,
                email: billingEmail,
                address: {
                  country: billingCountry,
                  ...(billingPostalCode ? { postal_code: billingPostalCode } : {}),
                },
              },
            },
          });

          if (result.error) {
            return {
              ok: false,
              error: result.error.message || "Your card was declined. Please check details or try another card.",
            };
          }
          if (result.paymentIntent?.status === "succeeded") {
            return { ok: true, paymentIntentId: result.paymentIntent.id };
          }
          return {
            ok: false,
            error: "Card authorization did not complete. Please verify with your bank and try again.",
          };
        },
      });
    });

    return () => {
      mounted = false;
      onReady(null);
      try {
        cardNumber?.destroy();
        cardExpiry?.destroy();
        cardCvc?.destroy();
      } catch {
        // Ignore teardown errors
      }
    };
  }, [publishableKey, onReady, onStatusChange]);

  if (loadError) {
    return (
      <p className="m-0 text-[12.5px] font-medium" style={{ color: "#FB7185" }}>
        {loadError}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[12px] font-semibold" style={{ color: "var(--text)" }}>
          Card Number
        </label>
        <div
          ref={numRef}
          className="field-input field-input-compact flex items-center"
          style={{ minHeight: 40 }}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[12px] font-semibold" style={{ color: "var(--text)" }}>
            Expiry Date (MM / YY)
          </label>
          <div
            ref={expRef}
            className="field-input field-input-compact flex items-center"
            style={{ minHeight: 40 }}
          />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-semibold" style={{ color: "var(--text)" }}>
            CVV / CVC
          </label>
          <div
            ref={cvcRef}
            className="field-input field-input-compact flex items-center"
            style={{ minHeight: 40 }}
          />
        </div>
      </div>
    </div>
  );
}
