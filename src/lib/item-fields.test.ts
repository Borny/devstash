import { describe, expect, it } from "vitest";

import { getEditableFields, parseTagInput } from "@/lib/item-fields";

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
