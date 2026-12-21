import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, isGoogleAuthConfigured } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";
import { SiteHeader } from "@/components/site-header";
import { HeroCarousel } from "@/components/hero-carousel";
import { AuthCard } from "@/components/auth-card";
import { HERO_SLIDES } from "@/content/slides";

export const metadata: Metadata = {
  title: "Sign In & Registration",
  description: `Create a free global student account or sign in to ${BRAND_NAME} to access structured institutional trading classes, AI risk tools, global hybrid events, and funded prop-firm readiness programs.`,
  alternates: {
    canonical: "/auth",
  },
};

export const dynamic = "force-dynamic";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await auth().catch(() => null);
  if (session?.user?.id) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  const params = await searchParams;
  const rawError = params.error;
  const authError =
    typeof rawError === "string" && /^[A-Za-z]{1,40}$/.test(rawError)
      ? rawError
      : undefined;

  const googleEnabled = isGoogleAuthConfigured;

  return (
    <div className="auth-viewport-shell flex flex-col overflow-hidden">
      <SiteHeader />

      <main
        id="main-content"
        className="auth-viewport-main min-h-0 flex-1 overflow-hidden"
      >
        <div className="landing-grid">
          <div className="landing-carousel-col">
            <HeroCarousel slides={HERO_SLIDES} />
          </div>
          <div className="landing-auth-col">
            <AuthCard googleEnabled={googleEnabled} initialError={authError} />
          </div>
        </div>
      </main>
    </div>
  );
}
