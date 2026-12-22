import { auth } from "@/lib/auth";
import { getActiveContactChannels } from "@/lib/academy-content";
import { SiteHeader } from "@/components/site-header";
import { AcademyLanding } from "@/components/academy-landing";
import { SiteFooter } from "@/components/seo-section";
import { GuideLauncher } from "@/components/guide-launcher";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, contactChannels] = await Promise.all([
    auth().catch(() => null),
    getActiveContactChannels(),
  ]);
  const isSignedIn = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-dvh">
      <SiteHeader isSignedIn={isSignedIn} isAdmin={isAdmin} />
      <AcademyLanding
        isSignedIn={isSignedIn}
        contactChannels={contactChannels}
      />
      <SiteFooter contactChannels={contactChannels} />
      <GuideLauncher />
    </div>
  );
}
