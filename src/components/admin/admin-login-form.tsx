"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { dispatchNavigationStart } from "@/components/system-loader";

export function AdminLoginForm({ brandName }: { brandName: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
        redirectTo?: string;
        message?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatusMessage(
          data?.message || "Invalid administrator email or password.",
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

  return (
    <section
      aria-label="Administrator sign in"
      className="glass-card w-full max-w-[440px] p-6 sm:p-8"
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
        Sign in to manage {brandName} Telegram communities, trading events,
        courses, users, and client dashboard controls.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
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
          {isSubmitting ? "Verifying Admin Access..." : "Sign In to Admin Console"}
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
