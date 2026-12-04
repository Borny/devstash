export interface DashboardItemType {
  name: string;
  icon: string | null;
  color: string | null;
}

export interface DashboardItem {
  id: string;
  title: string;
  description: string | null;
  isPinned: boolean;
  isFavorite: boolean;
  createdAt: Date;
  type: DashboardItemType;
  tags: string[];
}

export interface ItemTypeSummary {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
}

export interface ItemTypeWithCount extends ItemTypeSummary {
  itemCount: number;
}

export interface ItemStats {
  total: number;
  favorites: number;
}

// Full item for the detail drawer, as returned by GET /api/items/[id].
// Dates are ISO strings because the payload crosses the network as JSON.
export interface ItemDetail {
  id: string;
  title: string;
  description: string | null;
  contentType: string;
  content: string | null;
  language: string | null;
  url: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  type: { name: string; slug: string; icon: string | null; color: string | null };
  collection: { id: string; name: string } | null;
  tags: string[];
}
