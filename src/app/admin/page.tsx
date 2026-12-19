import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/admin-auth";
import { getAdminManagementSnapshot } from "@/lib/admin-data";
import { BRAND_NAME } from "@/lib/brand";
import { AdminConsole } from "@/components/admin/admin-console";

export const metadata: Metadata = {
  title: "Admin Management Portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getVerifiedAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const snapshot = await getAdminManagementSnapshot();

  return (
    <AdminConsole
      brandName={BRAND_NAME}
      admin={{ id: admin.id, name: admin.name, email: admin.email }}
      initialStats={snapshot.stats}
      initialCommunities={snapshot.communities}
      initialContactChannels={snapshot.contactChannels}
      initialEvents={snapshot.events}
      initialCourses={snapshot.courses}
      initialUsers={snapshot.users}
      initialInteractions={snapshot.interactions}
      initialSettings={snapshot.settings}
    />
  );
}
