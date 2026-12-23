import { prisma } from "@/lib/prisma";
import { hashIdentifier } from "@/lib/rate-limit";

export type SecuritySeverity = "INFO" | "WARN" | "CRITICAL";
export type SecurityActorType =
  | "ANONYMOUS"
  | "USER"
  | "ADMIN"
  | "WEBHOOK"
  | "SYSTEM";

export interface LogSecurityAuditParams {
  event: string;
  severity?: SecuritySeverity;
  actorType: SecurityActorType;
  actorId?: string | null;
  targetId?: string | null;
  ip?: string | null;
  ipHash?: string | null;
  summary: string;
}

const SENSITIVE_SUMMARY_PATTERNS: readonly [RegExp, string][] = [
  [/\b(password|passwd|pwd|otp|token|secret|passkey)\s*[:=]\s*\S+/gi, "$1=[REDACTED]"],
  [/\b(sk_live_|sk_test_|rk_live_|rk_test_|whsec_)[A-Za-z0-9_]+/g, "$1[REDACTED]"],
  [/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]"],
];

export function redactSensitiveSummary(raw: string): string {
  let cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  for (const [pattern, replacement] of SENSITIVE_SUMMARY_PATTERNS) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  return cleaned.slice(0, 1000);
}

function shouldSendAlert(severity: SecuritySeverity): boolean {
  const min = (process.env.SECURITY_ALERT_MIN_SEVERITY?.trim().toUpperCase() ||
    "CRITICAL") as SecuritySeverity;
  if (min === "INFO") return true;
  if (min === "WARN") return severity === "WARN" || severity === "CRITICAL";
  return severity === "CRITICAL";
}

async function dispatchSecurityWebhookAlert(payload: {
  event: string;
  severity: SecuritySeverity;
  actorType: SecurityActorType;
  actorId: string | null;
  targetId: string | null;
  ipHash: string | null;
  summary: string;
  timestamp: string;
}): Promise<void> {
  const rawUrl = process.env.SECURITY_ALERT_WEBHOOK_URL?.trim();
  if (!rawUrl || !shouldSendAlert(payload.severity)) return;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return;

    await fetch(parsed.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "the-traders-guild",
        ...payload,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(4_000),
    });
  } catch {
    // Never fail application requests if an external alert sink is unreachable
  }
}

/**
 * Records a security-relevant event (failed logins, admin mutations, 2FA events,
 * access violations, payment anomalies) without ever logging passwords, OTPs, or tokens.
 */
export async function logSecurityAudit(
  params: LogSecurityAuditParams,
): Promise<void> {
  const severity: SecuritySeverity = params.severity ?? "INFO";
  const resolvedIpHash =
    params.ipHash ?? (params.ip ? hashIdentifier(params.ip) : null);
  const safeSummary = redactSensitiveSummary(params.summary);
  const timestamp = new Date().toISOString();

  if (severity === "CRITICAL" || severity === "WARN") {
    const logFn = severity === "CRITICAL" ? console.error : console.warn;
    logFn(
      JSON.stringify({
        channel: "security_audit",
        timestamp,
        event: params.event,
        severity,
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        targetId: params.targetId ?? null,
        ipHash: resolvedIpHash,
        summary: safeSummary,
      }),
    );
  }

  try {
    await prisma.securityAuditLog.create({
      data: {
        event: params.event.slice(0, 80),
        severity,
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        targetId: params.targetId ?? null,
        ipHash: resolvedIpHash,
        summary: safeSummary,
      },
    });
  } catch {
    // Non-fatal if DB is temporarily unavailable during audit write
  }

  void dispatchSecurityWebhookAlert({
    event: params.event,
    severity,
    actorType: params.actorType,
    actorId: params.actorId ?? null,
    targetId: params.targetId ?? null,
    ipHash: resolvedIpHash,
    summary: safeSummary,
    timestamp,
  });
}
