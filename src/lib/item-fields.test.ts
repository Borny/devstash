import { describe, expect, it } from "vitest";

import {
  getEditableFields,
  isCreatableTypeSlug,
  parseTagInput,
  usesCodeEditor,
  usesMarkdownEditor,
} from "@/lib/item-fields";

describe("getEditableFields", () => {
  it.each([
    ["snippet", { content: true, language: true, url: false }],
    ["command", { content: true, language: true, url: false }],
    ["prompt", { content: true, language: false, url: false }],
    ["note", { content: true, language: false, url: false }],
    ["link", { content: false, language: false, url: true }],
    ["file", { content: false, language: false, url: false }],
    ["image", { content: false, language: false, url: false }],
    ["unknown", { content: false, language: false, url: false }],
  ])("%s", (slug, expected) => {
    expect(getEditableFields(slug)).toEqual(expected);
  });
});

describe("parseTagInput", () => {
  it("splits on commas and trims", () => {
    expect(parseTagInput(" react,hooks ,  auth ")).toEqual(["react", "hooks", "auth"]);
  });

  it("drops blanks", () => {
    expect(parseTagInput("react,, , ")).toEqual(["react"]);
    expect(parseTagInput("")).toEqual([]);
  });

  it("removes duplicates case-insensitively, keeping the first spelling", () => {
    expect(parseTagInput("React, react, REACT, hooks")).toEqual(["React", "hooks"]);
  });
});

describe("isCreatableTypeSlug", () => {
  it.each(["snippet", "prompt", "command", "note", "link"])("accepts %s", (slug) => {
    expect(isCreatableTypeSlug(slug)).toBe(true);
  });

  it.each(["file", "image", "custom"])("rejects %s", (slug) => {
    expect(isCreatableTypeSlug(slug)).toBe(false);
  });
});

describe("usesCodeEditor", () => {
  it.each(["snippet", "command"])("is true for %s", (slug) => {
    expect(usesCodeEditor(slug)).toBe(true);
  });

  it.each(["prompt", "note", "link", "file"])("is false for %s", (slug) => {
    expect(usesCodeEditor(slug)).toBe(false);
  });
});

describe("usesMarkdownEditor", () => {
  it.each(["prompt", "note"])("is true for %s", (slug) => {
    expect(usesMarkdownEditor(slug)).toBe(true);
  });

  it.each(["snippet", "command", "link", "file"])("is false for %s", (slug) => {
    expect(usesMarkdownEditor(slug)).toBe(false);
  });
});
