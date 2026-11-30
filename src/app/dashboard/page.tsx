import { connection } from "next/server";

import { CollectionsGrid } from "@/components/dashboard/collections-grid";
import { PinnedItems } from "@/components/dashboard/pinned-items";
import { RecentItems } from "@/components/dashboard/recent-items";
import { StatsCards } from "@/components/dashboard/stats-cards";
import {
  getCollectionStats,
  getRecentCollections,
} from "@/lib/db/collections";
import { getItemStats, getPinnedItems, getRecentItems } from "@/lib/db/items";
import { getDemoUserId } from "@/lib/db/users";

const EMPTY_DASHBOARD = {
  collections: [],
  collectionStats: { total: 0, favorites: 0 },
  pinnedItems: [],
  recentItems: [],
  itemStats: { total: 0, favorites: 0 },
};

async function getDashboardData() {
  const userId = await getDemoUserId();
  if (!userId) return EMPTY_DASHBOARD;

  const [collections, collectionStats, pinnedItems, recentItems, itemStats] =
    await Promise.all([
      getRecentCollections(userId),
      getCollectionStats(userId),
      getPinnedItems(userId),
      getRecentItems(userId),
      getItemStats(userId),
    ]);
  return { collections, collectionStats, pinnedItems, recentItems, itemStats };
}

export default async function DashboardPage() {
  // Render per request so the dashboard isn't prerendered with build-time data
  await connection();
  const { collections, collectionStats, pinnedItems, recentItems, itemStats } =
    await getDashboardData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Your developer knowledge hub</p>
      </div>
      <StatsCards itemStats={itemStats} collectionStats={collectionStats} />
      <CollectionsGrid collections={collections} />
      <PinnedItems items={pinnedItems} />
      <RecentItems items={recentItems} />
    </div>
  );
}
