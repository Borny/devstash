import type { Prisma } from "@/generated/prisma/client";
import { getEditableFields } from "@/lib/item-fields";
import { prisma } from "@/lib/prisma";
import type {
  CreateItemData,
  UpdateItemData,
} from "@/lib/validations/items";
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

// Updates one of the user's items and returns it as the drawer shows it, or null
// if it doesn't exist or belongs to someone else. Only the type-specific fields
// that apply to the item's (unchangeable) type are written. Tags are replaced:
// the item's links are removed, then each tag is connected or created.
export async function updateItem(
  userId: string,
  id: string,
  data: UpdateItemData,
): Promise<ItemDetail | null> {
  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.item.findFirst({
      where: { id, userId },
      select: { type: { select: { slug: true } } },
    });
    if (!existing) return false;

    const fields = getEditableFields(existing.type.slug);
    await tx.itemTag.deleteMany({ where: { itemId: id } });
    await tx.item.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        ...(fields.content && { content: data.content }),
        ...(fields.language && { language: data.language }),
        ...(fields.url && { url: data.url }),
        tags: {
          create: data.tags.map((name) => ({
            tag: {
              connectOrCreate: {
                where: { userId_name: { userId, name } },
                create: { userId, name },
              },
            },
          })),
        },
      },
    });
    return true;
  });

  return updated ? getItemDetail(userId, id) : null;
}

// Creates an item of a system type for the user and returns it as the drawer
// shows it, or null if the type doesn't exist. Only the type-specific fields
// that apply to the type are written; tags are connected or created.
export async function createItem(
  userId: string,
  data: CreateItemData,
): Promise<ItemDetail | null> {
  const type = await prisma.itemType.findFirst({
    where: { slug: data.type, isSystem: true },
    select: { id: true },
  });
  if (!type) return null;

  const fields = getEditableFields(data.type);
  const { id } = await prisma.item.create({
    data: {
      title: data.title,
      description: data.description,
      contentType: fields.url ? "url" : "text",
      ...(fields.content && { content: data.content }),
      ...(fields.language && { language: data.language }),
      ...(fields.url && { url: data.url }),
      userId,
      typeId: type.id,
      tags: {
        create: data.tags.map((name) => ({
          tag: {
            connectOrCreate: {
              where: { userId_name: { userId, name } },
              create: { userId, name },
            },
          },
        })),
      },
    },
    select: { id: true },
  });

  return getItemDetail(userId, id);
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
