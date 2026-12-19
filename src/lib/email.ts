import crypto from "node:crypto";
import dns from "node:dns";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { BRAND_NAME } from "@/lib/brand";

interface SendOtpEmailParams {
  to: string;
  name: string;
  code: string;
}

type EmailProvider = "resend" | "smtp" | "console";

/**
 * Thrown when a verification email could not be delivered. The message is
 * safe to log server-side (never contains the OTP code or secrets).
 */
export class EmailDeliveryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailDeliveryError";
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildOtpHtml(name: string, code: string): string {
  const safeName = escapeHtml(name);
  const safeBrand = escapeHtml(BRAND_NAME);

  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width,initial-scale=1">',
    `  <title>${safeBrand} verification code</title>`,
    "</head>",
    '<body style="margin:0;padding:24px;background-color:#ffffff;color:#111827;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;">',
    '  <div style="max-width:480px;margin:0 auto;">',
    `    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#111827;">Hi ${safeName},</p>`,
    `    <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#374151;">Enter the verification code below to confirm your email address for ${safeBrand}. This code expires in 10 minutes.</p>`,
    `    <div style="margin:0 0 20px;padding:16px 20px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:0.25em;color:#111827;">${code}</div>`,
    '    <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#6b7280;">If you did not request this code, you can safely ignore this email.</p>',
    `    <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">— ${safeBrand}</p>`,
    "  </div>",
    "</body>",
    "</html>",
  ].join("\n");
}

function buildOtpText(name: string, code: string): string {
  return [
    `Hi ${name},`,
    "",
    `Enter the verification code below to confirm your email address for ${BRAND_NAME}. This code expires in 10 minutes.`,
    "",
    code,
    "",
    "If you did not request this code, you can safely ignore this email.",
    "",
    `— ${BRAND_NAME}`,
  ].join("\n");
}

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function extractMailbox(address?: string): string | undefined {
  if (!address) return undefined;
  const match = address.match(/<([^<>\s]+@[^<>\s]+)>/) ?? address.match(/([^\s<>]+@[^\s<>]+)/);
  const mailbox = match?.[1]?.trim();
  if (!mailbox || /@example\.(com|org|net)\b/i.test(mailbox)) {
    return undefined;
  }
  return mailbox;
}

function resolveSmtpUser(): string | undefined {
  return env("SMTP_USER") || extractMailbox(env("EMAIL_FROM"));
}

function hasSmtpCredentials(): boolean {
  return Boolean(resolveSmtpUser() && env("SMTP_PASS"));
}

/**
 * Resolves which provider to use. An explicit EMAIL_PROVIDER wins; if it is
 * unset (or left on "console") but real credentials are present, we use them
 * automatically so OTP emails are actually delivered.
 */
export function resolveEmailProvider(): EmailProvider {
  const configured = env("EMAIL_PROVIDER")?.toLowerCase();

  if (configured === "resend") return "resend";
  if (configured === "smtp" || configured === "gmail") return "smtp";

  if (env("RESEND_API_KEY")) return "resend";
  if (hasSmtpCredentials()) return "smtp";

  return "console";
}

export function isEmailDeliveryConfigured(): boolean {
  return resolveEmailProvider() !== "console";
}

function isConsumerMailbox(address: string): boolean {
  return /@(gmail|googlemail|yahoo|outlook|hotmail|live)\.com$/i.test(address.trim());
}

function formatFromAddress(address: string): string {
  if (address.includes("<")) return address;
  // Avoid adding a corporate display name to personal consumer mailboxes,
  // which triggers Gmail's brand-impersonation spam heuristics.
  if (isConsumerMailbox(address)) return address;
  return `${BRAND_NAME} <${address}>`;
}

function resolveFromAddress(provider: EmailProvider): string {
  const configured = env("EMAIL_FROM");
  const isPlaceholder = !configured || /@example\.(com|org|net)\b/i.test(configured);

  if (!isPlaceholder && configured) {
    return formatFromAddress(configured);
  }

  if (provider === "smtp") {
    // Most SMTP servers (Gmail, Outlook, Zoho...) require the From address to
    // match the authenticated mailbox.
    const user = resolveSmtpUser();
    if (user && user.includes("@")) return formatFromAddress(user);
  }

  if (provider === "resend") {
    // Resend's shared test sender works without a verified domain (it can only
    // deliver to the Resend account owner's address until a domain is verified).
    return `${BRAND_NAME} <onboarding@resend.dev>`;
  }

  return configured || `${BRAND_NAME} <no-reply@example.com>`;
}

function shouldLogOtpToTerminal(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    env("LOG_OTP_TO_CONSOLE")?.toLowerCase() === "true"
  );
}

function logGeneratedOtpToTerminal(params: {
  to: string;
  code: string;
  provider: EmailProvider;
  from: string;
}): void {
  if (!shouldLogOtpToTerminal()) return;
  console.info(
    [
      "",
      "==================== [OTP GENERATED] ====================",
      ` Recipient : ${params.to}`,
      ` OTP Code  : ${params.code}`,
      ` Provider  : ${params.provider}`,
      ` From      : ${params.from}`,
      " Expires   : 10 minutes",
      "=========================================================",
      "",
    ].join("\n"),
  );
}

let cachedTransporter: nodemailer.Transporter | null = null;
let cachedTransporterKey = "";

async function resolveIpv4Host(hostname: string): Promise<string> {
  try {
    const result = await dns.promises.lookup(hostname, { family: 4 });
    return result.address || hostname;
  } catch {
    return hostname;
  }
}

async function getSmtpTransporter(): Promise<nodemailer.Transporter> {
  const user = resolveSmtpUser();
  const pass = env("SMTP_PASS")?.replace(/\s+/g, ""); // Gmail app passwords are often pasted with spaces
  const isGmail =
    env("EMAIL_PROVIDER")?.toLowerCase() === "gmail" ||
    (!env("SMTP_HOST") && Boolean(user?.toLowerCase().endsWith("@gmail.com")));
  const host = env("SMTP_HOST") || (isGmail ? "smtp.gmail.com" : undefined);

  if (!host || !user || !pass) {
    throw new EmailDeliveryError(
      "SMTP is selected but SMTP_HOST, SMTP_USER and SMTP_PASS are not all configured.",
    );
  }

  const port = Number(env("SMTP_PORT") ?? (isGmail ? "465" : "587"));
  const secure = env("SMTP_SECURE")
    ? env("SMTP_SECURE") === "true"
    : port === 465;

  const key = `${host}:${port}:${secure}:${user}`;
  if (cachedTransporter && cachedTransporterKey === key) {
    return cachedTransporter;
  }

  const connectHost = await resolveIpv4Host(host);

  cachedTransporter = nodemailer.createTransport({
    host: connectHost,
    port,
    secure,
    tls: { servername: host },
    auth: { user, pass },
    dnsTimeout: 5_000,
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  cachedTransporterKey = key;
  return cachedTransporter;
}

export async function sendOtpEmail({
  to,
  name,
  code,
}: SendOtpEmailParams): Promise<void> {
  const provider = resolveEmailProvider();
  const from = resolveFromAddress(provider);
  const replyTo = env("EMAIL_REPLY_TO");
  const subject = `${code} is your ${BRAND_NAME} verification code`;
  const html = buildOtpHtml(name, code);
  const text = buildOtpText(name, code);
  const headers: Record<string, string> = {
    "Auto-Submitted": "auto-generated",
    "X-Entity-Ref-ID": crypto.randomUUID(),
  };

  if (provider === "resend") {
    const apiKey = env("RESEND_API_KEY");
    if (!apiKey) {
      throw new EmailDeliveryError("EMAIL_PROVIDER=resend but RESEND_API_KEY is not configured.");
    }
    logGeneratedOtpToTerminal({ to, code, provider, from });
    const resend = new Resend(apiKey);
    const result = await resend.emails
      .send({
        from,
        to,
        subject,
        html,
        text,
        headers,
        ...(replyTo ? { replyTo } : {}),
      })
      .catch((error: unknown) => ({
        data: null,
        error: { message: error instanceof Error ? error.message : String(error) },
      }));
    if (result.error) {
      throw new EmailDeliveryError(`Resend rejected the email: ${result.error.message}`);
    }
    if (shouldLogOtpToTerminal()) {
      console.info(`[otp] Verification email sent to ${to} via resend (id: ${result.data?.id ?? "n/a"})`);
    }
    return;
  }

  if (provider === "smtp") {
    const transporter = await getSmtpTransporter();
    logGeneratedOtpToTerminal({ to, code, provider, from });
    try {
      const info = await transporter.sendMail({
        from,
        to,
        subject,
        html,
        text,
        headers,
        ...(replyTo ? { replyTo } : {}),
      });
      if (
        (Array.isArray(info.rejected) && info.rejected.length > 0) ||
        (Array.isArray(info.accepted) && info.accepted.length === 0)
      ) {
        throw new Error(`SMTP server rejected recipient: ${to}`);
      }
      if (shouldLogOtpToTerminal()) {
        console.info(
          `[otp] Verification email sent to ${to} via smtp (messageId: ${info.messageId ?? "n/a"})`,
        );
      }
    } catch (error) {
      cachedTransporter = null;
      throw new EmailDeliveryError(
        `SMTP delivery failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new EmailDeliveryError(
      "No email provider configured. Set RESEND_API_KEY or SMTP_USER/SMTP_PASS (see .env.example).",
    );
  }

  // Development fallback: no provider configured, so print the code to the
  // server terminal to keep the sign-up flow testable. Never runs in production.
  console.warn(
    [
      "",
      "================ [email] DEV MODE - EMAIL NOT SENT ================",
      ` No email provider is configured, so no email was delivered.`,
      ` Verification code for ${to}: ${code}`,
      " Configure RESEND_API_KEY or SMTP_USER/SMTP_PASS in .env to send real emails.",
      "===================================================================",
      "",
    ].join("\n"),
  );
}
