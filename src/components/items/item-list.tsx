import { ItemCard } from "@/components/dashboard/item-card";
import type { DashboardItem } from "@/types/items";

interface ItemListProps {
  items: DashboardItem[];
  typeName: string;
}

export function ItemList({ items, typeName }: ItemListProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No {typeName} items yet.
      </p>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
