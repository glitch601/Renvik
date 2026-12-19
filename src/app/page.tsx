import { auth } from "@/lib/auth";
import { getActiveTelegramCommunities } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { AcademyLanding } from "@/components/academy-landing";
import { SiteFooter } from "@/components/seo-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, telegramCommunities] = await Promise.all([
    auth().catch(() => null),
    getActiveTelegramCommunities(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />
      <AcademyLanding
        isSignedIn={isSignedIn}
        telegramCommunities={telegramCommunities}
      />
      <SiteFooter />
    </div>
  );
}
