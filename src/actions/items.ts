"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { updateItem as updateItemRecord } from "@/lib/db/items";
import { getDemoUserId } from "@/lib/db/users";
import { prisma } from "@/lib/prisma";
import {
  updateItemSchema,
  type UpdateItemInput,
} from "@/lib/validations/items";
import type { ActionState } from "@/types/actions";
import type { ItemDetail } from "@/types/items";

export interface UpdateItemState extends ActionState<ItemDetail> {
  fieldErrors?: Partial<Record<keyof UpdateItemInput, string>>;
}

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
  if (!session?.user?.id)
    return { success: false, error: "You need to sign in again." };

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

// Saves the drawer's edit form. Which type-specific fields are written is
// decided by the stored item's type in the query, not by what the client sends.
export async function updateItem(
  itemId: string,
  data: UpdateItemInput,
): Promise<UpdateItemState> {
  const session = await auth();
  if (!session?.user?.id)
    return { success: false, error: "You need to sign in again." };

  const parsedId = z.string().min(1).safeParse(itemId);
  if (!parsedId.success) return { success: false, error: "Invalid request." };

  const parsed = updateItemSchema.safeParse(data);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    const firstErrors = Object.fromEntries(
      Object.entries(fieldErrors).map(([key, messages]) => [
        key,
        messages?.[0],
      ]),
    );
    return {
      success: false,
      error:
        Object.values(firstErrors)[0] ?? "Please check the highlighted fields.",
      fieldErrors: firstErrors,
    };
  }

  let item: ItemDetail | null;
  try {
    // Item pages still show the demo user's data, so update items for the same user.
    const userId = await getDemoUserId();
    item = userId
      ? await updateItemRecord(userId, parsedId.data, parsed.data)
      : null;
  } catch (error) {
    console.error("Updating item failed", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
  if (!item) return { success: false, error: "Item not found." };

  // Re-render the current page so the cards show the new title, tags, etc.
  refresh();
  return { success: true, data: item };
}

// Permanently deletes one of the user's items. Its tag links cascade; the tags
// themselves are kept.
export async function deleteItem(
  itemId: string,
): Promise<ActionState<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id)
    return { success: false, error: "You need to sign in again." };

  const parsedId = z.string().min(1).safeParse(itemId);
  if (!parsedId.success) return { success: false, error: "Invalid request." };

  try {
    // Item pages still show the demo user's data, so delete items for the same user.
    const userId = await getDemoUserId();
    if (!userId) return { success: false, error: "Item not found." };

    const { count } = await prisma.item.deleteMany({
      where: { id: parsedId.data, userId },
    });
    if (count === 0) return { success: false, error: "Item not found." };
  } catch (error) {
    console.error("Deleting item failed", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Re-render the current page so the card disappears and counts update.
  refresh();
  return { success: true, data: { id: parsedId.data } };
}
