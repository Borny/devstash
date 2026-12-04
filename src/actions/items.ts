"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { getDemoUserId } from "@/lib/db/users";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/types/actions";

const flagSchema = z.object({
  id: z.string().min(1),
  value: z.boolean(),
});

type ItemFlag = "isFavorite" | "isPinned";

// Sets one boolean flag on an item the user owns. Explicit values rather than
// toggles, so a double click or a retry can't flip the flag back.
async function setItemFlag(
  flag: ItemFlag,
  id: unknown,
  value: unknown,
): Promise<ActionState<{ value: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "You need to sign in again." };

  const parsed = flagSchema.safeParse({ id, value });
  if (!parsed.success) return { success: false, error: "Invalid request." };

  try {
    // Item pages still show the demo user's data, so update items for the same user.
    const userId = await getDemoUserId();
    if (!userId) return { success: false, error: "Item not found." };

    const { count } = await prisma.item.updateMany({
      where: { id: parsed.data.id, userId },
      data: { [flag]: parsed.data.value },
    });
    if (count === 0) return { success: false, error: "Item not found." };
  } catch (error) {
    console.error(`Updating ${flag} failed`, error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Re-render the current page so cards, pinned items and counts update.
  refresh();
  return { success: true, data: { value: parsed.data.value } };
}

export async function setItemFavorite(id: string, value: boolean) {
  return setItemFlag("isFavorite", id, value);
}

export async function setItemPinned(id: string, value: boolean) {
  return setItemFlag("isPinned", id, value);
}
