"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton({
  compact = false,
  variant = "secondary",
}: {
  compact?: boolean;
  variant?: "primary" | "secondary";
}) {
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await signOut({ callbackUrl: "/" });
  }

  const baseClass = variant === "primary" ? "btn-primary" : "btn-secondary";
  const sizeClass = compact
    ? "h-8 px-3 text-[12.5px] whitespace-nowrap sm:h-9 sm:px-4 sm:text-[13px]"
    : "h-10 px-4 text-[13.5px]";

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className={`${baseClass} ${sizeClass}`}
    >
      <LogOut
        className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
        aria-hidden="true"
      />
      <span>{loading ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}
