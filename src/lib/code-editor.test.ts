import { describe, expect, it } from "vitest";

import {
  MAX_EDITOR_HEIGHT,
  clampEditorHeight,
  estimateEditorHeight,
  toMonacoLanguage,
} from "@/lib/code-editor";

describe("toMonacoLanguage", () => {
  it.each([
    ["bash", "shell"],
    ["zsh", "shell"],
    ["ts", "typescript"],
    ["tsx", "typescript"],
    ["js", "javascript"],
    ["py", "python"],
    ["yml", "yaml"],
    ["c++", "cpp"],
  ])("maps the alias %s to %s", (input, expected) => {
    expect(toMonacoLanguage(input)).toBe(expected);
  });

  it("lowercases and trims, passing unknown ids through", () => {
    expect(toMonacoLanguage("  TypeScript ")).toBe("typescript");
    expect(toMonacoLanguage("Dockerfile")).toBe("dockerfile");
    expect(toMonacoLanguage("elixir")).toBe("elixir");
  });

  it.each([null, undefined, "", "   "])("falls back to plain text for %j", (input) => {
    expect(toMonacoLanguage(input)).toBe("plaintext");
  });
});

describe("editor height", () => {
  it("estimates from the line count plus padding", () => {
    expect(estimateEditorHeight(3)).toBe(84);
  });

  it("caps at the max height and keeps a minimum", () => {
    expect(estimateEditorHeight(500)).toBe(MAX_EDITOR_HEIGHT);
    expect(clampEditorHeight(10)).toBe(48);
    expect(clampEditorHeight(250)).toBe(250);
  });
});
