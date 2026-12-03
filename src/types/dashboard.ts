import type { CollectionSummary } from "@/types/collections";
import type { ItemTypeWithCount } from "@/types/items";

export interface SidebarData {
  itemTypes: ItemTypeWithCount[];
  favoriteCollections: CollectionSummary[];
  recentCollections: CollectionSummary[];
}

export interface SidebarUser {
  name: string | null;
  email: string | null;
  image: string | null;
}
