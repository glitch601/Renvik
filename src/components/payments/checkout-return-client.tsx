"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";

interface CheckoutReturnClientProps {
  reference: string;
  provider: string;
  paypalOrderId: string;
}

interface TransactionSummary {
  reference: string;
  itemTitle: string;
  provider: string;
  currency: string;
  amountMinor: number;
  status: string;
  providerReceipt: string | null;
  failureReason: string | null;
  returnPath: string;
}

function formatAmount(amountMinor: number, currency: string): string {
  if (currency.toUpperCase() === "KES") {
    return `KES ${Math.round(amountMinor / 100).toLocaleString("en-KE")}`;
  }
  return `$${(amountMinor / 100).toFixed(2)} USD`;
}

export function CheckoutReturnClient({
  reference,
  provider,
  paypalOrderId,
}: CheckoutReturnClientProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tx, setTx] = useState<TransactionSummary | null>(null);

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        // For PayPal return with ?token=<orderId>, trigger server-side capture first
        if (provider === "PAYPAL" && paypalOrderId) {
          const capRes = await fetch("/api/payments/paypal/capture", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference, orderId: paypalOrderId }),
          });
          const capData = (await capRes.json().catch(() => null)) as {
            code?: string;
            pendingClearance?: boolean;
            message?: string;
          } | null;
          if (active && capData?.message) {
            if (!capRes.ok || capData.pendingClearance) {
              setError(capData.message);
            }
          }
        }

        const res = await fetch(
          `/api/payments/transactions/${encodeURIComponent(reference)}?verify=1`,
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          message?: string;
          transaction?: TransactionSummary;
        } | null;

        if (!active) return;
        if (!res.ok || !data?.ok || !data.transaction) {
          setError(data?.message || "Could not verify payment status.");
        } else {
          setTx(data.transaction);
        }
      } catch {
        if (active) setError("Network error while verifying your payment.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void verify();
    return () => {
      active = false;
    };
  }, [reference, provider, paypalOrderId]);

  if (loading) {
    return (
      <div className="glass-card mx-auto max-w-[540px] p-10 text-center">
        <Loader2
          className="mx-auto h-10 w-10 animate-spin"
          style={{ color: "var(--label)" }}
        />
        <h1
          className="font-editorial mt-4 mb-1 text-[22px] font-semibold"
          style={{ color: "var(--text)" }}
        >
          Verifying Your Payment...
        </h1>
        <p className="m-0 text-[13.5px]" style={{ color: "var(--muted)" }}>
          Confirming transaction{" "}
          <span className="font-mono" style={{ color: "var(--text)" }}>
            {reference}
          </span>{" "}
          with the payment provider. Please do not close this tab.
        </p>
      </div>
    );
  }

  const isCompleted = tx?.status === "COMPLETED";
  const isPending =
    tx?.status === "PENDING" ||
    tx?.status === "PROCESSING" ||
    tx?.status === "AWAITING_VERIFICATION";

  return (
    <div className="glass-card mx-auto max-w-[560px] space-y-5 p-8 text-center">
      {isCompleted ? (
        <CheckCircle2
          className="mx-auto h-12 w-12"
          style={{ color: "#10B981" }}
        />
      ) : isPending ? (
        <Clock className="mx-auto h-12 w-12" style={{ color: "var(--status)" }} />
      ) : (
        <AlertCircle className="mx-auto h-12 w-12" style={{ color: "#FB7185" }} />
      )}

      <div>
        <h1
          className="font-editorial m-0 text-[24px] font-semibold"
          style={{ color: "var(--text)" }}
        >
          {isCompleted
            ? "Payment Verified & Unlocked!"
            : isPending
              ? "Payment Confirmation Pending"
              : "Payment Not Completed"}
        </h1>
        <p className="mt-2 mb-0 text-[13.5px]" style={{ color: "var(--muted)" }}>
          {isCompleted
            ? "Your receipt has been saved to your dashboard and your access is now active."
            : error ||
              tx?.failureReason ||
              "We are still waiting for final confirmation from the payment provider."}
        </p>
      </div>

      {tx ? (
        <div
          className="divide-y rounded-xl text-left text-[13px]"
          style={{
            backgroundColor: "var(--input)",
            border: "1px solid var(--line)",
          }}
        >
          <div className="flex justify-between px-4 py-2.5">
            <span style={{ color: "var(--muted)" }}>Item</span>
            <span className="font-semibold" style={{ color: "var(--text)" }}>
              {tx.itemTitle}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span style={{ color: "var(--muted)" }}>Amount</span>
            <span className="font-bold" style={{ color: "var(--label)" }}>
              {formatAmount(tx.amountMinor, tx.currency)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span style={{ color: "var(--muted)" }}>Reference</span>
            <span className="font-mono" style={{ color: "var(--text)" }}>
              {tx.reference}
            </span>
          </div>
          {tx.providerReceipt ? (
            <div className="flex justify-between px-4 py-2.5">
              <span style={{ color: "var(--muted)" }}>Receipt</span>
              <span className="font-mono" style={{ color: "var(--text)" }}>
                {tx.providerReceipt}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between px-4 py-2.5">
            <span style={{ color: "var(--muted)" }}>Status</span>
            <span className="font-bold" style={{ color: "var(--text)" }}>
              {tx.status}
            </span>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap justify-center gap-3 pt-1">
        {tx && isCompleted ? (
          <Link
            href={tx.returnPath}
            className="btn-primary h-10 px-6 text-[13.5px] no-underline"
          >
            Open Unlocked Content
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary h-10 px-6 text-[13.5px]"
          >
            Re-check Status
          </button>
        )}
        <Link
          href="/dashboard?section=billing"
          className="btn-secondary h-10 px-5 text-[13.5px] no-underline"
        >
          Billing &amp; Receipts
        </Link>
      </div>
    </div>
  );
}
