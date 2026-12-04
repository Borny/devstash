import { describe, expect, it } from "vitest";
import { z } from "zod";

import { updateItemSchema } from "@/lib/validations/items";

function fieldErrors<T>(error: z.ZodError<T>) {
  return z.flattenError(error).fieldErrors;
}

describe("updateItemSchema", () => {
  it("trims the title and turns empty optional text into null", () => {
    const result = updateItemSchema.parse({
      title: "  My snippet  ",
      description: "   ",
      content: "",
      language: "",
      url: "",
    });

    expect(result).toEqual({
      title: "My snippet",
      description: null,
      content: null,
      language: null,
      url: null,
      tags: [],
    });
  });

  it("keeps content whitespace as typed", () => {
    const content = "  indented()\n";
    expect(updateItemSchema.parse({ title: "x", content }).content).toBe(content);
  });

  it("requires a non-blank title", () => {
    const result = updateItemSchema.safeParse({ title: "   " });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error).title).toEqual(["Title is required"]);
  });

  it("accepts http and https URLs", () => {
    expect(updateItemSchema.parse({ title: "x", url: "https://example.com/a" }).url).toBe(
      "https://example.com/a",
    );
    expect(updateItemSchema.parse({ title: "x", url: "http://localhost:3000" }).url).toBe(
      "http://localhost:3000",
    );
  });

  it.each(["javascript:alert(1)", "data:text/html,hi", "ftp://example.com", "not a url"])(
    "rejects %s",
    (url) => {
      const result = updateItemSchema.safeParse({ title: "x", url });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(fieldErrors(result.error).url).toEqual(["Enter a valid http(s) URL"]);
      }
    },
  );

  it("trims tags and removes duplicates case-insensitively", () => {
    const result = updateItemSchema.parse({ title: "x", tags: [" react ", "React", "hooks"] });
    expect(result.tags).toEqual(["react", "hooks"]);
  });

  it("rejects blank tags and too many tags", () => {
    expect(updateItemSchema.safeParse({ title: "x", tags: ["  "] }).success).toBe(false);
    const tooMany = Array.from({ length: 21 }, (_, i) => `tag${i}`);
    expect(updateItemSchema.safeParse({ title: "x", tags: tooMany }).success).toBe(false);
  });
});
