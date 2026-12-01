import { Star } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTypeIcon } from "@/lib/type-icons";
import type { CollectionSummary } from "@/types/collections";

interface CollectionsGridProps {
  collections: CollectionSummary[];
}

export function CollectionsGrid({ collections }: CollectionsGridProps) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">Recent Collections</h2>
      {collections.length === 0 ? (
        <p className="text-sm text-muted-foreground">No collections yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <Card
              key={collection.id}
              className="rounded-none"
              style={
                collection.borderColor
                  ? { borderLeft: `2px solid ${collection.borderColor}` }
                  : undefined
              }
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
                  {collection.itemCount}{" "}
                  {collection.itemCount === 1 ? "item" : "items"}
                </p>
                {collection.description && (
                  <p className="text-sm">{collection.description}</p>
                )}
                <div className="flex items-center gap-1.5">
                  {collection.types.map((type) => {
                    const Icon = getTypeIcon(type.icon ?? "");
                    return (
                      <Icon
                        key={type.id}
                        className="size-4"
                        style={{ color: type.color ?? undefined }}
                        aria-label={type.name}
                      />
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
