import Link from "next/link";
import { PanelLeft, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NewItemDialog,
  type CreatableItemType,
} from "@/components/items/new-item-dialog";

interface TopBarProps {
  onToggleSidebar: () => void;
  creatableTypes: CreatableItemType[];
}

export function TopBar({ onToggleSidebar, creatableTypes }: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border px-4">
      <Button
        variant="outline"
        size="icon"
        aria-label="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <PanelLeft />
      </Button>

      <Link href="/dashboard" className="text-lg font-semibold">
        DevStash
      </Link>

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search items..." className="pl-8" />
      </div>

      <NewItemDialog itemTypes={creatableTypes} />
    </header>
  );
}
