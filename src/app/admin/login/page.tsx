import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/admin-auth";
import { BRAND_NAME } from "@/lib/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Management Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getVerifiedAdminSession();
  if (admin) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex items-center justify-end px-5 py-4">
        <ThemeToggle />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6">
        <AdminLoginForm brandName={BRAND_NAME} />
      </main>
    </div>
  );
}
