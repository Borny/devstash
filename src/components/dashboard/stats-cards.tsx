import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CollectionStats } from "@/types/collections";
import type { ItemStats } from "@/types/items";

interface StatsCardsProps {
  itemStats: ItemStats;
  collectionStats: CollectionStats;
}

export function StatsCards({ itemStats, collectionStats }: StatsCardsProps) {
  const stats = [
    { label: "Items", value: itemStats.total },
    { label: "Collections", value: collectionStats.total },
    { label: "Favorite Items", value: itemStats.favorites },
    { label: "Favorite Collections", value: collectionStats.favorites },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-muted-foreground">
              {stat.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
