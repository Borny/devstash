import { ItemCard } from "@/components/dashboard/item-card";
import { mockItems } from "@/lib/mock-data";

const RECENT_ITEMS_LIMIT = 10;

export function RecentItems() {
  const recentItems = [...mockItems]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_ITEMS_LIMIT);

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">Recent Items</h2>
      <div className="space-y-3">
        {recentItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
