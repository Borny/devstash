import { createElement } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTypeLabel } from "@/lib/format";
import { getTypeIcon } from "@/lib/type-icons";
import type { ItemTypeWithCount } from "@/types/items";

interface UsageStatsProps {
  totalItems: number;
  totalCollections: number;
  itemTypes: ItemTypeWithCount[];
}

export function UsageStats({ totalItems, totalCollections, itemTypes }: UsageStatsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Items" value={totalItems} />
          <Stat label="Collections" value={totalCollections} />
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
          {itemTypes.map((type) => (
            <li key={type.id} className="flex items-center gap-2 text-sm">
              {createElement(getTypeIcon(type.icon ?? ""), {
                className: "size-4 shrink-0",
                style: { color: type.color ?? undefined },
                "aria-hidden": true,
              })}
              <span className="flex-1 text-muted-foreground">{formatTypeLabel(type.name)}</span>
              <span className="font-medium tabular-nums">{type.itemCount}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-muted px-4 py-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
