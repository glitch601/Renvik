"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { dispatchNavigationStart } from "@/components/system-loader";

type LoginStep = "credentials" | "enroll" | "verify" | "recovery_codes";

export function AdminLoginForm({ brandName }: { brandName: string }) {
  const router = useRouter();
  const [step, setStep] = useState<LoginStep>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [challengeToken, setChallengeToken] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [otpauthUri, setOtpauthUri] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetToCredentials(notice = "") {
    setStep("credentials");
    setChallengeToken("");
    setManualKey("");
    setOtpauthUri("");
    setTotpCode("");
    setPassword("");
    setStatusMessage(notice);
  }

  async function handleCredentialsSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setStatusMessage("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setStatusMessage("Please enter your administrator email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        requiresTwoFactor?: boolean;
        mode?: "enroll" | "verify";
        challengeToken?: string;
        manualKey?: string;
        otpauthUri?: string;
        redirectTo?: string;
        message?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatusMessage(
          data?.message || "Invalid administrator email or password.",
        );
        return;
      }

      if (data.requiresTwoFactor && data.challengeToken) {
        setChallengeToken(data.challengeToken);
        setPassword("");
        setTotpCode("");
        if (data.mode === "enroll") {
          setManualKey(data.manualKey || "");
          setOtpauthUri(data.otpauthUri || "");
          setStep("enroll");
        } else {
          setStep("verify");
        }
        setStatusMessage(data.message || "");
        return;
      }

      dispatchNavigationStart();
      router.push(data.redirectTo || "/admin");
      router.refresh();
    } catch {
      setStatusMessage("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleTwoFactorSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setStatusMessage("");

    const trimmedCode = totpCode.trim();
    if (trimmedCode.length < 6) {
      setStatusMessage(
        "Please enter your 6-digit authenticator code (or recovery code).",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeToken,
          code: trimmedCode,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        expired?: boolean;
        redirectTo?: string;
        recoveryCodes?: string[];
        message?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.expired) {
          resetToCredentials(
            data.message || "Your 2FA session expired. Please sign in again.",
          );
          return;
        }
        setStatusMessage(
          data?.message || "Invalid authenticator or recovery code.",
        );
        return;
      }

      if (data.recoveryCodes && data.recoveryCodes.length > 0) {
        setRecoveryCodes(data.recoveryCodes);
        setStep("recovery_codes");
        setStatusMessage(
          data.message ||
            "Save your single-use recovery codes before opening the Admin Console.",
        );
        return;
      }

      dispatchNavigationStart();
      router.push(data.redirectTo || "/admin");
      router.refresh();
    } catch {
      setStatusMessage("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCopySecret() {
    if (!manualKey) return;
    void navigator.clipboard
      .writeText(manualKey.replace(/\s+/g, ""))
      .then(() => {
        setCopiedSecret(true);
        window.setTimeout(() => setCopiedSecret(false), 2000);
      });
  }

  function handleCopyRecoveryCodes() {
    if (recoveryCodes.length === 0) return;
    void navigator.clipboard.writeText(recoveryCodes.join("\n")).then(() => {
      setCopiedRecovery(true);
      window.setTimeout(() => setCopiedRecovery(false), 2000);
    });
  }

  return (
    <section
      aria-label="Administrator sign in"
      className="glass-card w-full max-w-[460px] p-6 sm:p-8"
    >
      <div className="mb-3 flex justify-center">
        <BrandLogo size="sm" />
      </div>

      <div className="mb-2 flex justify-center">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold tracking-[0.18em] uppercase"
          style={{
            backgroundColor: "rgba(14, 165, 233, 0.14)",
            border: "1px solid var(--line)",
            color: "var(--label)",
          }}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Admin Control Portal
        </span>
      </div>

      {step === "credentials" ? (
        <>
          <h1
            className="font-editorial mt-2 mb-0 text-center text-[22px] font-semibold tracking-[-0.02em]"
            style={{ color: "var(--text)" }}
          >
            Administrator Sign In
          </h1>
          <p
            className="mt-1.5 mb-0 text-center text-[13px] leading-[1.5]"
            style={{ color: "var(--muted)" }}
          >
            Sign in with password and mandatory 2FA to manage {brandName}{" "}
            communities, events, courses, users, and billing controls.
          </p>

          <form
            onSubmit={handleCredentialsSubmit}
            className="mt-5 space-y-3.5"
            noValidate
          >
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  placeholder="info@thetradersgulid.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field-input pr-3.5 pl-10"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input pr-11 pl-10"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent"
                  style={{ color: "var(--muted)" }}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary mt-1 h-11 w-full text-[14px]"
            >
              {isSubmitting ? "Verifying Credentials..." : "Continue to 2FA"}
            </button>

            {statusMessage ? (
              <p
                role="status"
                aria-live="polite"
                className="m-0 text-center text-[12.5px] font-medium"
                style={{ color: "var(--status)" }}
              >
                {statusMessage}
              </p>
            ) : null}
          </form>
        </>
      ) : null}

      {step === "enroll" || step === "verify" ? (
        <>
          <h1
            className="font-editorial mt-2 mb-0 text-center text-[22px] font-semibold tracking-[-0.02em]"
            style={{ color: "var(--text)" }}
          >
            {step === "enroll"
              ? "Set Up Administrator 2FA"
              : "Two-Factor Verification"}
          </h1>
          <p
            className="mt-1.5 mb-0 text-center text-[13px] leading-[1.5]"
            style={{ color: "var(--muted)" }}
          >
            {step === "enroll"
              ? "Add the secret key below to Google Authenticator, 1Password, Authy, or Apple Passwords, then enter the 6-digit code."
              : "Enter the 6-digit code from your authenticator app, or enter one of your 12-character recovery codes."}
          </p>

          {step === "enroll" && manualKey ? (
            <div
              className="mt-4 space-y-2.5 rounded-xl p-3.5 text-[12.5px]"
              style={{
                backgroundColor: "var(--input)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-semibold"
                  style={{ color: "var(--muted)" }}
                >
                  Authenticator Setup Key
                </span>
                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="btn-secondary h-7 px-2.5 text-[11.5px]"
                >
                  {copiedSecret ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Key</span>
                    </>
                  )}
                </button>
              </div>
              <p
                className="m-0 font-mono text-[13.5px] font-bold tracking-[0.06em] break-all"
                style={{ color: "var(--label)" }}
              >
                {manualKey}
              </p>
              {otpauthUri ? (
                <a
                  href={otpauthUri}
                  className="inline-block text-[12px] font-semibold no-underline hover:underline"
                  style={{ color: "var(--text)" }}
                >
                  Open directly in password manager / authenticator app &rarr;
                </a>
              ) : null}
            </div>
          ) : null}

          <form
            onSubmit={handleTwoFactorSubmit}
            className="mt-4 space-y-3.5"
            noValidate
          >
            <div>
              <label
                htmlFor="admin-totp-code"
                className="mb-1.5 block text-[12.5px] font-semibold"
                style={{ color: "var(--text)" }}
              >
                {step === "enroll"
                  ? "6-Digit Authenticator Code"
                  : "6-Digit Code or Recovery Code"}
              </label>
              <div className="relative">
                <KeyRound
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />
                <input
                  id="admin-totp-code"
                  name="code"
                  type="text"
                  inputMode={step === "enroll" ? "numeric" : "text"}
                  autoComplete="one-time-code"
                  required
                  placeholder={
                    step === "enroll" ? "123456" : "123456 or XXXX-XXXX-XXXX"
                  }
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  className="field-input pr-3.5 pl-10 font-mono tracking-[0.08em]"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary mt-1 h-11 w-full text-[14px]"
            >
              {isSubmitting
                ? "Verifying 2FA..."
                : step === "enroll"
                  ? "Activate 2FA & Sign In"
                  : "Verify & Open Admin Console"}
            </button>

            <button
              type="button"
              onClick={() => resetToCredentials()}
              disabled={isSubmitting}
              className="btn-secondary h-9 w-full text-[12.5px]"
            >
              Back to password sign-in
            </button>

            {statusMessage ? (
              <p
                role="status"
                aria-live="polite"
                className="m-0 text-center text-[12.5px] font-medium"
                style={{ color: "var(--status)" }}
              >
                {statusMessage}
              </p>
            ) : null}
          </form>
        </>
      ) : null}

      {step === "recovery_codes" ? (
        <div className="mt-4 space-y-4">
          <h1
            className="font-editorial m-0 text-center text-[21px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            Save Your Recovery Codes
          </h1>
          <p
            className="m-0 text-center text-[12.5px] leading-[1.55]"
            style={{ color: "var(--muted)" }}
          >
            Each code can be used once if you lose access to your authenticator
            device. Store them in an offline password vault — they will not be
            shown again.
          </p>

          <div
            className="grid grid-cols-2 gap-2 rounded-xl p-3.5 font-mono text-[12.5px] font-bold"
            style={{
              backgroundColor: "var(--input)",
              border: "1px solid var(--line)",
              color: "var(--label)",
            }}
          >
            {recoveryCodes.map((code) => (
              <div key={code} className="text-center">
                {code}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleCopyRecoveryCodes}
              className="btn-secondary h-10 w-full text-[13px]"
            >
              {copiedRecovery ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Recovery Codes Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy All Recovery Codes</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                dispatchNavigationStart();
                router.push("/admin");
                router.refresh();
              }}
              className="btn-primary h-11 w-full text-[14px]"
            >
              I Have Saved My Codes — Open Admin Console
            </button>
          </div>
        </div>
      ) : null}

      <div
        className="mt-5 flex items-center justify-between gap-2 pt-4 text-[12.5px]"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium no-underline hover:underline"
          style={{ color: "var(--muted)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Academy
        </Link>
        <Link
          href="/auth#signin"
          className="font-semibold no-underline hover:underline"
          style={{ color: "var(--label)" }}
        >
          Student Sign In
        </Link>
      </div>
    </section>
  );
}
