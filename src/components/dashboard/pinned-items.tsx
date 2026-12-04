import { Pin } from "lucide-react";

import { ItemCard } from "@/components/dashboard/item-card";
import { ItemCardTrigger } from "@/components/items/item-card-trigger";
import type { DashboardItem } from "@/types/items";

interface PinnedItemsProps {
  items: DashboardItem[];
}

export function PinnedItems({ items }: PinnedItemsProps) {
  if (items.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
        <Pin className="size-4 text-muted-foreground" />
        Pinned
      </h2>
      <div className="space-y-3">
        {items.map((item) => (
          <ItemCardTrigger key={item.id} itemId={item.id} title={item.title}>
            <ItemCard item={item} />
          </ItemCardTrigger>
        ))}
      </div>
    </div>
  );
}
