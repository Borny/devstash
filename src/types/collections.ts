export interface CollectionItemType {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  itemCount: number;
}

export interface CollectionSummary {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Sorted by item count, most-used first
  types: CollectionItemType[];
  // Color of the most-used item type, null when the collection is empty
  borderColor: string | null;
}

export interface CollectionStats {
  total: number;
  favorites: number;
}
