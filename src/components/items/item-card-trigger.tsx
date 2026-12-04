"use client";

import { useItemDrawer } from "@/components/items/item-drawer-provider";

interface ItemCardTriggerProps {
  itemId: string;
  title: string;
  children: React.ReactNode;
}

// Makes a server-rendered ItemCard open the item drawer, by click or keyboard.
export function ItemCardTrigger({ itemId, title, children }: ItemCardTriggerProps) {
  const { openItem } = useItemDrawer();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${title}`}
      aria-haspopup="dialog"
      onClick={() => openItem(itemId)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openItem(itemId);
        }
      }}
      className="cursor-pointer rounded-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children}
    </div>
  );
}
