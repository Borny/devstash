import { createElement } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ItemList } from "@/components/items/item-list";
import { getItemsByType, getItemTypeBySlug } from "@/lib/db/items";
import { getDemoUserId } from "@/lib/db/users";
import { getTypeIcon } from "@/lib/type-icons";

export default async function ItemTypePage({
  params,
}: PageProps<"/items/[type]">) {
  // Render per request so the list isn't prerendered with build-time data
  await connection();
  const { type: slug } = await params;

  // Scoped to the demo user, like the dashboard and sidebar, until data moves to the session user
  const userId = await getDemoUserId();
  if (!userId) notFound();

  const itemType = await getItemTypeBySlug(slug, userId);
  if (!itemType) notFound();

  const items = await getItemsByType(userId, itemType.id);
  const color = itemType.color ?? undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          {createElement(getTypeIcon(itemType.icon ?? ""), {
            className: "size-5",
            style: { color },
            "aria-hidden": true,
          })}
        </div>
        <div>
          <h1 className="text-2xl font-semibold capitalize">{itemType.name}s</h1>
          <p className="text-sm text-muted-foreground">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>
      </div>
      <ItemList items={items} typeName={itemType.name} />
    </div>
  );
}
