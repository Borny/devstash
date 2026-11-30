import type { CollectionSummary } from "@/types/collections";
import type { ItemTypeWithCount } from "@/types/items";

export interface SidebarData {
  itemTypes: ItemTypeWithCount[];
  favoriteCollections: CollectionSummary[];
  recentCollections: CollectionSummary[];
}
