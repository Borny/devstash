import { connection } from "next/server";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import {
  getFavoriteCollections,
  getRecentNonFavoriteCollections,
} from "@/lib/db/collections";
import { getSystemItemTypes } from "@/lib/db/items";
import { getDemoUserId } from "@/lib/db/users";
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
  const sidebarData = await getSidebarData();

  return <DashboardShell sidebarData={sidebarData}>{children}</DashboardShell>;
}
