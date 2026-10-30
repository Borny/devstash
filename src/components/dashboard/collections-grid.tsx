import { Star } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockCollections, mockItemTypes, mockItems } from "@/lib/mock-data";
import { getTypeIcon } from "@/lib/type-icons";

const RECENT_COLLECTIONS_LIMIT = 6;

function getCollectionTypes(collectionId: string) {
  return mockItemTypes.filter((type) =>
    mockItems.some(
      (item) => item.collectionId === collectionId && item.typeId === type.id
    )
  );
}

export function CollectionsGrid() {
  const recentCollections = [...mockCollections]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, RECENT_COLLECTIONS_LIMIT);

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">Recent Collections</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recentCollections.map((collection) => (
          <Card
            key={collection.id}
            style={{ borderLeft: `2px solid ${collection.color}` }}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                {collection.name}
                {collection.isFavorite && (
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {collection.itemCount} items
              </p>
              <p className="text-sm">{collection.description}</p>
              <div className="flex items-center gap-1.5">
                {getCollectionTypes(collection.id).map((type) => {
                  const Icon = getTypeIcon(type.icon);
                  return (
                    <Icon
                      key={type.id}
                      className="size-4"
                      style={{ color: type.color }}
                    />
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
