"use client";

// Browser-only: imported by monaco-editor.tsx, which is loaded without SSR.
// Bundles Monaco from the monaco-editor package instead of the default CDN.
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";

export const DEVSTASH_THEME = "devstash-dark";

// One generic editor worker. The TypeScript/JSON/CSS/HTML language services
// are switched off below, so their own (large) workers are never needed:
// snippets only need syntax highlighting, not diagnostics or IntelliSense.
self.MonacoEnvironment = {
  getWorker() {
    return new Worker(
      new URL("monaco-editor/editor/editor.worker", import.meta.url),
      { type: "module" },
    );
  },
};

const TS_FEATURES_OFF = {
  completionItems: false,
  hovers: false,
  documentSymbols: false,
  definitions: false,
  references: false,
  documentHighlights: false,
  rename: false,
  diagnostics: false,
  documentRangeFormattingEdits: false,
  signatureHelp: false,
  onTypeFormattingEdits: false,
  codeActions: false,
  inlayHints: false,
};
monaco.typescript.typescriptDefaults.setModeConfiguration(TS_FEATURES_OFF);
monaco.typescript.javascriptDefaults.setModeConfiguration(TS_FEATURES_OFF);

// JSON keeps its tokenizer (highlighting runs on the main thread).
monaco.json.jsonDefaults.setModeConfiguration({
  documentFormattingEdits: false,
  documentRangeFormattingEdits: false,
  completionItems: false,
  hovers: false,
  documentSymbols: false,
  tokens: true,
  colors: false,
  foldingRanges: false,
  diagnostics: false,
  selectionRanges: false,
});

const MARKUP_FEATURES_OFF = {
  completionItems: false,
  hovers: false,
  documentSymbols: false,
  documentHighlights: false,
  rename: false,
  colors: false,
  foldingRanges: false,
  diagnostics: false,
  selectionRanges: false,
  documentFormattingEdits: false,
  documentRangeFormattingEdits: false,
};
for (const defaults of [
  monaco.css.cssDefaults,
  monaco.css.scssDefaults,
  monaco.css.lessDefaults,
]) {
  defaults.setModeConfiguration({
    ...MARKUP_FEATURES_OFF,
    definitions: false,
    references: false,
  });
}
for (const defaults of [
  monaco.html.htmlDefaults,
  monaco.html.handlebarDefaults,
  monaco.html.razorDefaults,
]) {
  defaults.setModeConfiguration({ ...MARKUP_FEATURES_OFF, links: false });
}

// Matches the app's dark theme (neutral greys from globals.css).
monaco.editor.defineTheme(DEVSTASH_THEME, {
  base: "vs-dark",
  inherit: true,
  rules: [],
  colors: {
    "editor.background": "#171717",
    "editor.lineHighlightBackground": "#ffffff0a",
    "editor.lineHighlightBorder": "#00000000",
    "editorLineNumber.foreground": "#525252",
    "editorLineNumber.activeForeground": "#a3a3a3",
    "editorGutter.background": "#171717",
    "editorWidget.background": "#1f1f1f",
    "editorWidget.border": "#ffffff1a",
    "scrollbar.shadow": "#00000000",
    "scrollbarSlider.background": "#ffffff1f",
    "scrollbarSlider.hoverBackground": "#ffffff33",
    "scrollbarSlider.activeBackground": "#ffffff47",
  },
});

loader.config({ monaco });
