import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  DashboardItem,
  ItemDetail,
  ItemStats,
  ItemTypeSummary,
  ItemTypeWithCount,
} from "@/types/items";

const DASHBOARD_ITEM_SELECT = {
  id: true,
  title: true,
  description: true,
  isPinned: true,
  isFavorite: true,
  createdAt: true,
  type: { select: { name: true, icon: true, color: true } },
  tags: {
    select: { tag: { select: { name: true } } },
    orderBy: { tag: { name: "asc" } },
  },
} satisfies Prisma.ItemSelect;

type DashboardItemRow = Prisma.ItemGetPayload<{
  select: typeof DASHBOARD_ITEM_SELECT;
}>;

function toDashboardItem({ tags, ...item }: DashboardItemRow): DashboardItem {
  return { ...item, tags: tags.map(({ tag }) => tag.name) };
}

export async function getPinnedItems(userId: string): Promise<DashboardItem[]> {
  const items = await prisma.item.findMany({
    where: { userId, isPinned: true },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    select: DASHBOARD_ITEM_SELECT,
  });
  return items.map(toDashboardItem);
}

export async function getRecentItems(
  userId: string,
  limit = 10,
): Promise<DashboardItem[]> {
  const items = await prisma.item.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    select: DASHBOARD_ITEM_SELECT,
  });
  return items.map(toDashboardItem);
}

// A system type, or one of the user's own custom types, by its URL slug.
// findFirst because system types have a null userId, so the compound unique can't match them.
export async function getItemTypeBySlug(
  slug: string,
  userId: string,
): Promise<ItemTypeSummary | null> {
  return prisma.itemType.findFirst({
    where: { slug, OR: [{ isSystem: true }, { userId }] },
    select: { id: true, name: true, slug: true, icon: true, color: true },
  });
}

// All of the user's items of one type, pinned first, then most recently updated
export async function getItemsByType(
  userId: string,
  typeId: string,
): Promise<DashboardItem[]> {
  const items = await prisma.item.findMany({
    where: { userId, typeId },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }, { id: "asc" }],
    select: DASHBOARD_ITEM_SELECT,
  });
  return items.map(toDashboardItem);
}

// One of the user's items with everything the detail drawer shows, or null
// if it doesn't exist or belongs to someone else.
export async function getItemDetail(
  userId: string,
  id: string,
): Promise<ItemDetail | null> {
  const item = await prisma.item.findFirst({
    where: { id, userId },
    select: {
      id: true,
      title: true,
      description: true,
      contentType: true,
      content: true,
      language: true,
      url: true,
      isFavorite: true,
      isPinned: true,
      createdAt: true,
      updatedAt: true,
      type: { select: { name: true, slug: true, icon: true, color: true } },
      collection: { select: { id: true, name: true } },
      tags: {
        select: { tag: { select: { name: true } } },
        orderBy: { tag: { name: "asc" } },
      },
    },
  });
  if (!item) return null;

  const { tags, createdAt, updatedAt, ...rest } = item;
  return {
    ...rest,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    tags: tags.map(({ tag }) => tag.name),
  };
}

// System item types in seed order, with how many items the user has of each
export async function getSystemItemTypes(
  userId: string,
): Promise<ItemTypeWithCount[]> {
  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      color: true,
      _count: { select: { items: { where: { userId } } } },
    },
  });
  return types.map(({ _count, ...type }) => ({
    ...type,
    itemCount: _count.items,
  }));
}

export async function getItemStats(userId: string): Promise<ItemStats> {
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.item.count({ where: { userId, isFavorite: true } }),
  ]);
  return { total, favorites };
}
