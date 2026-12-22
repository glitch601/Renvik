"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { dispatchNavigationStart } from "@/components/system-loader";

interface OtpFormProps {
  email: string;
  initialCooldownSeconds?: number;
  initialMessage?: string;
  onChangeEmail: () => void;
}

const CODE_LENGTH = 6;

export function OtpForm({
  email,
  initialCooldownSeconds = 60,
  initialMessage = "",
  onChangeEmail,
}: OtpFormProps) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(() =>
    Array(CODE_LENGTH).fill(""),
  );
  const [statusMessage, setStatusMessage] = useState<string>(initialMessage);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialCooldownSeconds);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  function handleDigitChange(index: number, rawValue: string) {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      applyPastedDigits(cleaned, index);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function applyPastedDigits(rawText: string, startIndex = 0) {
    const onlyDigits = rawText.replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!onlyDigits) return;

    const baseIndex = onlyDigits.length === CODE_LENGTH ? 0 : startIndex;
    setDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < onlyDigits.length; i += 1) {
        const target = baseIndex + i;
        if (target < CODE_LENGTH) {
          next[target] = onlyDigits[i] ?? "";
        }
      }
      return next;
    });

    const nextFocusIndex = Math.min(
      CODE_LENGTH - 1,
      baseIndex + onlyDigits.length - 1,
    );
    inputRefs.current[nextFocusIndex]?.focus();
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace") {
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        event.preventDefault();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        inputRefs.current[index - 1]?.focus();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    applyPastedDigits(pasted, index);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = digits.join("");
    if (code.length !== CODE_LENGTH) {
      setStatusMessage("Please enter all 6 digits from your email.");
      const firstEmpty = digits.findIndex((d) => !d);
      inputRefs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return;
    }

    setIsVerifying(true);
    setStatusMessage("");

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        redirectTo?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatusMessage(
          data?.message ||
            "That verification code could not be verified. Please try again.",
        );
        return;
      }

      setStatusMessage("Email verified! Redirecting to your dashboard...");
      dispatchNavigationStart();
      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setStatusMessage(
        "Unable to reach the verification service. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || isResending) return;

    setIsResending(true);
    setStatusMessage("");

    try {
      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const retryHeader = Number(response.headers.get("Retry-After"));
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        cooldownSeconds?: number;
        message?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        if (response.status === 429 && Number.isFinite(retryHeader) && retryHeader > 0) {
          setCooldown(retryHeader);
        } else if (response.status === 502) {
          setCooldown(0);
        }
        setStatusMessage(
          data?.message || "Please wait before requesting another code.",
        );
        return;
      }

      setDigits(Array(CODE_LENGTH).fill(""));
      setCooldown(data.cooldownSeconds ?? 60);
      setStatusMessage(
        data.message || "A fresh 6-digit verification code has been sent.",
      );
      inputRefs.current[0]?.focus();
    } catch {
      setStatusMessage("Could not resend the code. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div>
      <p
        className="m-0 text-center text-[11px] font-semibold tracking-[0.18em] uppercase"
        style={{ color: "var(--label)" }}
      >
        Verification
      </p>
      <h1
        className="font-editorial mt-2 mb-0 text-center text-[21px] font-semibold tracking-[-0.02em]"
        style={{ color: "var(--text)" }}
      >
        Check Your Email
      </h1>
      <p
        className="mt-1.5 mb-0 text-center text-[13px] leading-[1.45]"
        style={{ color: "var(--muted)" }}
      >
        We sent a 6-digit code to{" "}
        <span className="font-medium break-all" style={{ color: "var(--text)" }}>
          {email}
        </span>
        . It expires in 10 minutes.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">6-digit email verification code</legend>
          <div className="flex items-center justify-center gap-2">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Verification code digit ${index + 1} of ${CODE_LENGTH}`}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={(e) => handlePaste(index, e)}
                onFocus={(e) => e.currentTarget.select()}
                className="otp-box"
                disabled={isVerifying}
              />
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={isVerifying}
          className="btn-primary h-[44px] w-full text-[14px]"
        >
          {isVerifying ? "Verifying..." : "Verify Email"}
        </button>

        <p
          role="status"
          aria-live="polite"
          className="m-0 min-h-[20px] text-center text-[13px] font-medium"
          style={{ color: "var(--status)" }}
        >
          {statusMessage}
        </p>
      </form>

      <div
        className="mt-4 flex flex-col items-center gap-2 pt-4 text-center text-[13px]"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || isResending}
          className="border-0 bg-transparent p-0 text-[13px] font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          style={{ color: cooldown > 0 ? "var(--muted)" : "var(--label)" }}
        >
          {isResending
            ? "Sending code..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </button>

        <button
          type="button"
          onClick={onChangeEmail}
          className="border-0 bg-transparent p-0 text-[12.5px] font-medium cursor-pointer underline-offset-2 hover:underline"
          style={{ color: "var(--muted)" }}
        >
          Use a different email address
        </button>
      </div>
    </div>
  );
}
