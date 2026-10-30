import { Pin } from "lucide-react";

import { ItemCard } from "@/components/dashboard/item-card";
import { mockItems } from "@/lib/mock-data";

export function PinnedItems() {
  const pinnedItems = mockItems.filter((item) => item.isPinned);

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
        <Pin className="size-4 text-muted-foreground" />
        Pinned
      </h2>
      <div className="space-y-3">
        {pinnedItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
