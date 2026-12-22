"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface StudentTransaction {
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
  status: string;
  providerReceipt: string | null;
  failureReason: string | null;
  consentVersion: string;
  consentAcceptedAt: string;
  verifiedAt: string | null;
  adminReviewNote: string | null;
  createdAt: string;
}

interface StudentEntitlement {
  id: string;
  itemType: string;
  itemId: string;
  status: string;
  grantedBy: string;
  grantedAt: string;
  expiresAt: string | null;
}

function formatAmount(amountMinor: number, currency: string): string {
  if (currency.toUpperCase() === "KES") {
    return `KES ${Math.round(amountMinor / 100).toLocaleString("en-KE")}`;
  }
  return `$${(amountMinor / 100).toFixed(2)} USD`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export function BillingReceiptsPanel() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactions, setTransactions] = useState<StudentTransaction[]>([]);
  const [entitlements, setEntitlements] = useState<StudentEntitlement[]>([]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/transactions", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        transactions?: StudentTransaction[];
        entitlements?: StudentEntitlement[];
      } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.message || "Could not load billing history.");
        return;
      }
      setTransactions(data.transactions ?? []);
      setEntitlements(data.entitlements ?? []);
    } catch {
      setError("Network error while loading your receipts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/payments/transactions", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          message?: string;
          transactions?: StudentTransaction[];
          entitlements?: StudentEntitlement[];
        } | null;
        if (!active) return;
        if (!res.ok || !data?.ok) {
          setError(data?.message || "Could not load billing history.");
          return;
        }
        setTransactions(data.transactions ?? []);
        setEntitlements(data.entitlements ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading your receipts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-labelledby="billing-receipts-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p
            className="m-0 text-[11px] font-bold tracking-[0.16em] uppercase"
            style={{ color: "var(--label)" }}
          >
            Payments &amp; Access
          </p>
          <h2
            id="billing-receipts-heading"
            className="font-editorial mt-1 mb-0 text-[24px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            Billing, Receipts &amp; Unlocked Access
          </h2>
          <p className="mt-1 mb-0 text-[13.5px]" style={{ color: "var(--muted)" }}>
            Track your course purchases, mentorship subscriptions, explicit
            consent timestamps, and verified payment receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="btn-secondary h-9 px-3.5 text-[12.5px]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error ? (
        <div
          className="glass-card flex items-center gap-2 p-4 text-[13px]"
          style={{ color: "#FB7185" }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="glass-card flex items-center justify-center gap-2 p-10 text-[13.5px]">
          <Loader2
            className="h-5 w-5 animate-spin"
            style={{ color: "var(--label)" }}
          />
          <span style={{ color: "var(--muted)" }}>Loading billing records...</span>
        </div>
      ) : (
        <>
          {/* Active Entitlements */}
          <div className="glass-card p-5">
            <h3
              className="font-editorial m-0 mb-3 text-[17px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              Active Paid Access ({entitlements.length})
            </h3>
            {entitlements.length === 0 ? (
              <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
                No paid modules or mentorship plans unlocked yet. Your 5 core
                crash-course modules remain free.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {entitlements.map((ent) => (
                  <div
                    key={ent.id}
                    className="flex items-center justify-between gap-3 rounded-xl p-3.5"
                    style={{
                      backgroundColor: "var(--input)",
                      border: "1px solid rgba(16, 185, 129, 0.35)",
                    }}
                  >
                    <div>
                      <p
                        className="m-0 inline-flex items-center gap-1.5 text-[12px] font-bold"
                        style={{ color: "#10B981" }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {ent.itemType.replaceAll("_", " ")}
                      </p>
                      <p
                        className="mt-0.5 mb-0 text-[13px] font-semibold"
                        style={{ color: "var(--text)" }}
                      >
                        {ent.itemId}
                      </p>
                      <p
                        className="mt-0.5 mb-0 text-[11.5px]"
                        style={{ color: "var(--muted)" }}
                      >
                        Granted {formatDate(ent.grantedAt)}
                        {ent.expiresAt
                          ? ` · Expires ${formatDate(ent.expiresAt)}`
                          : " · Lifetime access"}
                      </p>
                    </div>
                    {ent.itemType === "CRASH_COURSE_MODULE" ? (
                      <Link
                        href={`/classes/crash-course/${ent.itemId}`}
                        className="btn-secondary h-8 px-3 text-[12px] no-underline"
                      >
                        Open
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transaction History */}
          <div className="glass-card p-5">
            <h3
              className="font-editorial m-0 mb-3 text-[17px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              Transaction History ({transactions.length})
            </h3>
            {transactions.length === 0 ? (
              <div className="py-6 text-center">
                <CreditCard
                  className="mx-auto h-7 w-7 opacity-60"
                  style={{ color: "var(--muted)" }}
                />
                <p className="mt-2 mb-0 text-[13px]" style={{ color: "var(--muted)" }}>
                  You have not initiated any payments yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr
                      className="border-b text-[11.5px] uppercase tracking-[0.06em]"
                      style={{
                        borderColor: "var(--line)",
                        color: "var(--muted)",
                      }}
                    >
                      <th className="py-2.5 pr-4 font-semibold">Reference / Item</th>
                      <th className="py-2.5 pr-4 font-semibold">Method</th>
                      <th className="py-2.5 pr-4 font-semibold">Amount</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 pr-4 font-semibold">Receipt</th>
                      <th className="py-2.5 font-semibold">Consent &amp; Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => {
                      const isOk = tx.status === "COMPLETED";
                      const isPending =
                        tx.status === "PENDING" ||
                        tx.status === "PROCESSING" ||
                        tx.status === "AWAITING_VERIFICATION";
                      return (
                        <tr
                          key={tx.id}
                          style={{ borderBottom: "1px solid var(--line)" }}
                        >
                          <td className="py-3 pr-4">
                            <div
                              className="font-mono text-[12px] font-semibold"
                              style={{ color: "var(--label)" }}
                            >
                              {tx.reference}
                            </div>
                            <div
                              className="text-[12.5px] font-medium"
                              style={{ color: "var(--text)" }}
                            >
                              {tx.itemTitle}
                            </div>
                          </td>
                          <td
                            className="py-3 pr-4 text-[12px]"
                            style={{ color: "var(--muted)" }}
                          >
                            {tx.provider} · {tx.paymentChannel}
                          </td>
                          <td
                            className="py-3 pr-4 font-bold tabular-nums"
                            style={{ color: "var(--text)" }}
                          >
                            {formatAmount(tx.amountMinor, tx.currency)}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              style={{
                                backgroundColor: isOk
                                  ? "rgba(16, 185, 129, 0.14)"
                                  : isPending
                                    ? "rgba(252, 211, 77, 0.14)"
                                    : "rgba(251, 113, 133, 0.14)",
                                color: isOk
                                  ? "#10B981"
                                  : isPending
                                    ? "var(--status)"
                                    : "#FB7185",
                              }}
                            >
                              {isOk ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : isPending ? (
                                <Clock className="h-3 w-3" />
                              ) : (
                                <AlertCircle className="h-3 w-3" />
                              )}
                              {tx.status.replaceAll("_", " ")}
                            </span>
                            {tx.adminReviewNote ? (
                              <div
                                className="mt-1 text-[11px]"
                                style={{ color: "var(--muted)" }}
                              >
                                {tx.adminReviewNote}
                              </div>
                            ) : null}
                          </td>
                          <td
                            className="py-3 pr-4 font-mono text-[12px]"
                            style={{ color: "var(--muted)" }}
                          >
                            {tx.providerReceipt || "—"}
                          </td>
                          <td
                            className="py-3 text-[11.5px]"
                            style={{ color: "var(--muted)" }}
                          >
                            <div>Consent v{tx.consentVersion}</div>
                            <div>{formatDate(tx.createdAt)}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
