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
