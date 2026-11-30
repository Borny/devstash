import { prisma } from "@/lib/prisma";
import type {
  CollectionItemType,
  CollectionStats,
  CollectionSummary,
} from "@/types/collections";

// Item counts per type for each collection, most-used type first
async function getTypeCountsByCollection(collectionIds: string[]) {
  const counts = await prisma.item.groupBy({
    by: ["collectionId", "typeId"],
    where: { collectionId: { in: collectionIds } },
    _count: { _all: true },
  });

  const types = await prisma.itemType.findMany({
    where: { id: { in: [...new Set(counts.map((c) => c.typeId))] } },
    select: { id: true, name: true, icon: true, color: true },
  });
  const typesById = new Map(types.map((type) => [type.id, type]));

  const byCollection = new Map<string, CollectionItemType[]>();
  for (const { collectionId, typeId, _count } of counts) {
    const type = typesById.get(typeId);
    if (!collectionId || !type) continue;
    const list = byCollection.get(collectionId) ?? [];
    list.push({ ...type, itemCount: _count._all });
    byCollection.set(collectionId, list);
  }

  for (const list of byCollection.values()) {
    list.sort(
      (a, b) => b.itemCount - a.itemCount || a.name.localeCompare(b.name),
    );
  }
  return byCollection;
}

export async function getRecentCollections(
  userId: string,
  limit = 6,
): Promise<CollectionSummary[]> {
  const collections = await prisma.collection.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    select: {
      id: true,
      name: true,
      description: true,
      isFavorite: true,
      _count: { select: { items: true } },
    },
  });

  const typesByCollection = await getTypeCountsByCollection(
    collections.map((collection) => collection.id),
  );

  return collections.map(({ _count, ...collection }) => {
    const types = typesByCollection.get(collection.id) ?? [];
    return {
      ...collection,
      itemCount: _count.items,
      types,
      borderColor: types[0]?.color ?? null,
    };
  });
}

export async function getCollectionStats(
  userId: string,
): Promise<CollectionStats> {
  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: { userId } }),
    prisma.collection.count({ where: { userId, isFavorite: true } }),
  ]);
  return { total, favorites };
}
