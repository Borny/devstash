import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockCollections, mockItems } from "@/lib/mock-data";

export function StatsCards() {
  const stats = [
    { label: "Items", value: mockItems.length },
    { label: "Collections", value: mockCollections.length },
    {
      label: "Favorite Items",
      value: mockItems.filter((item) => item.isFavorite).length,
    },
    {
      label: "Favorite Collections",
      value: mockCollections.filter((collection) => collection.isFavorite)
        .length,
    },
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
