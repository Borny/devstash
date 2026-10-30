import { createElement } from "react";
import { Pin, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { mockItemTypes, type MockItem } from "@/lib/mock-data";
import { getTypeIcon } from "@/lib/type-icons";

export function ItemCard({ item }: { item: MockItem }) {
  const type = mockItemTypes.find((t) => t.id === item.typeId);

  return (
    <Card style={{ borderLeft: `2px solid ${type?.color}` }}>
      <CardContent className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          {createElement(getTypeIcon(type?.icon ?? ""), {
            className: "size-4",
            style: { color: type?.color },
          })}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-medium">{item.title}</h3>
            {item.isPinned && (
              <Pin className="size-3.5 shrink-0 text-muted-foreground" />
            )}
            {item.isFavorite && (
              <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
            )}
          </div>
          <p className="text-sm text-muted-foreground">{item.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDate(item.createdAt)}
        </span>
      </CardContent>
    </Card>
  );
}
