"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export function TermsGateModal({ termsVersion }: { termsVersion: string }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleAccept(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checked) {
      setStatus(
        "Please accept the Terms, Privacy Policy and Risk Disclaimer to continue.",
      );
      return;
    }

    setIsSaving(true);
    setStatus("");

    try {
      const response = await fetch("/api/auth/accept-terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acceptTerms: true }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatus(
          data?.message || "Could not save your acceptance. Please try again.",
        );
        return;
      }

      router.refresh();
    } catch {
      setStatus("Unable to reach the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: "rgba(3, 8, 22, 0.82)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      <div className="glass-card w-full max-w-[480px] px-6 py-7 sm:px-8 sm:py-8">
        <div className="mb-4 flex justify-center">
          <BrandLogo size="sm" />
        </div>
        <div className="flex justify-center">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "rgba(14, 165, 233, 0.14)",
              color: "var(--label)",
            }}
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <p
          className="mt-4 mb-0 text-center text-[11px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: "var(--label)" }}
        >
          Action Required &middot; Version {termsVersion}
        </p>
        <h2
          id="terms-modal-title"
          className="font-editorial mt-2 mb-0 text-center text-[21px] font-semibold tracking-[-0.02em]"
          style={{ color: "var(--text)" }}
        >
          Review Updated Terms
        </h2>
        <p
          className="mt-2 mb-0 text-center text-[13.5px] leading-[1.5]"
          style={{ color: "var(--muted)" }}
        >
          Before continuing to your classes and events, please confirm that you
          accept our current Terms, Privacy Policy, and Risk Disclaimer.
        </p>

        <form onSubmit={handleAccept} className="mt-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <input
              id="modal-accept-terms"
              type="checkbox"
              checked={checked}
              onChange={(e) => {
                setChecked(e.target.checked);
                if (e.target.checked) setStatus("");
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--p2)] cursor-pointer"
            />
            <label
              htmlFor="modal-accept-terms"
              className="text-[13px] leading-[1.45] cursor-pointer"
              style={{ color: "var(--muted)" }}
            >
              I accept the{" "}
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: "var(--label)" }}
              >
                Terms
              </Link>
              ,{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: "var(--label)" }}
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/disclaimer"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: "var(--label)" }}
              >
                Risk Disclaimer
              </Link>
              . I understand this is education only, not financial advice.
            </label>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary h-[44px] w-full text-[14px]"
          >
            {isSaving ? "Saving..." : "Accept and Continue"}
          </button>

          <p
            role="status"
            aria-live="polite"
            className="m-0 min-h-[20px] text-center text-[13px] font-medium"
            style={{ color: "var(--status)" }}
          >
            {status}
          </p>
        </form>
      </div>
    </div>
  );
}
