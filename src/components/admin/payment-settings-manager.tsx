"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  CreditCard,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  GATEWAY_METADATA,
  type AdminCustomerMethodStatus,
  type AdminGatewayConfigView,
  type PaymentCurrency,
  type PaymentMode,
  type PaymentProvider,
  type PaymentSecurityCheck,
  type PaymentTransactionView,
  type PublicPaymentSettings,
} from "@/lib/payments/types";

type SubTab = "gateways" | "policy" | "transactions" | "security";

interface AuditLogRow {
  id: string;
  transactionId: string | null;
  actorType: string;
  actorId: string | null;
  action: string;
  summary: string;
  createdAt: string;
}

interface PaymentSettingsManagerProps {
  onNotify: (type: "success" | "error", text: string) => void;
}

function formatUsdCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)} USD`;
}

function formatTxAmount(amountMinor: number, currency: string): string {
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

function generateStrongToken(byteLen = 24): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function PaymentSettingsManager({ onNotify }: PaymentSettingsManagerProps) {
  const [subTab, setSubTab] = useState<SubTab>("gateways");
  const [loading, setLoading] = useState(true);
  const [savingProvider, setSavingProvider] = useState<PaymentProvider | null>(null);
  const [testingProvider, setTestingProvider] = useState<PaymentProvider | null>(null);
  const [savingPolicy, setSavingPolicy] = useState(false);

  const [settings, setSettings] = useState<PublicPaymentSettings>({
    paymentsEnabled: true,
    defaultCurrency: "USD",
    usdToKesRate: 130,
    consentVersion: "2026-01",
    refundPolicySummary: "",
    mentorshipPaymentsEnabled: false,
    receiptEmailEnabled: true,
  });
  const [gateways, setGateways] = useState<AdminGatewayConfigView[]>([]);
  const [customerMethods, setCustomerMethods] = useState<AdminCustomerMethodStatus[]>([]);
  const [securityChecks, setSecurityChecks] = useState<PaymentSecurityCheck[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [summary, setSummary] = useState({
    totalRevenueUsdCents: 0,
    completedTransactions: 0,
    awaitingVerification: 0,
  });

  // Per-gateway draft state (secrets are write-only and cleared after save)
  const [draftSecrets, setDraftSecrets] = useState<
    Record<string, Record<string, string>>
  >({});
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>("STRIPE");

  // Transactions ledger
  const [txs, setTxs] = useState<PaymentTransactionView[]>([]);
  const [txFilterStatus, setTxFilterStatus] = useState("ALL");
  const [txQuery, setTxQuery] = useState("");
  const [loadingTxs, setLoadingTxs] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewNoteMap, setReviewNoteMap] = useState<Record<string, string>>({});

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments/config", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Failed loading payment configuration.");
        return;
      }
      setSettings(data.settings);
      setGateways(data.gateways ?? []);
      setCustomerMethods(data.customerMethods ?? []);
      setSecurityChecks(data.securityChecks ?? []);
      setAuditLogs(data.auditLogs ?? []);
      setSummary(
        data.summary ?? {
          totalRevenueUsdCents: 0,
          completedTransactions: 0,
          awaitingVerification: 0,
        },
      );
    } catch {
      onNotify("error", "Network error loading payment configuration.");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  const loadTransactions = useCallback(async () => {
    setLoadingTxs(true);
    try {
      const qs = new URLSearchParams();
      if (txFilterStatus !== "ALL") qs.set("status", txFilterStatus);
      if (txQuery.trim()) qs.set("q", txQuery.trim());
      const res = await fetch(`/api/admin/payments/transactions?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Failed loading transactions.");
        return;
      }
      setTxs(data.transactions ?? []);
    } catch {
      onNotify("error", "Network error loading transactions.");
    } finally {
      setLoadingTxs(false);
    }
  }, [onNotify, txFilterStatus, txQuery]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/payments/config", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok || !data?.ok) {
          onNotify("error", data?.message || "Failed loading payment configuration.");
          return;
        }
        setSettings(data.settings);
        setGateways(data.gateways ?? []);
        setCustomerMethods(data.customerMethods ?? []);
        setSecurityChecks(data.securityChecks ?? []);
        setAuditLogs(data.auditLogs ?? []);
        setSummary(
          data.summary ?? {
            totalRevenueUsdCents: 0,
            completedTransactions: 0,
            awaitingVerification: 0,
          },
        );
      })
      .catch(() => {
        if (active) onNotify("error", "Network error loading payment configuration.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const activeGateway = useMemo(
    () => gateways.find((g) => g.provider === selectedProvider) ?? null,
    [gateways, selectedProvider],
  );

  const securityStats = useMemo(
    () => ({
      pass: securityChecks.filter((c) => c.status === "pass").length,
      warn: securityChecks.filter((c) => c.status === "warn").length,
      fail: securityChecks.filter((c) => c.status === "fail").length,
    }),
    [securityChecks],
  );

  function updateGatewayLocal(
    provider: PaymentProvider,
    updater: (prev: AdminGatewayConfigView) => AdminGatewayConfigView,
  ) {
    setGateways((prev) =>
      prev.map((g) => (g.provider === provider ? updater(g) : g)),
    );
  }

  function updateSecretDraft(provider: PaymentProvider, key: string, value: string) {
    setDraftSecrets((prev) => ({
      ...prev,
      [provider]: { ...(prev[provider] ?? {}), [key]: value },
    }));
  }

  async function handleSaveGateway(cfg: AdminGatewayConfigView) {
    setSavingProvider(cfg.provider);
    try {
      const secretsToSend = draftSecrets[cfg.provider] ?? {};
      const res = await fetch(`/api/admin/payments/gateways/${cfg.provider}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: cfg.displayName,
          enabled: cfg.enabled,
          mode: cfg.mode,
          supportedCurrencies: cfg.supportedCurrencies,
          publicConfig: cfg.publicConfig,
          secrets: secretsToSend,
          clearSecrets: [],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || `Could not save ${cfg.provider}.`);
        return;
      }

      // Immediately clear write-only secret inputs from browser memory
      setDraftSecrets((prev) => ({ ...prev, [cfg.provider]: {} }));
      await loadConfig();
      onNotify(
        "success",
        `${GATEWAY_METADATA[cfg.provider].shortLabel} saved & secrets encrypted with AES-256-GCM.`,
      );
    } catch {
      onNotify("error", "Network error saving gateway configuration.");
    } finally {
      setSavingProvider(null);
    }
  }

  async function handleClearSecret(provider: PaymentProvider, secretKey: string) {
    const cfg = gateways.find((g) => g.provider === provider);
    if (!cfg) return;
    if (
      !window.confirm(
        `Remove the saved "${secretKey}" secret for ${GATEWAY_METADATA[provider].shortLabel}?`,
      )
    ) {
      return;
    }
    setSavingProvider(provider);
    try {
      const res = await fetch(`/api/admin/payments/gateways/${provider}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: cfg.displayName,
          enabled: cfg.enabled,
          mode: cfg.mode,
          supportedCurrencies: cfg.supportedCurrencies,
          publicConfig: cfg.publicConfig,
          secrets: {},
          clearSecrets: [secretKey],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Could not clear secret.");
        return;
      }
      await loadConfig();
      onNotify("success", `Cleared ${secretKey} from ${provider}.`);
    } finally {
      setSavingProvider(null);
    }
  }

  async function handleTestGateway(provider: PaymentProvider) {
    setTestingProvider(provider);
    try {
      const res = await fetch(`/api/admin/payments/gateways/${provider}/test`, {
        method: "POST",
      });
      const data = await res.json();
      onNotify(data.ok ? "success" : "error", data.message || "Test finished.");
      await loadConfig();
    } catch {
      onNotify("error", "Network error testing gateway.");
    } finally {
      setTestingProvider(null);
    }
  }

  async function handleQuickToggleMaster() {
    setSavingPolicy(true);
    try {
      const nextEnabled = !settings.paymentsEnabled;
      const res = await fetch("/api/admin/payments/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          paymentsEnabled: nextEnabled,
          usdToKesRate: Number(settings.usdToKesRate) || 130,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Could not toggle checkout mode.");
        return;
      }
      await loadConfig();
      onNotify(
        "success",
        nextEnabled
          ? "Checkout is now ACTIVE for ready payment methods."
          : "Checkout is now in MAINTENANCE MODE (all methods show Maintenance modal to clients).",
      );
    } catch {
      onNotify("error", "Network error updating checkout status.");
    } finally {
      setSavingPolicy(false);
    }
  }

  async function handleSavePolicy(e: React.FormEvent) {
    e.preventDefault();
    setSavingPolicy(true);
    try {
      const res = await fetch("/api/admin/payments/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          usdToKesRate: Number(settings.usdToKesRate) || 130,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Could not save billing policy.");
        return;
      }
      await loadConfig();
      onNotify("success", "Billing & Mentorship policy saved.");
    } catch {
      onNotify("error", "Network error saving billing policy.");
    } finally {
      setSavingPolicy(false);
    }
  }

  async function handleReviewTransaction(
    tx: PaymentTransactionView,
    decision: "APPROVE" | "REJECT",
  ) {
    const confirmText =
      decision === "APPROVE"
        ? `Confirm payment ${tx.reference} (${formatTxAmount(tx.amountMinor, tx.currency)}) receipt "${tx.providerReceipt || "manual"}" and UNLOCK access for ${tx.user?.email || "user"}?`
        : `Reject payment ${tx.reference}? Access will NOT be unlocked.`;
    if (!window.confirm(confirmText)) return;

    setReviewingId(tx.id);
    try {
      const res = await fetch(`/api/admin/payments/transactions/${tx.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          adminReviewNote: reviewNoteMap[tx.id]?.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotify("error", data.message || "Review action failed.");
        return;
      }
      onNotify("success", data.message || "Transaction updated.");
      await Promise.all([loadTransactions(), loadConfig()]);
    } catch {
      onNotify("error", "Network error reviewing transaction.");
    } finally {
      setReviewingId(null);
    }
  }

  function copyText(text: string, label: string) {
    void navigator.clipboard.writeText(text).then(
      () => onNotify("success", `Copied ${label}.`),
      () => onNotify("error", "Could not copy to clipboard."),
    );
  }

  if (loading && gateways.length === 0) {
    return (
      <div className="glass-card flex items-center justify-center gap-2 p-10 text-[13.5px]">
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: "var(--label)" }} />
        <span style={{ color: "var(--muted)" }}>Loading Payment Vault...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card p-4">
          <p className="m-0 text-[11.5px] font-bold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
            Verified Revenue (USD eq.)
          </p>
          <p className="mt-1.5 mb-0 text-[24px] font-extrabold tabular-nums" style={{ color: "var(--label)" }}>
            {formatUsdCents(summary.totalRevenueUsdCents)}
          </p>
          <p className="mt-1 mb-0 text-[12px]" style={{ color: "var(--muted)" }}>
            {summary.completedTransactions} completed payment(s)
          </p>
        </div>

        <div className="glass-card p-4">
          <p className="m-0 text-[11.5px] font-bold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
            Pending Manual Approvals
          </p>
          <p className="mt-1.5 mb-0 text-[24px] font-extrabold tabular-nums" style={{ color: summary.awaitingVerification > 0 ? "var(--status)" : "var(--text)" }}>
            {summary.awaitingVerification}
          </p>
          <p className="mt-1 mb-0 text-[12px]" style={{ color: "var(--muted)" }}>
            PesaLink &amp; manual M-Pesa queue
          </p>
        </div>

        <div className="glass-card p-4">
          <p className="m-0 text-[11.5px] font-bold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
            Master Checkout Status
          </p>
          <p className="mt-1.5 mb-0 text-[20px] font-extrabold" style={{ color: settings.paymentsEnabled ? "#10B981" : "var(--status)" }}>
            {settings.paymentsEnabled ? "LIVE / ACTIVE" : "PAUSED"}
          </p>
          <p className="mt-1 mb-0 text-[12px]" style={{ color: "var(--muted)" }}>
            {gateways.filter((g) => g.enabled && g.ready).length} ready rail(s) · Mentorship {settings.mentorshipPaymentsEnabled ? "ON" : "OFF"}
          </p>
        </div>

        <div className="glass-card p-4">
          <p className="m-0 text-[11.5px] font-bold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
            Security Posture
          </p>
          <p className="mt-1.5 mb-0 text-[20px] font-extrabold" style={{ color: securityStats.fail > 0 ? "#FB7185" : securityStats.warn > 0 ? "var(--status)" : "#10B981" }}>
            {securityStats.pass} Pass · {securityStats.warn} Warn · {securityStats.fail} Fail
          </p>
          <p className="mt-1 mb-0 text-[12px]" style={{ color: "var(--muted)" }}>
            AES-256-GCM encrypted vault
          </p>
        </div>
      </div>

      {/* Live Customer Checkout Status Bar (Encapsulated View) */}
      {customerMethods.length > 0 ? (
        <div className="glass-card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-editorial m-0 text-[16.5px] font-semibold" style={{ color: "var(--text)" }}>
                What Clients See on Checkout
              </h3>
              <p className="m-0 text-[12px]" style={{ color: "var(--muted)" }}>
                Internal provider names are hidden from clients. Any unconfigured method automatically shows the Maintenance in Progress modal.
              </p>
            </div>
            <button
              type="button"
              disabled={savingPolicy}
              onClick={() => void handleQuickToggleMaster()}
              className={settings.paymentsEnabled ? "btn-secondary h-9 px-4 text-[12.5px]" : "btn-primary h-9 px-4 text-[12.5px]"}
            >
              {savingPolicy
                ? "Updating..."
                : settings.paymentsEnabled
                  ? "Switch to Maintenance Mode"
                  : "Activate Paid Checkout"}
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {customerMethods.map((cm) => {
              const isLive = cm.status === "live";
              return (
                <button
                  key={cm.id}
                  type="button"
                  onClick={() => {
                    setSubTab("gateways");
                    setSelectedProvider(cm.primaryProvider);
                  }}
                  className="flex cursor-pointer flex-col gap-1 rounded-xl p-3 text-left transition-colors"
                  style={{
                    backgroundColor: "var(--input)",
                    border: `1px solid ${isLive ? "rgba(16, 185, 129, 0.35)" : "rgba(252, 211, 77, 0.3)"}`,
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[13px] font-bold" style={{ color: "var(--text)" }}>
                      {cm.label}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: isLive ? "rgba(16, 185, 129, 0.16)" : "rgba(252, 211, 77, 0.16)",
                        color: isLive ? "#10B981" : "var(--status)",
                      }}
                    >
                      {isLive ? "Live" : "Maintenance"}
                    </span>
                  </div>
                  <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                    {isLive
                      ? `Via ${cm.activeBackendLabel}`
                      : `Click to configure ${GATEWAY_METADATA[cm.primaryProvider].shortLabel}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "gateways", label: "Gateways & Secrets", icon: KeyRound },
              { id: "policy", label: "Billing & Mentorship Policy", icon: CreditCard },
              {
                id: "transactions",
                label: `Transactions${summary.awaitingVerification > 0 ? ` (${summary.awaitingVerification})` : ""}`,
                icon: Sparkles,
              },
              { id: "security", label: "Security Checks & Audit Log", icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSubTab(tab.id);
                  if (tab.id === "transactions") {
                    void loadTransactions();
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all"
                style={{
                  background: active
                    ? "linear-gradient(90deg, var(--p1), var(--p2))"
                    : "var(--card)",
                  color: active ? "#FFFFFF" : "var(--text)",
                  border: active ? "1px solid transparent" : "1px solid var(--line)",
                }}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            void loadConfig();
            if (subTab === "transactions") void loadTransactions();
          }}
          className="btn-secondary h-9 px-3.5 text-[12.5px]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* TAB 1: GATEWAYS & ENCRYPTED SECRETS */}
      {subTab === "gateways" ? (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Gateway Selector List */}
          <div className="space-y-2.5 xl:col-span-4">
            {gateways.map((gw) => {
              const meta = GATEWAY_METADATA[gw.provider];
              const isSelected = gw.provider === selectedProvider;
              return (
                <button
                  key={gw.provider}
                  type="button"
                  onClick={() => setSelectedProvider(gw.provider)}
                  className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl p-4 text-left transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? "rgba(60, 215, 157, 0.1)"
                      : "var(--card)",
                    border: `1px solid ${
                      isSelected ? "var(--label)" : "var(--line)"
                    }`,
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[14px] font-bold" style={{ color: "var(--text)" }}>
                      {meta.shortLabel}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase"
                      style={{
                        backgroundColor: !gw.enabled
                          ? "var(--input)"
                          : gw.ready
                            ? "rgba(16, 185, 129, 0.16)"
                            : "rgba(252, 211, 77, 0.16)",
                        color: !gw.enabled
                          ? "var(--muted)"
                          : gw.ready
                            ? "#10B981"
                            : "var(--status)",
                      }}
                    >
                      {!gw.enabled ? "Off" : gw.ready ? gw.mode : "Incomplete"}
                    </span>
                  </div>
                  <p className="m-0 text-[12px]" style={{ color: "var(--muted)" }}>
                    {meta.pciScopeLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Gateway Configuration Form */}
          {activeGateway ? (
            <div className="glass-card space-y-5 p-6 xl:col-span-8">
              {(() => {
                const meta = GATEWAY_METADATA[activeGateway.provider];
                const isSaving = savingProvider === activeGateway.provider;
                const isTesting = testingProvider === activeGateway.provider;
                const draft = draftSecrets[activeGateway.provider] ?? {};

                return (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="m-0 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--label)" }}>
                          {meta.pciScopeLabel}
                        </p>
                        <h3 className="font-editorial mt-1 mb-1 text-[21px] font-semibold" style={{ color: "var(--text)" }}>
                          {meta.defaultDisplayName}
                        </h3>
                        <p className="m-0 max-w-[60ch] text-[13px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                          {meta.description}
                        </p>
                      </div>

                      <a
                        href={meta.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary h-8.5 px-3 text-[12px] no-underline"
                      >
                        Provider Docs
                      </a>
                    </div>

                    {activeGateway.missingRequirements.length > 0 ? (
                      <div
                        className="flex items-start gap-2 rounded-xl px-4 py-3 text-[12.5px]"
                        style={{
                          backgroundColor: "rgba(252, 211, 77, 0.1)",
                          border: "1px solid rgba(252, 211, 77, 0.32)",
                          color: "var(--status)",
                        }}
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          <strong>Missing to go live:</strong>{" "}
                          {activeGateway.missingRequirements.join(", ")}. Until these are saved, clients selecting this method will see the Maintenance in Progress modal.
                        </span>
                      </div>
                    ) : null}

                    {/* Enable / Mode / Currencies */}
                    <div
                      className="grid gap-4 rounded-xl p-4 sm:grid-cols-3"
                      style={{
                        backgroundColor: "var(--input)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold">
                        <input
                          type="checkbox"
                          checked={activeGateway.enabled}
                          onChange={(e) =>
                            updateGatewayLocal(activeGateway.provider, (g) => ({
                              ...g,
                              enabled: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[var(--p2)]"
                        />
                        <span>Enable Gateway</span>
                      </label>

                      {meta.supportsSandbox ? (
                        <div>
                          <label className="mb-1 block text-[11.5px] font-semibold" style={{ color: "var(--muted)" }}>
                            Environment Mode
                          </label>
                          <select
                            value={activeGateway.mode}
                            onChange={(e) =>
                              updateGatewayLocal(activeGateway.provider, (g) => ({
                                ...g,
                                mode: e.target.value as PaymentMode,
                              }))
                            }
                            className="field-input field-input-compact"
                          >
                            <option value="sandbox">Sandbox / Test</option>
                            <option value="live">Live / Production</option>
                          </select>
                        </div>
                      ) : (
                        <div className="text-[12px]" style={{ color: "var(--muted)" }}>
                          Mode: <strong style={{ color: "var(--text)" }}>Live (Manual Verify)</strong>
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-[11.5px] font-semibold" style={{ color: "var(--muted)" }}>
                          Accepted Currencies
                        </label>
                        <div className="flex gap-3 pt-1 text-[12.5px]">
                          {(["USD", "KES"] as PaymentCurrency[]).map((cur) => {
                            const checked = activeGateway.supportedCurrencies.includes(cur);
                            return (
                              <label key={cur} className="flex cursor-pointer items-center gap-1.5 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    updateGatewayLocal(activeGateway.provider, (g) => {
                                      const next = e.target.checked
                                        ? Array.from(new Set([...g.supportedCurrencies, cur]))
                                        : g.supportedCurrencies.filter((c) => c !== cur);
                                      return {
                                        ...g,
                                        supportedCurrencies: next.length ? next : [cur],
                                      };
                                    });
                                  }}
                                  className="h-4 w-4 accent-[var(--p2)]"
                                />
                                <span>{cur}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Public Fields */}
                    {meta.publicFields.length > 0 ? (
                      <div className="space-y-3">
                        <h4 className="m-0 text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--muted)" }}>
                          Public / Merchant Configuration
                        </h4>
                        <div className="grid gap-3.5 sm:grid-cols-2">
                          {meta.publicFields.map((field) => {
                            const val = activeGateway.publicConfig[field.key];
                            if (field.type === "boolean") {
                              return (
                                <label
                                  key={field.key}
                                  className="flex cursor-pointer items-start gap-2.5 rounded-xl p-3 text-[13px] sm:col-span-2"
                                  style={{
                                    backgroundColor: "var(--input)",
                                    border: "1px solid var(--line)",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={Boolean(val)}
                                    onChange={(e) =>
                                      updateGatewayLocal(activeGateway.provider, (g) => ({
                                        ...g,
                                        publicConfig: {
                                          ...g.publicConfig,
                                          [field.key]: e.target.checked,
                                        },
                                      }))
                                    }
                                    className="mt-0.5 h-4 w-4 accent-[var(--p2)]"
                                  />
                                  <div>
                                    <div className="font-semibold" style={{ color: "var(--text)" }}>
                                      {field.label}
                                    </div>
                                    {field.helpText ? (
                                      <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                                        {field.helpText}
                                      </div>
                                    ) : null}
                                  </div>
                                </label>
                              );
                            }

                            if (field.type === "select" && field.options) {
                              return (
                                <div key={field.key}>
                                  <label className="mb-1 block text-[12px] font-semibold">
                                    {field.label}
                                  </label>
                                  <select
                                    value={typeof val === "string" ? val : field.options[0]?.value ?? ""}
                                    onChange={(e) =>
                                      updateGatewayLocal(activeGateway.provider, (g) => ({
                                        ...g,
                                        publicConfig: {
                                          ...g.publicConfig,
                                          [field.key]: e.target.value,
                                        },
                                      }))
                                    }
                                    className="field-input field-input-compact"
                                  >
                                    {field.options.map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              );
                            }

                            return (
                              <div key={field.key}>
                                <label className="mb-1 block text-[12px] font-semibold">
                                  {field.label}
                                  {field.required ? " *" : ""}
                                </label>
                                <input
                                  type="text"
                                  placeholder={field.placeholder}
                                  value={typeof val === "string" ? val : ""}
                                  onChange={(e) =>
                                    updateGatewayLocal(activeGateway.provider, (g) => ({
                                      ...g,
                                      publicConfig: {
                                        ...g.publicConfig,
                                        [field.key]: e.target.value,
                                      },
                                    }))
                                  }
                                  className="field-input field-input-compact"
                                />
                                {field.helpText ? (
                                  <p className="mt-1 mb-0 text-[11px]" style={{ color: "var(--muted)" }}>
                                    {field.helpText}
                                  </p>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {/* Encrypted Write-Only Secrets */}
                    {meta.secretFields.length > 0 ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="m-0 inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--label)" }}>
                            <KeyRound className="h-3.5 w-3.5" />
                            Encrypted Secrets Vault (Write-Only)
                          </h4>
                          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                            Leave blank to keep existing encrypted value
                          </span>
                        </div>

                        <div className="space-y-3">
                          {meta.secretFields.map((field) => {
                            const isSaved = activeGateway.secretConfigured[field.key];
                            const hint = activeGateway.secretHints[field.key];
                            return (
                              <div
                                key={field.key}
                                className="rounded-xl p-3.5"
                                style={{
                                  backgroundColor: "var(--input)",
                                  border: "1px solid var(--line)",
                                }}
                              >
                                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                  <label className="text-[12.5px] font-semibold" style={{ color: "var(--text)" }}>
                                    {field.label}
                                    {field.required ? " *" : ""}
                                  </label>
                                  <div className="flex items-center gap-2">
                                    {isSaved ? (
                                      <span
                                        className="rounded-full px-2 py-0.5 font-mono text-[10.5px] font-bold"
                                        style={{
                                          backgroundColor: "rgba(16, 185, 129, 0.14)",
                                          color: "#10B981",
                                        }}
                                      >
                                        Saved: {hint}
                                      </span>
                                    ) : (
                                      <span className="text-[11px]" style={{ color: "var(--status)" }}>
                                        Not set
                                      </span>
                                    )}
                                    {field.key === "callbackSecret" ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSecretDraft(
                                            activeGateway.provider,
                                            field.key,
                                            generateStrongToken(24),
                                          )
                                        }
                                        className="cursor-pointer rounded border-0 bg-transparent px-1 text-[11px] font-bold underline"
                                        style={{ color: "var(--label)" }}
                                      >
                                        Generate
                                      </button>
                                    ) : null}
                                    {isSaved ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void handleClearSecret(
                                            activeGateway.provider,
                                            field.key,
                                          )
                                        }
                                        className="cursor-pointer rounded border-0 bg-transparent p-1"
                                        style={{ color: "#FB7185" }}
                                        title={`Clear saved ${field.label}`}
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                                <input
                                  type="password"
                                  autoComplete="new-password"
                                  placeholder={
                                    isSaved
                                      ? "Enter new value to rotate secret..."
                                      : field.placeholder
                                  }
                                  value={draft[field.key] ?? ""}
                                  onChange={(e) =>
                                    updateSecretDraft(
                                      activeGateway.provider,
                                      field.key,
                                      e.target.value,
                                    )
                                  }
                                  className="field-input field-input-compact font-mono"
                                />
                                {field.helpText ? (
                                  <p className="mt-1 mb-0 text-[11px]" style={{ color: "var(--muted)" }}>
                                    {field.helpText}
                                  </p>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {/* Copyable Webhook URL */}
                    {activeGateway.webhookUrl ? (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-[12px]"
                        style={{
                          backgroundColor: "rgba(14, 165, 233, 0.08)",
                          border: "1px solid rgba(14, 165, 233, 0.25)",
                        }}
                      >
                        <div className="min-w-0">
                          <span className="font-bold" style={{ color: "var(--text)" }}>
                            Webhook Endpoint:{" "}
                          </span>
                          <code className="break-all font-mono" style={{ color: "var(--label)" }}>
                            {activeGateway.webhookUrl}
                            {activeGateway.provider === "MPESA_DARAJA"
                              ? "?token=<YOUR_CALLBACK_SECRET>"
                              : ""}
                          </code>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(activeGateway.webhookUrl!, "webhook URL")
                          }
                          className="btn-secondary h-8 px-2.5 text-[11.5px]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                    ) : null}

                    {activeGateway.lastTestMessage ? (
                      <div
                        className="flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-[12.5px]"
                        style={{
                          backgroundColor:
                            activeGateway.lastTestStatus === "ok"
                              ? "rgba(16, 185, 129, 0.1)"
                              : "rgba(251, 113, 133, 0.1)",
                          color:
                            activeGateway.lastTestStatus === "ok"
                              ? "#10B981"
                              : "#FB7185",
                        }}
                      >
                        {activeGateway.lastTestStatus === "ok" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <span>
                          {activeGateway.lastTestMessage}{" "}
                          <span className="opacity-75">
                            ({formatDate(activeGateway.lastTestedAt)})
                          </span>
                        </span>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleSaveGateway(activeGateway)}
                        className="btn-primary h-10 px-6 text-[13.5px]"
                      >
                        {isSaving ? "Encrypting & Saving..." : "Save & Encrypt Configuration"}
                      </button>
                      <button
                        type="button"
                        disabled={isTesting}
                        onClick={() => void handleTestGateway(activeGateway.provider)}
                        className="btn-secondary h-10 px-5 text-[13.5px]"
                      >
                        {isTesting ? "Testing..." : "Test Connection"}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: BILLING & MENTORSHIP POLICY */}
      {subTab === "policy" ? (
        <form onSubmit={handleSavePolicy} className="glass-card max-w-[780px] space-y-5 p-6">
          <div>
            <h3 className="font-editorial m-0 text-[20px] font-semibold" style={{ color: "var(--text)" }}>
              Global Billing, Consent &amp; Mentorship Policy
            </h3>
            <p className="mt-1 mb-0 text-[13px]" style={{ color: "var(--muted)" }}>
              Control master checkout availability, exchange rate for KES rails
              (M-Pesa / PesaLink), Premium Mentorship readiness, and consent
              policy version.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl p-3.5" style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}>
              <input
                type="checkbox"
                checked={settings.paymentsEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, paymentsEnabled: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 accent-[var(--p2)]"
              />
              <div>
                <div className="text-[13.5px] font-bold" style={{ color: "var(--text)" }}>
                  Master Switch: Enable Paid Checkout
                </div>
                <div className="text-[12px]" style={{ color: "var(--muted)" }}>
                  When OFF, no learner can initiate payments even if individual gateways are configured.
                </div>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl p-3.5" style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}>
              <input
                type="checkbox"
                checked={settings.mentorshipPaymentsEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    mentorshipPaymentsEnabled: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[var(--p2)]"
              />
              <div>
                <div className="text-[13.5px] font-bold" style={{ color: "var(--text)" }}>
                  Enable Premium Mentorship Checkout
                </div>
                <div className="text-[12px]" style={{ color: "var(--muted)" }}>
                  Turn ON when you launch paid mentorship tiers in the Courses Catalog.
                </div>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl p-3.5" style={{ backgroundColor: "var(--input)", border: "1px solid var(--line)" }}>
              <input
                type="checkbox"
                checked={settings.receiptEmailEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    receiptEmailEnabled: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[var(--p2)]"
              />
              <div>
                <div className="text-[13.5px] font-bold" style={{ color: "var(--text)" }}>
                  Send Branded Email Receipts Automatically
                </div>
                <div className="text-[12px]" style={{ color: "var(--muted)" }}>
                  Emails a verified receipt via your configured Zoho/Resend mail provider when a payment succeeds.
                </div>
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                Default Currency
              </label>
              <select
                value={settings.defaultCurrency}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultCurrency: e.target.value as PaymentCurrency,
                  }))
                }
                className="field-input field-input-compact"
              >
                <option value="USD">USD ($)</option>
                <option value="KES">KES (Kenyan Shilling)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                USD → KES Conversion Rate
              </label>
              <input
                type="number"
                min={50}
                max={500}
                value={settings.usdToKesRate}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    usdToKesRate: Number(e.target.value) || 130,
                  }))
                }
                className="field-input field-input-compact"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold">
                Consent Version
              </label>
              <input
                type="text"
                required
                value={settings.consentVersion}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    consentVersion: e.target.value,
                  }))
                }
                className="field-input field-input-compact"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold">
              Refund &amp; Dispute Policy Summary (Shown in Explicit Consent Checkbox)
            </label>
            <textarea
              rows={3}
              required
              minLength={20}
              maxLength={1000}
              value={settings.refundPolicySummary}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  refundPolicySummary: e.target.value,
                }))
              }
              className="field-input py-2"
            />
          </div>

          <button
            type="submit"
            disabled={savingPolicy}
            className="btn-primary h-10 px-6 text-[13.5px]"
          >
            {savingPolicy ? "Saving Policy..." : "Save Billing Policy"}
          </button>
        </form>
      ) : null}

      {/* TAB 3: TRANSACTIONS & MANUAL APPROVALS */}
      {subTab === "transactions" ? (
        <div className="glass-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-editorial m-0 text-[19px] font-semibold" style={{ color: "var(--text)" }}>
              Payment Ledger &amp; Manual Verification Queue
            </h3>
            <div className="flex flex-wrap gap-2">
              <select
                value={txFilterStatus}
                onChange={(e) => setTxFilterStatus(e.target.value)}
                className="field-input field-input-compact w-auto"
              >
                <option value="ALL">All Statuses</option>
                <option value="AWAITING_VERIFICATION">Awaiting Verification</option>
                <option value="COMPLETED">Completed</option>
                <option value="PROCESSING">Processing</option>
                <option value="FAILED">Failed / Rejected</option>
                <option value="REFUNDED">Refunded</option>
              </select>
              <input
                type="search"
                placeholder="Search ref, email, code..."
                value={txQuery}
                onChange={(e) => setTxQuery(e.target.value)}
                className="field-input field-input-compact w-[210px]"
              />
              <button
                type="button"
                onClick={() => void loadTransactions()}
                className="btn-secondary h-9 px-3 text-[12px]"
              >
                Filter
              </button>
            </div>
          </div>

          {loadingTxs ? (
            <div className="py-8 text-center text-[13px]" style={{ color: "var(--muted)" }}>
              Loading transactions...
            </div>
          ) : txs.length === 0 ? (
            <div className="py-8 text-center text-[13px]" style={{ color: "var(--muted)" }}>
              No payment transactions match this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-[0.06em]"
                    style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                  >
                    <th className="py-2.5 pr-3 font-semibold">Reference / Learner</th>
                    <th className="py-2.5 pr-3 font-semibold">Item</th>
                    <th className="py-2.5 pr-3 font-semibold">Rail / Amount</th>
                    <th className="py-2.5 pr-3 font-semibold">Receipt / Status</th>
                    <th className="py-2.5 font-semibold">Action / Audit</th>
                  </tr>
                </thead>
                <tbody>
                  {txs.map((tx) => {
                    const needsReview = tx.status === "AWAITING_VERIFICATION";
                    return (
                      <tr key={tx.id} style={{ borderBottom: "1px solid var(--line)" }}>
                        <td className="py-3 pr-3">
                          <div className="font-mono font-bold" style={{ color: "var(--label)" }}>
                            {tx.reference}
                          </div>
                          <div style={{ color: "var(--text)" }}>
                            {tx.user?.email || "—"}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                            {formatDate(tx.createdAt)} · Consent v{tx.consentVersion}
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold" style={{ color: "var(--text)" }}>
                            {tx.itemTitle}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                            {tx.itemType}
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-bold tabular-nums" style={{ color: "var(--text)" }}>
                            {formatTxAmount(tx.amountMinor, tx.currency)}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                            {tx.provider} ({tx.mode})
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-mono font-semibold" style={{ color: "var(--text)" }}>
                            {tx.providerReceipt || "—"}
                          </div>
                          <div
                            className="text-[11px] font-bold"
                            style={{
                              color:
                                tx.status === "COMPLETED"
                                  ? "#10B981"
                                  : needsReview
                                    ? "var(--status)"
                                    : "#FB7185",
                            }}
                          >
                            {tx.status}
                          </div>
                        </td>
                        <td className="py-3">
                          {needsReview ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                placeholder="Optional review note"
                                value={reviewNoteMap[tx.id] ?? ""}
                                onChange={(e) =>
                                  setReviewNoteMap((prev) => ({
                                    ...prev,
                                    [tx.id]: e.target.value,
                                  }))
                                }
                                className="field-input field-input-compact h-8 text-[12px]"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={reviewingId === tx.id}
                                  onClick={() => void handleReviewTransaction(tx, "APPROVE")}
                                  className="btn-primary h-7.5 px-3 text-[11.5px]"
                                >
                                  Approve &amp; Unlock
                                </button>
                                <button
                                  type="button"
                                  disabled={reviewingId === tx.id}
                                  onClick={() => void handleReviewTransaction(tx, "REJECT")}
                                  className="btn-secondary h-7.5 px-3 text-[11.5px]"
                                  style={{ color: "#FB7185" }}
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                              {tx.verifiedBy || tx.failureReason || "—"}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 4: LIVE SECURITY CHECKS & AUDIT LOG */}
      {subTab === "security" ? (
        <div className="space-y-6">
          <div className="glass-card space-y-3 p-6">
            <h3 className="font-editorial m-0 text-[19px] font-semibold" style={{ color: "var(--text)" }}>
              Live Payment Security Checks
            </h3>
            <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
              Automated diagnostics covering secret encryption, PCI-DSS SAQ A
              isolation, webhook signature verification, Daraja IP allowlists,
              rate limiting, and explicit consent compliance.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {securityChecks.map((check) => {
                const color =
                  check.status === "pass"
                    ? "#10B981"
                    : check.status === "warn"
                      ? "var(--status)"
                      : "#FB7185";
                const Icon =
                  check.status === "pass"
                    ? ShieldCheck
                    : check.status === "warn"
                      ? ShieldAlert
                      : AlertCircle;
                return (
                  <div
                    key={check.id}
                    className="rounded-xl p-4"
                    style={{
                      backgroundColor: "var(--input)",
                      border: `1px solid ${
                        check.status === "fail"
                          ? "rgba(251, 113, 133, 0.45)"
                          : "var(--line)"
                      }`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4.5 w-4.5 shrink-0" style={{ color }} />
                        <span className="text-[13.5px] font-bold" style={{ color: "var(--text)" }}>
                          {check.title}
                        </span>
                      </div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor:
                            check.status === "pass"
                              ? "rgba(16, 185, 129, 0.14)"
                              : check.status === "warn"
                                ? "rgba(252, 211, 77, 0.14)"
                                : "rgba(251, 113, 133, 0.14)",
                          color,
                        }}
                      >
                        {check.status}
                      </span>
                    </div>
                    <p className="mt-2 mb-0 text-[12px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                      {check.detail}
                    </p>
                    {check.recommendation ? (
                      <p className="mt-1.5 mb-0 text-[11.5px] font-medium" style={{ color }}>
                        Action: {check.recommendation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-editorial m-0 mb-3 text-[18px] font-semibold" style={{ color: "var(--text)" }}>
              Immutable Payment Audit Log (Latest {auditLogs.length})
            </h3>
            {auditLogs.length === 0 ? (
              <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
                No payment audit events recorded yet.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--line)" }}>
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-[12.5px]"
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className="mr-2 rounded px-1.5 py-0.5 font-mono text-[10.5px] font-bold"
                        style={{
                          backgroundColor: "var(--input)",
                          color: "var(--label)",
                        }}
                      >
                        {log.action}
                      </span>
                      <span style={{ color: "var(--text)" }}>{log.summary}</span>
                    </div>
                    <span className="shrink-0 text-[11px]" style={{ color: "var(--muted)" }}>
                      {log.actorType} · {formatDate(log.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
