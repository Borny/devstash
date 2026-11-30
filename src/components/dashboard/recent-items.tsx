import { ItemCard } from "@/components/dashboard/item-card";
import type { DashboardItem } from "@/types/items";

interface RecentItemsProps {
  items: DashboardItem[];
}

export function RecentItems({ items }: RecentItemsProps) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">Recent Items</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No items yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
