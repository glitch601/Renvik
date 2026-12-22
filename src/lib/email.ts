import crypto from "node:crypto";
import dns from "node:dns";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import {
  BRAND_DOMAIN,
  BRAND_EMAILS,
  BRAND_NAME,
  BRAND_TRADEMARK_UPPER,
} from "@/lib/brand";

interface SendOtpEmailParams {
  to: string;
  name: string;
  code: string;
}

interface FromIdentity {
  /** Display name when sending from a branded custom domain; omitted on consumer mailboxes. */
  name?: string;
  /** Bare SMTP mailbox address (e.g. web@thetradersgulid.com). */
  address: string;
  /** RFC 5322 formatted header string for logging / HTTP APIs. */
  header: string;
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
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTrademarkWordmarkParts(rawBrandName: string): {
  primary: string;
  secondary: string;
} {
  const cleaned = (rawBrandName || BRAND_TRADEMARK_UPPER)
    .replace(/™|®/g, "")
    .trim()
    .toUpperCase();
  const parts = cleaned.split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return { primary: "THE TRADER'S", secondary: "GUILD" };
  }
  if (parts.length === 1) {
    return { primary: parts[0] ?? BRAND_TRADEMARK_UPPER, secondary: "" };
  }
  return {
    primary: parts.slice(0, -1).join(" "),
    secondary: parts[parts.length - 1] ?? "GUILD",
  };
}

/**
 * Builds the OTP email HTML styled after The Trader's Guild website theme
 * (deep-ink #091B1F canvas, #12262D card, #3CD79D accents, and the
 * two-weight THE TRADER'S GUILD trademark lockup). Uses pure email-safe HTML
 * tables with zero external image dependencies or tracking pixels so it
 * renders crisply in Gmail/Outlook/Apple Mail and stays friendly to Primary
 * inbox placement.
 */
function buildOtpHtml(name: string, code: string): string {
  const safeName = escapeHtml(name.trim() || "Trader");
  const safeBrand = escapeHtml(BRAND_NAME);
  const safeDomain = escapeHtml(BRAND_DOMAIN);
  const safeSupportEmail = escapeHtml(BRAND_EMAILS.support);
  const safeCode = escapeHtml(code);
  const { primary, secondary } = getTrademarkWordmarkParts(BRAND_NAME);
  const safePrimary = escapeHtml(primary);
  const safeSecondary = escapeHtml(secondary);
  const year = new Date().getUTCFullYear();
  const preheader = `Your 6-digit verification code for ${safeBrand} is ${safeCode}. It expires in 10 minutes.`;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${safeCode} is your ${safeBrand} verification code</title>
</head>
<body style="margin:0;padding:0;background-color:#091B1F;color:#E8F1EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:#091B1F;">
    ${preheader}&#8199;&#65279;&#847; &#8199;&#65279;&#847; &#8199;&#65279;&#847; &#8199;&#65279;&#847; &#8199;&#65279;&#847;
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#091B1F;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;width:100%;background-color:#12262D;border:1px solid #213E47;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="height:3px;line-height:3px;font-size:0;background-color:#22B582;background-image:linear-gradient(90deg,#22B582 0%,#3CD79D 50%,#22B582 100%);">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:24px 32px 20px;border-bottom:1px solid #1C353D;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td valign="middle" style="width:28px;height:28px;background-color:#0D2026;border:1px solid #2A5B52;border-radius:6px;text-align:center;vertical-align:middle;font-size:14px;font-weight:800;line-height:26px;color:#3CD79D;">
                          &#9650;
                        </td>
                        <td valign="middle" style="padding-left:10px;white-space:nowrap;">
                          <span style="font-size:15px;font-weight:800;letter-spacing:0.04em;color:#FFFFFF;">${safePrimary}</span>${
                            safeSecondary
                              ? `<span style="font-size:15px;font-weight:500;letter-spacing:0.04em;color:#E8F1EE;">&nbsp;${safeSecondary}</span>`
                              : ""
                          }<sup style="font-size:8px;font-weight:700;letter-spacing:0.04em;color:#A9C4BE;vertical-align:super;line-height:0;">&nbsp;TM</sup>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#3CD79D;white-space:nowrap;">
                    Security
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 32px 28px;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#3CD79D;">
                Email Verification
              </p>
              <h1 style="margin:0 0 14px;font-size:24px;font-weight:800;line-height:1.25;letter-spacing:-0.02em;color:#E8F1EE;">
                Verify your email address
              </h1>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#A9C4BE;">
                Hi <strong style="color:#E8F1EE;font-weight:600;">${safeName}</strong>, enter the 6-digit verification code below to confirm your email for ${safeBrand}. This code expires in <strong style="color:#E8F1EE;font-weight:600;">10 minutes</strong>.
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
                <tr>
                  <td align="center" style="padding:22px 16px;background-color:#091B1F;border:1px solid #2A5B52;border-radius:10px;">
                    <span style="display:inline-block;padding-left:0.28em;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono',monospace;font-size:34px;font-weight:700;line-height:1.2;letter-spacing:0.28em;color:#3CD79D;-webkit-user-select:all;user-select:all;">${safeCode}</span>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#A9C4BE;">
                Never share this code with anyone. ${safeBrand} staff will never ask you for your verification code or password.
              </p>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#84A3A0;">
                If you did not request this code, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#0B1E23;border-top:1px solid #1C353D;">
              <p style="margin:0 0 6px;font-size:12px;line-height:1.5;color:#A9C4BE;">
                <strong style="color:#DCEBE6;font-weight:600;">${safeBrand}</strong> &middot; ${safeDomain}
              </p>
              <p style="margin:0 0 10px;font-size:12px;line-height:1.5;color:#84A3A0;">
                Need help? Reply to this email or contact <a href="mailto:${safeSupportEmail}" style="color:#3CD79D;text-decoration:none;">${safeSupportEmail}</a>.
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#688885;">
                ${safeBrand} provides trading education only &mdash; not financial advice or signals. &copy; ${year} ${safeBrand}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildOtpText(name: string, code: string): string {
  const safeName = name.trim() || "Trader";
  return [
    `${BRAND_TRADEMARK_UPPER}™`,
    "EMAIL VERIFICATION",
    "",
    `Hi ${safeName},`,
    "",
    `Enter the 6-digit verification code below to confirm your email address for ${BRAND_NAME}. This code expires in 10 minutes.`,
    "",
    `    ${code}`,
    "",
    `Never share this code with anyone. ${BRAND_NAME} staff will never ask you for your verification code or password.`,
    "If you did not request this code, you can safely ignore this email.",
    "",
    "—",
    `${BRAND_NAME} (${BRAND_DOMAIN})`,
    `Support: ${BRAND_EMAILS.support}`,
    `${BRAND_NAME} provides trading education only — not financial advice or signals.`,
  ].join("\n");
}

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function extractMailbox(address?: string): string | undefined {
  if (!address) return undefined;
  const match =
    address.match(/<([^<>\s]+@[^<>\s]+)>/) ??
    address.match(/([^\s<>]+@[^\s<>]+)/);
  const mailbox = match?.[1]?.trim();
  if (!mailbox || /@example\.(com|org|net)\b/i.test(mailbox)) {
    return undefined;
  }
  return mailbox;
}

function getEmailDomain(address?: string): string | undefined {
  if (!address) return undefined;
  const atIndex = address.lastIndexOf("@");
  if (atIndex === -1) return undefined;
  return address.slice(atIndex + 1).trim().toLowerCase() || undefined;
}

function resolveSmtpUser(): string | undefined {
  return env("SMTP_USER") || extractMailbox(env("EMAIL_FROM"));
}

function isConsumerMailbox(address: string): boolean {
  return /@(gmail|googlemail|yahoo|outlook|hotmail|live|icloud)\.com$/i.test(
    address.trim(),
  );
}

function isZohoTransport(smtpUser?: string): boolean {
  const provider = env("EMAIL_PROVIDER")?.toLowerCase();
  if (provider === "zoho") return true;
  if (provider === "gmail") return false;

  const host = env("SMTP_HOST")?.toLowerCase();
  if (host) {
    return host.includes("zoho.");
  }

  const userDomain = getEmailDomain(smtpUser);
  if (!userDomain) return false;
  if (userDomain === "gmail.com" || userDomain === "googlemail.com") {
    return false;
  }
  return userDomain === BRAND_DOMAIN.toLowerCase();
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
  if (configured === "smtp" || configured === "gmail" || configured === "zoho") {
    return "smtp";
  }

  if (env("RESEND_API_KEY")) return "resend";
  if (hasSmtpCredentials()) return "smtp";

  return "console";
}

export function isEmailDeliveryConfigured(): boolean {
  return resolveEmailProvider() !== "console";
}

function buildFromIdentity(address: string): FromIdentity {
  const mailbox = extractMailbox(address) ?? address.trim();
  // Avoid adding a corporate display name to personal consumer mailboxes,
  // which triggers Gmail's brand-impersonation spam heuristics. For our custom
  // Zoho domain (thetradersgulid.com) we always brand the sender username.
  if (isConsumerMailbox(mailbox)) {
    return {
      address: mailbox,
      header: mailbox,
    };
  }
  const safeDisplayName = BRAND_NAME.replace(/"/g, "");
  return {
    name: safeDisplayName,
    address: mailbox,
    header: `"${safeDisplayName}" <${mailbox}>`,
  };
}

function resolveFromIdentity(provider: EmailProvider): FromIdentity {
  const configuredMailbox = extractMailbox(env("EMAIL_FROM"));

  if (provider === "smtp") {
    const smtpUser = resolveSmtpUser();
    const isZoho = isZohoTransport(smtpUser);

    if (isZoho && smtpUser) {
      const smtpDomain = getEmailDomain(smtpUser);
      const fromDomain = getEmailDomain(configuredMailbox);
      // Zoho requires From to match the authenticated mailbox or an alias on
      // the same custom domain. Ignore stale personal Gmail addresses so we
      // never leak them or hit "553 Relaying disallowed".
      if (
        configuredMailbox &&
        !isConsumerMailbox(configuredMailbox) &&
        fromDomain &&
        (fromDomain === smtpDomain || fromDomain === BRAND_DOMAIN.toLowerCase())
      ) {
        return buildFromIdentity(configuredMailbox);
      }
      return buildFromIdentity(smtpUser);
    }

    if (configuredMailbox) {
      return buildFromIdentity(configuredMailbox);
    }
    if (smtpUser && smtpUser.includes("@")) {
      return buildFromIdentity(smtpUser);
    }
  }

  if (configuredMailbox) {
    return buildFromIdentity(configuredMailbox);
  }

  if (provider === "resend") {
    // Resend's shared test sender works without a verified domain (it can only
    // deliver to the Resend account owner's address until a domain is verified).
    return buildFromIdentity("onboarding@resend.dev");
  }

  return buildFromIdentity(BRAND_EMAILS.web);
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

function getSmtpConfig(): {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  isZoho: boolean;
  isGmail: boolean;
} {
  const user = resolveSmtpUser();
  const isGmail =
    env("EMAIL_PROVIDER")?.toLowerCase() === "gmail" ||
    (!env("SMTP_HOST") &&
      Boolean(
        user?.toLowerCase().endsWith("@gmail.com") ||
          user?.toLowerCase().endsWith("@googlemail.com"),
      ));
  const isZoho = !isGmail && isZohoTransport(user);
  const rawPass = env("SMTP_PASS");
  // Gmail app passwords are often pasted in 4-char space-separated groups.
  const pass = isGmail ? rawPass?.replace(/\s+/g, "") : rawPass;

  const host =
    env("SMTP_HOST") ||
    (isGmail ? "smtp.gmail.com" : isZoho ? "smtp.zoho.com" : undefined);

  if (!host || !user || !pass) {
    throw new EmailDeliveryError(
      isZoho
        ? `Zoho SMTP is selected but SMTP_USER (e.g. ${BRAND_EMAILS.web}) and SMTP_PASS (Zoho App Password) are not configured.`
        : "SMTP is selected but SMTP_HOST, SMTP_USER and SMTP_PASS are not all configured.",
    );
  }

  const defaultPort = isGmail || isZoho ? "465" : "587";
  const port = Number(env("SMTP_PORT") ?? defaultPort);
  const secure = env("SMTP_SECURE")
    ? env("SMTP_SECURE") === "true"
    : port === 465;

  return { host, port, secure, user, pass, isZoho, isGmail };
}

function formatSmtpError(error: unknown, isZoho: boolean): string {
  const base = error instanceof Error ? error.message : String(error);
  if (!isZoho) return `SMTP delivery failed: ${base}`;

  const lower = base.toLowerCase();
  if (lower.includes("535") || lower.includes("authentication")) {
    return (
      `Zoho SMTP delivery failed: ${base}. ` +
      "Verify SMTP_USER matches your Zoho mailbox, use a Zoho App-Specific Password if 2FA is enabled, " +
      "and confirm your Zoho plan enables external SMTP access (paid Mail Lite/Workplace plans)."
    );
  }
  if (lower.includes("553") || lower.includes("relaying")) {
    return (
      `Zoho SMTP delivery failed: ${base}. ` +
      `Ensure EMAIL_FROM matches SMTP_USER or an approved alias on ${BRAND_DOMAIN}.`
    );
  }
  return `Zoho SMTP delivery failed: ${base}`;
}

async function getSmtpTransporter(): Promise<{
  transporter: nodemailer.Transporter;
  isZoho: boolean;
}> {
  const { host, port, secure, user, pass, isZoho } = getSmtpConfig();

  const key = `${host}:${port}:${secure}:${user}`;
  if (cachedTransporter && cachedTransporterKey === key) {
    return { transporter: cachedTransporter, isZoho };
  }

  const connectHost = await resolveIpv4Host(host);

  cachedTransporter = nodemailer.createTransport({
    name: BRAND_DOMAIN,
    host: connectHost,
    port,
    secure,
    ...(secure ? {} : { requireTLS: true }),
    tls: { servername: host, minVersion: "TLSv1.2" },
    auth: { user, pass },
    dnsTimeout: 5_000,
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  cachedTransporterKey = key;
  return { transporter: cachedTransporter, isZoho };
}

export async function sendOtpEmail({
  to,
  name,
  code,
}: SendOtpEmailParams): Promise<void> {
  const provider = resolveEmailProvider();
  const fromIdentity = resolveFromIdentity(provider);
  const replyTo = env("EMAIL_REPLY_TO") || BRAND_EMAILS.support;
  const subject = `${code} is your ${BRAND_NAME} verification code`;
  const html = buildOtpHtml(name, code);
  const text = buildOtpText(name, code);
  const headers: Record<string, string> = {
    "Auto-Submitted": "auto-generated",
    "X-Auto-Response-Suppress": "All",
    "X-Entity-Ref-ID": crypto.randomUUID(),
  };

  if (provider === "resend") {
    const apiKey = env("RESEND_API_KEY");
    if (!apiKey) {
      throw new EmailDeliveryError(
        "EMAIL_PROVIDER=resend but RESEND_API_KEY is not configured.",
      );
    }
    logGeneratedOtpToTerminal({
      to,
      code,
      provider,
      from: fromIdentity.header,
    });
    const resend = new Resend(apiKey);
    const result = await resend.emails
      .send({
        from: fromIdentity.header,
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
      throw new EmailDeliveryError(
        `Resend rejected the email: ${result.error.message}`,
      );
    }
    if (shouldLogOtpToTerminal()) {
      console.info(
        `[otp] Verification email sent to ${to} via resend (id: ${result.data?.id ?? "n/a"})`,
      );
    }
    return;
  }

  if (provider === "smtp") {
    const { transporter, isZoho } = await getSmtpTransporter();
    logGeneratedOtpToTerminal({
      to,
      code,
      provider,
      from: fromIdentity.header,
    });
    try {
      const info = await transporter.sendMail({
        from: fromIdentity.name
          ? { name: fromIdentity.name, address: fromIdentity.address }
          : fromIdentity.address,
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
          `[otp] Verification email sent to ${to} via ${isZoho ? "zoho-smtp" : "smtp"} (messageId: ${info.messageId ?? "n/a"})`,
        );
      }
    } catch (error) {
      cachedTransporter = null;
      throw new EmailDeliveryError(formatSmtpError(error, isZoho));
    }
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new EmailDeliveryError(
      "No email provider configured. Set Zoho SMTP credentials (EMAIL_PROVIDER=zoho, SMTP_USER, SMTP_PASS) or RESEND_API_KEY (see .env.example).",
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
      ` Configure EMAIL_PROVIDER="zoho" with SMTP_USER & SMTP_PASS in .env to send real emails.`,
      "===================================================================",
      "",
    ].join("\n"),
  );
}

export interface SendPaymentReceiptParams {
  to: string;
  name: string;
  reference: string;
  itemTitle: string;
  amountFormatted: string;
  provider: string;
  receiptCode: string;
  paidAt: string;
}

function buildPaymentReceiptHtml(params: SendPaymentReceiptParams): string {
  const safeName = escapeHtml(params.name.trim() || "Trader");
  const safeBrand = escapeHtml(BRAND_NAME);
  const safeDomain = escapeHtml(BRAND_DOMAIN);
  const safeSupport = escapeHtml(BRAND_EMAILS.support);
  const safeRef = escapeHtml(params.reference);
  const safeTitle = escapeHtml(params.itemTitle);
  const safeAmount = escapeHtml(params.amountFormatted);
  const safeProvider = escapeHtml(params.provider);
  const safeReceipt = escapeHtml(params.receiptCode);
  const safeDate = escapeHtml(
    new Date(params.paidAt).toUTCString(),
  );
  const { primary, secondary } = getTrademarkWordmarkParts(BRAND_NAME);
  const year = new Date().getUTCFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payment Receipt ${safeRef}</title></head>
<body style="margin:0;padding:0;background-color:#091B1F;color:#E8F1EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#091B1F;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:540px;width:100%;background-color:#12262D;border:1px solid #213E47;border-radius:12px;overflow:hidden;">
          <tr><td style="height:3px;background-color:#22B582;background-image:linear-gradient(90deg,#22B582 0%,#3CD79D 50%,#22B582 100%);">&nbsp;</td></tr>
          <tr>
            <td style="padding:24px 32px 18px;border-bottom:1px solid #1C353D;">
              <span style="font-size:15px;font-weight:800;letter-spacing:0.04em;color:#FFFFFF;">${escapeHtml(primary)}</span>
              <span style="font-size:15px;font-weight:500;letter-spacing:0.04em;color:#E8F1EE;">&nbsp;${escapeHtml(secondary)}</span>
              <sup style="font-size:8px;color:#A9C4BE;">&nbsp;TM</sup>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#3CD79D;">Payment Verified</p>
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:800;color:#E8F1EE;">Your receipt from ${safeBrand}</h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#A9C4BE;">Hi <strong style="color:#E8F1EE;">${safeName}</strong>, thank you for your purchase. Your access has been unlocked and recorded on your account.</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#091B1F;border:1px solid #2A5B52;border-radius:10px;padding:16px 20px;">
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Item</td><td align="right" style="padding:6px 0;font-size:13px;font-weight:600;color:#E8F1EE;">${safeTitle}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Amount Paid</td><td align="right" style="padding:6px 0;font-size:14px;font-weight:700;color:#3CD79D;">${safeAmount}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Reference</td><td align="right" style="padding:6px 0;font-size:13px;font-family:monospace;color:#E8F1EE;">${safeRef}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Provider</td><td align="right" style="padding:6px 0;font-size:13px;color:#E8F1EE;">${safeProvider}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Receipt Code</td><td align="right" style="padding:6px 0;font-size:13px;font-family:monospace;color:#E8F1EE;">${safeReceipt}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#84A3A0;">Verified At</td><td align="right" style="padding:6px 0;font-size:12px;color:#A9C4BE;">${safeDate}</td></tr>
              </table>
              <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#84A3A0;">Keep this email for your records. Questions about billing? Reply or write to <a href="mailto:${safeSupport}" style="color:#3CD79D;text-decoration:none;">${safeSupport}</a>.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background-color:#0B1E23;border-top:1px solid #1C353D;font-size:11px;color:#688885;">
              ${safeBrand} &middot; ${safeDomain} &middot; Trading education only, not financial advice. &copy; ${year} ${safeBrand}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendPaymentReceiptEmail(
  params: SendPaymentReceiptParams,
): Promise<void> {
  const provider = resolveEmailProvider();
  if (provider === "console") {
    console.info(
      `[payments/receipt] DEV MODE receipt for ${params.to} | ${params.reference} | ${params.amountFormatted}`,
    );
    return;
  }

  const fromIdentity = resolveFromIdentity(provider);
  const replyTo = env("EMAIL_REPLY_TO") || BRAND_EMAILS.support;
  const subject = `Receipt ${params.reference} — ${BRAND_NAME}`;
  const html = buildPaymentReceiptHtml(params);
  const text = [
    `${BRAND_TRADEMARK_UPPER}™ — PAYMENT RECEIPT`,
    "",
    `Hi ${params.name || "Trader"},`,
    `Your payment has been verified and your access is unlocked.`,
    "",
    `Item: ${params.itemTitle}`,
    `Amount Paid: ${params.amountFormatted}`,
    `Reference: ${params.reference}`,
    `Provider: ${params.provider}`,
    `Receipt Code: ${params.receiptCode}`,
    `Verified At: ${new Date(params.paidAt).toUTCString()}`,
    "",
    `Billing support: ${BRAND_EMAILS.support}`,
  ].join("\n");

  const headers: Record<string, string> = {
    "Auto-Submitted": "auto-generated",
    "X-Auto-Response-Suppress": "All",
    "X-Entity-Ref-ID": crypto.randomUUID(),
  };

  if (provider === "resend") {
    const apiKey = env("RESEND_API_KEY");
    if (!apiKey) return;
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: fromIdentity.header,
      to: params.to,
      subject,
      html,
      text,
      headers,
      ...(replyTo ? { replyTo } : {}),
    });
    return;
  }

  const { transporter } = await getSmtpTransporter();
  await transporter.sendMail({
    from: fromIdentity.name
      ? { name: fromIdentity.name, address: fromIdentity.address }
      : fromIdentity.address,
    to: params.to,
    subject,
    html,
    text,
    headers,
    ...(replyTo ? { replyTo } : {}),
  });
}
