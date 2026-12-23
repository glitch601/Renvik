"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import {
  AUTH_MODE_EVENT,
  type AuthModeEventDetail,
} from "@/components/site-header";
import { dispatchNavigationStart } from "@/components/system-loader";
import { BrandLogo } from "@/components/brand-logo";
import { OtpForm } from "@/components/otp-form";
import {
  CLIENT_RETURN_TO_COOKIE,
  deleteClientCookie,
  readClientCookie,
} from "@/lib/client-cookies";

type AuthMode = "signup" | "signin";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email is already linked to another sign-in method. Sign in with your email and password.",
  AccessDenied: "Google sign-in was cancelled or not allowed. Please try again.",
  Configuration:
    "Google sign-in is not configured correctly on the server. Please use email sign-in for now.",
  Verification: "That sign-in link is no longer valid. Please try again.",
  OAuthCallbackError: "Google sign-in did not complete. Please try again.",
  OAuthSignin: "Could not start Google sign-in. Please try again.",
  Callback: "Google sign-in did not complete. Please try again.",
};

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.32A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.32v-3.1H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.42l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.58l4 3.1c.94-2.83 3.58-4.93 6.7-4.93Z"
      />
    </svg>
  );
}

export function AuthCard({
  googleEnabled,
  initialError,
}: {
  googleEnabled: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(
    initialError ? "signin" : "signup",
  );
  const [step, setStep] = useState<"form" | "otp">("form");
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(60);
  const [otpNotice, setOtpNotice] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [statusMessage, setStatusMessage] = useState(() =>
    initialError
      ? OAUTH_ERROR_MESSAGES[initialError] ||
        "Sign-in failed. Please try again or use another method."
      : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const termsCheckboxRef = useRef<HTMLInputElement | null>(null);

  const focusPrimaryField = useCallback((targetMode: AuthMode) => {
    window.requestAnimationFrame(() => {
      if (targetMode === "signup") {
        nameInputRef.current?.focus();
      } else {
        emailInputRef.current?.focus();
      }
    });
  }, []);

  const switchMode = useCallback(
    (nextMode: AuthMode, shouldFocus = false) => {
      setStep("form");
      setMode(nextMode);
      setStatusMessage("");
      const nextHash = nextMode === "signin" ? "#signin" : "#signup";
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, "", nextHash);
      }
      if (shouldFocus) {
        focusPrimaryField(nextMode);
      }
    },
    [focusPrimaryField],
  );

  // Sync mode from URL hash (#signin / #signup) and header CTA events
  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#signin") {
        setStep("form");
        setMode("signin");
        setStatusMessage("");
      } else if (window.location.hash === "#signup") {
        setStep("form");
        setMode("signup");
        setStatusMessage("");
      }
    };

    syncFromHash();

    // Clean Auth.js error params (e.g. /auth?error=...) from the URL; the
    // message itself is passed in from the server via `initialError`.
    const params = new URLSearchParams(window.location.search);
    if (params.has("error")) {
      params.delete("error");
      params.delete("code");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}#signin`,
      );
    }

    const handleHeaderEvent = (event: Event) => {
      const custom = event as CustomEvent<AuthModeEventDetail>;
      if (custom.detail?.mode === "signin" || custom.detail?.mode === "signup") {
        switchMode(custom.detail.mode, Boolean(custom.detail.focus));
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener(AUTH_MODE_EVENT, handleHeaderEvent);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener(AUTH_MODE_EVENT, handleHeaderEvent);
    };
  }, [switchMode]);

  function validateTermsAccepted(): boolean {
    if (!acceptTerms) {
      setStatusMessage(
        "Please accept the Terms, Privacy Policy and Risk Disclaimer to continue.",
      );
      termsCheckboxRef.current?.focus();
      return false;
    }
    return true;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage("");

    if (!validateTermsAccepted()) {
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();

    if (mode === "signup") {
      const trimmedName = name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 80) {
        setStatusMessage("Please enter your full name (2 to 80 characters).");
        nameInputRef.current?.focus();
        return;
      }
      if (!trimmedEmail || !trimmedEmail.includes("@")) {
        setStatusMessage("Please enter a valid email address.");
        emailInputRef.current?.focus();
        return;
      }
      if (
        password.length < 10 ||
        !/[A-Za-z]/.test(password) ||
        !/[0-9]/.test(password)
      ) {
        setStatusMessage(
          "Password must be at least 10 characters, with a letter and a number.",
        );
        return;
      }

      setIsSubmitting(true);
      try {
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            password,
            acceptTerms: true,
          }),
        });

        const data = (await response.json().catch(() => null)) as {
          ok?: boolean;
          email?: string;
          cooldownSeconds?: number;
          message?: string;
        } | null;

        if (!response.ok || !data?.ok) {
          setStatusMessage(
            data?.message ||
              "Could not create your account right now. Please try again.",
          );
          return;
        }

        setPendingEmail(data.email || trimmedEmail);
        setOtpCooldown(data.cooldownSeconds ?? 60);
        setOtpNotice(data.message || "");
        setPassword("");
        setStep("otp");
      } catch {
        setStatusMessage(
          "Unable to reach the server. Please check your connection and try again.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Sign-in flow
    if (!trimmedEmail || !password) {
      setStatusMessage("Invalid email or password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          acceptTerms: true,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        redirectTo?: string;
        message?: string;
        needsVerification?: boolean;
        requiresAdminPortal?: boolean;
        email?: string;
        cooldownSeconds?: number;
      } | null;

      if (data?.requiresAdminPortal) {
        dispatchNavigationStart();
        router.push(data.redirectTo || "/admin/login");
        return;
      }

      if (data?.needsVerification) {
        setPendingEmail(data.email || trimmedEmail);
        setOtpCooldown(data.cooldownSeconds ?? 60);
        setOtpNotice(data.message || "");
        setPassword("");
        setStep("otp");
        return;
      }

      if (!response.ok || !data?.ok) {
        setStatusMessage(data?.message || "Invalid email or password.");
        return;
      }

      dispatchNavigationStart();
      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setStatusMessage("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleContinue() {
    setStatusMessage("");
    if (!validateTermsAccepted()) {
      return;
    }

    if (!googleEnabled) {
      setStatusMessage(
        "Google sign-in is not configured in this environment yet. Use email registration above.",
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      const intentRes = await fetch("/api/auth/terms-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acceptTerms: true }),
      });

      if (!intentRes.ok) {
        setStatusMessage(
          "Please accept the Terms, Privacy Policy and Risk Disclaimer to continue.",
        );
        setIsGoogleLoading(false);
        return;
      }

      const rawReturnTo = readClientCookie(CLIENT_RETURN_TO_COOKIE);
      const safeReturnTo =
        rawReturnTo &&
        ["/classes", "/dashboard", "/events", "/programs"].some((prefix) =>
          rawReturnTo.startsWith(prefix),
        )
          ? rawReturnTo
          : "/dashboard";
      if (rawReturnTo) {
        deleteClientCookie(CLIENT_RETURN_TO_COOKIE);
      }

      await signIn("google", { redirectTo: safeReturnTo });
    } catch {
      setStatusMessage("Could not start Google sign-in. Please try again.");
      setIsGoogleLoading(false);
    }
  }

  const isSignUp = mode === "signup";

  return (
    <section
      aria-label={
        step === "otp"
          ? "Email verification"
          : isSignUp
            ? "Account registration"
            : "Account sign in"
      }
      className="auth-card-shell glass-card max-h-full w-full max-w-[468px] px-5 py-4 sm:px-7 sm:py-5"
    >
      {step === "otp" ? (
        <OtpForm
          email={pendingEmail}
          initialCooldownSeconds={otpCooldown}
          initialMessage={otpNotice}
          onChangeEmail={() => {
            setStep("form");
            setStatusMessage("");
            focusPrimaryField(mode);
          }}
        />
      ) : (
        <>
          <div className="auth-card-logo mb-2 flex justify-center">
            <BrandLogo size="xs" />
          </div>
          <p
            className="m-0 text-center text-[10.5px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: "var(--label)" }}
          >
            {isSignUp ? "Registration" : "Authentication"}
          </p>

          <h1
            className="font-editorial mt-1 mb-0 text-center text-[19px] font-semibold tracking-[-0.02em] sm:text-[20px]"
            style={{ color: "var(--text)" }}
          >
            {isSignUp ? "Create Your Account" : "Sign In to Your Account"}
          </h1>

          <p
            className="mt-1 mb-0 text-center text-[12.5px] leading-[1.4]"
            style={{ color: "var(--muted)" }}
          >
            {isSignUp
              ? "Join free to access classes, events and programs."
              : "Enter your credentials to continue your classes."}
          </p>

          <form onSubmit={handleSubmit} className="auth-card-form mt-3.5 space-y-2.5" noValidate>
            {isSignUp ? (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1 block text-[12.5px] font-medium"
                  style={{ color: "var(--text)" }}
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--muted)" }}
                  />
                  <input
                    ref={nameInputRef}
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    placeholder="e.g. Amina Wanjiku"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="field-input field-input-compact pr-3.5 pl-10"
                    disabled={isSubmitting || isGoogleLoading}
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-[12.5px] font-medium"
                style={{ color: "var(--text)" }}
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />
                <input
                  ref={emailInputRef}
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={120}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field-input field-input-compact pr-3.5 pl-10"
                  disabled={isSubmitting || isGoogleLoading}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="block text-[12.5px] font-medium"
                  style={{ color: "var(--text)" }}
                >
                  Password
                </label>
                {!isSignUp ? (
                  <Link
                    href="/help#forgot-password"
                    className="text-[12px] font-medium no-underline hover:underline"
                    style={{ color: "var(--label)" }}
                  >
                    Forgot password?
                  </Link>
                ) : null}
              </div>

              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted)" }}
                />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  maxLength={128}
                  placeholder="Enter your password"
                  aria-describedby={isSignUp ? "password-hint" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input field-input-compact pr-11 pl-10"
                  disabled={isSubmitting || isGoogleLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border-0 bg-transparent cursor-pointer"
                  style={{ color: "var(--muted)" }}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {isSignUp ? (
                <p
                  id="password-hint"
                  className="mt-1 mb-0 text-[11.5px] leading-[1.35]"
                  style={{ color: "var(--muted)" }}
                >
                  At least 10 characters, with a letter and a number.
                </p>
              ) : null}
            </div>

            <div className="flex items-start gap-2 pt-0.5">
              <input
                ref={termsCheckboxRef}
                id="auth-terms"
                name="acceptTerms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => {
                  setAcceptTerms(e.target.checked);
                  if (e.target.checked && statusMessage.includes("Terms")) {
                    setStatusMessage("");
                  }
                }}
                required
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border accent-[var(--p2)] cursor-pointer"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--input)",
                }}
              />
              <label
                htmlFor="auth-terms"
                className="text-[12px] leading-[1.35] cursor-pointer"
                style={{ color: "var(--muted)" }}
              >
                I accept the{" "}
                <Link
                  href="/terms"
                  className="font-medium underline underline-offset-2"
                  style={{ color: "var(--label)" }}
                >
                  Terms
                </Link>
                ,{" "}
                <Link
                  href="/privacy"
                  className="font-medium underline underline-offset-2"
                  style={{ color: "var(--label)" }}
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/disclaimer"
                  className="font-medium underline underline-offset-2"
                  style={{ color: "var(--label)" }}
                >
                  Risk Disclaimer
                </Link>
                . I understand this is education only, not financial advice.
              </label>
            </div>

            <div className="space-y-1.5 pt-0.5">
              <button
                type="submit"
                disabled={isSubmitting || isGoogleLoading}
                className="auth-card-btn btn-primary h-[40px] w-full text-[13.5px]"
              >
                {isSubmitting
                  ? isSignUp
                    ? "Creating Account..."
                    : "Signing In..."
                  : isSignUp
                    ? "Create Account"
                    : "Sign In"}
              </button>

              {statusMessage ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="m-0 text-center text-[12px] font-medium leading-[1.35]"
                  style={{ color: "var(--status)" }}
                >
                  {statusMessage}
                </p>
              ) : null}
            </div>
          </form>

          {/* Divider */}
          <div className="auth-card-divider my-2.5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px flex-1"
              style={{ backgroundColor: "var(--line)" }}
            />
            <span className="text-[11.5px]" style={{ color: "var(--muted)" }}>
              or
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1"
              style={{ backgroundColor: "var(--line)" }}
            />
          </div>

          <button
            type="button"
            onClick={handleGoogleContinue}
            disabled={isSubmitting || isGoogleLoading}
            className="auth-card-btn btn-secondary h-[40px] w-full text-[13.5px]"
          >
            <GoogleIcon />
            <span>
              {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </button>

          {/* Footer toggle */}
          <div
            className="auth-card-footer mt-3 pt-2.5 text-center text-[12.5px]"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <span style={{ color: "var(--muted)" }}>
              {isSignUp
                ? "Already have an account?"
                : "Don't have an account?"}{" "}
            </span>
            <button
              type="button"
              onClick={() => switchMode(isSignUp ? "signin" : "signup", true)}
              className="border-0 bg-transparent p-0 text-[12.5px] font-semibold cursor-pointer hover:underline"
              style={{ color: "var(--label)" }}
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </div>

          <p
            className="mt-2 mb-0 text-center text-[11px] leading-[1.35]"
            style={{ color: "var(--muted)" }}
          >
            Trading carries a high risk of loss. Never trade money you cannot
            afford to lose.
          </p>
        </>
      )}
    </section>
  );
}
