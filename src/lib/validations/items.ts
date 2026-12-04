import { z } from "zod";

import { CREATABLE_TYPE_SLUGS, getEditableFields } from "@/lib/item-fields";

// Optional text: trimmed, and empty becomes null so the column is cleared.
function optionalText(max: number, message: string) {
  return z
    .string()
    .trim()
    .max(max, message)
    .nullish()
    .transform((value) => value || null);
}

const url = z
  .string()
  .trim()
  .max(2048, "URL must be at most 2048 characters")
  .nullish()
  .transform((value) => value || null)
  // Only web links: the URL is rendered as an <a href>, so no javascript: or data: URLs.
  .pipe(
    z
      .url({ protocol: /^https?$/, message: "Enter a valid http(s) URL" })
      .nullable(),
  );

export const updateItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  description: optionalText(
    1000,
    "Description must be at most 1000 characters",
  ),
  content: z
    .string()
    .max(100_000, "Content must be at most 100,000 characters")
    .nullish()
    .transform((value) => (value?.trim() ? value : null)),
  language: optionalText(50, "Language must be at most 50 characters"),
  url,
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Tags can't be empty")
        .max(50, "Tags must be at most 50 characters"),
    )
    .max(20, "At most 20 tags")
    .default([])
    // Case-insensitive de-duplication, first spelling wins.
    .transform((tags) =>
      tags.filter(
        (tag, index) =>
          tags.findIndex(
            (other) => other.toLowerCase() === tag.toLowerCase(),
          ) === index,
      ),
    ),
});

export type UpdateItemInput = z.input<typeof updateItemSchema>;
export type UpdateItemData = z.output<typeof updateItemSchema>;

// New items: the update rules plus the type. A link needs a URL; fields that
// don't apply to the chosen type are dropped by the query.
export const createItemSchema = updateItemSchema
  .extend({ type: z.enum(CREATABLE_TYPE_SLUGS, "Choose an item type") })
  .superRefine((data, ctx) => {
    if (getEditableFields(data.type).url && !data.url) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "URL is required" });
    }
  });

export type CreateItemInput = z.input<typeof createItemSchema>;
export type CreateItemData = z.output<typeof createItemSchema>;
