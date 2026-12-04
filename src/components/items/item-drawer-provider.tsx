"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

import { ItemDrawer, type ItemDrawerState } from "@/components/items/item-drawer";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { ItemDetail } from "@/types/items";

interface ItemDrawerContextValue {
  openItem: (id: string) => void;
}

const ItemDrawerContext = createContext<ItemDrawerContextValue | null>(null);

export function useItemDrawer(): ItemDrawerContextValue {
  const context = useContext(ItemDrawerContext);
  if (!context) throw new Error("useItemDrawer must be used inside ItemDrawerProvider");
  return context;
}

function errorMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 404) return "This item no longer exists.";
  return "Couldn't load this item. Please try again.";
}

interface ItemDrawerProviderProps {
  children: React.ReactNode;
}

// Holds the item drawer for every page in the app shell. Cards call openItem;
// the full item is fetched on click, so opening never navigates.
export function ItemDrawerProvider({ children }: ItemDrawerProviderProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ItemDrawerState>({ status: "loading" });
  const requestRef = useRef<AbortController | null>(null);

  const openItem = useCallback(async (id: string) => {
    // A newer click wins over a slower earlier response.
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setState({ status: "loading" });
    setOpen(true);

    try {
      const response = await fetch(`/api/items/${encodeURIComponent(id)}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) {
        setState({ status: "error", error: errorMessage(response.status) });
        return;
      }
      const item = (await response.json()) as ItemDetail;
      setState({ status: "ready", item });
    } catch {
      if (controller.signal.aborted) return;
      setState({ status: "error", error: errorMessage(0) });
    }
  }, []);

  const handleItemChange = useCallback((item: ItemDetail) => {
    setState({ status: "ready", item });
  }, []);

  const handleItemDeleted = useCallback(() => setOpen(false), []);

  const value = useMemo(() => ({ openItem }), [openItem]);

  return (
    <ItemDrawerContext.Provider value={value}>
      {children}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full gap-0 overflow-y-auto data-[side=right]:sm:max-w-xl"
        >
          <ItemDrawer
            state={state}
            onItemChange={handleItemChange}
            onItemDeleted={handleItemDeleted}
          />
        </SheetContent>
      </Sheet>
    </ItemDrawerContext.Provider>
  );
}
