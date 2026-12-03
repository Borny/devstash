import { redirect } from "next/navigation";
import { connection } from "next/server";

import { auth } from "@/auth";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import {
  getFavoriteCollections,
  getRecentNonFavoriteCollections,
} from "@/lib/db/collections";
import { getSystemItemTypes } from "@/lib/db/items";
import { getDemoUserId, getUserProfile } from "@/lib/db/users";
import type { SidebarData } from "@/types/dashboard";

async function getSidebarData(): Promise<SidebarData> {
  const userId = await getDemoUserId();
  if (!userId) {
    return { itemTypes: [], favoriteCollections: [], recentCollections: [] };
  }

  const [itemTypes, favoriteCollections, recentCollections] =
    await Promise.all([
      getSystemItemTypes(userId),
      getFavoriteCollections(userId),
      getRecentNonFavoriteCollections(userId),
    ]);
  return { itemTypes, favoriteCollections, recentCollections };
}

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  // Render per request so the sidebar isn't prerendered with build-time data
  await connection();
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [user, sidebarData] = await Promise.all([
    getUserProfile(session.user.id),
    getSidebarData(),
  ]);
  // The account was deleted after the session was issued.
  if (!user) redirect("/sign-in");

  return (
    <DashboardShell sidebarData={sidebarData} user={user}>
      {children}
    </DashboardShell>
  );
}
