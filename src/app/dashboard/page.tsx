import { connection } from "next/server";

import { CollectionsGrid } from "@/components/dashboard/collections-grid";
import { PinnedItems } from "@/components/dashboard/pinned-items";
import { RecentItems } from "@/components/dashboard/recent-items";
import { StatsCards } from "@/components/dashboard/stats-cards";
import {
  getCollectionStats,
  getRecentCollections,
} from "@/lib/db/collections";
import { getDemoUserId } from "@/lib/db/users";

async function getDashboardCollections() {
  const userId = await getDemoUserId();
  if (!userId) {
    return { collections: [], collectionStats: { total: 0, favorites: 0 } };
  }

  const [collections, collectionStats] = await Promise.all([
    getRecentCollections(userId),
    getCollectionStats(userId),
  ]);
  return { collections, collectionStats };
}

export default async function DashboardPage() {
  // Render per request so the dashboard isn't prerendered with build-time data
  await connection();
  const { collections, collectionStats } = await getDashboardCollections();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Your developer knowledge hub</p>
      </div>
      <StatsCards collectionStats={collectionStats} />
      <CollectionsGrid collections={collections} />
      <PinnedItems />
      <RecentItems />
    </div>
  );
}
