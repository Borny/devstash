// Free-text item languages ("bash", "ts", "TypeScript") -> Monaco language ids.
// Anything not listed is lowercased and passed through; Monaco shows ids it
// doesn't know as plain text.
const LANGUAGE_ALIASES: Record<string, string> = {
  bash: "shell",
  sh: "shell",
  zsh: "shell",
  shell: "shell",
  console: "shell",
  terminal: "shell",
  ps: "powershell",
  ps1: "powershell",
  pwsh: "powershell",
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  py: "python",
  rb: "ruby",
  rs: "rust",
  golang: "go",
  kt: "kotlin",
  cs: "csharp",
  "c#": "csharp",
  c: "cpp",
  "c++": "cpp",
  yml: "yaml",
  md: "markdown",
  docker: "dockerfile",
  postgres: "pgsql",
  postgresql: "pgsql",
  htm: "html",
  text: "plaintext",
  txt: "plaintext",
  plain: "plaintext",
};

export function toMonacoLanguage(language: string | null | undefined): string {
  const key = language?.trim().toLowerCase();
  if (!key) return "plaintext";
  return LANGUAGE_ALIASES[key] ?? key;
}

// The code editor's sizing: it grows with its content up to MAX_EDITOR_HEIGHT,
// then scrolls. Shared so the loading placeholder matches the editor.
export const MAX_EDITOR_HEIGHT = 400;
export const EDITOR_LINE_HEIGHT = 20;
const EDITOR_VERTICAL_PADDING = 24;
const MIN_EDITOR_HEIGHT = 48;

export function estimateEditorHeight(lineCount: number): number {
  return clampEditorHeight(lineCount * EDITOR_LINE_HEIGHT + EDITOR_VERTICAL_PADDING);
}

export function clampEditorHeight(contentHeight: number): number {
  return Math.min(MAX_EDITOR_HEIGHT, Math.max(MIN_EDITOR_HEIGHT, contentHeight));
}
