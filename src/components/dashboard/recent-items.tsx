import { ItemCard } from "@/components/dashboard/item-card";
import { ItemCardTrigger } from "@/components/items/item-card-trigger";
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
            <ItemCardTrigger key={item.id} itemId={item.id} title={item.title}>
              <ItemCard item={item} />
            </ItemCardTrigger>
          ))}
        </div>
      )}
    </div>
  );
}
