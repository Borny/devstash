import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockItems } from "@/lib/mock-data";
import type { CollectionStats } from "@/types/collections";

interface StatsCardsProps {
  collectionStats: CollectionStats;
}

export function StatsCards({ collectionStats }: StatsCardsProps) {
  const stats = [
    { label: "Items", value: mockItems.length },
    { label: "Collections", value: collectionStats.total },
    {
      label: "Favorite Items",
      value: mockItems.filter((item) => item.isFavorite).length,
    },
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
