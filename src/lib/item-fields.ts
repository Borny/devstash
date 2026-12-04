// Which type-specific fields an item can edit, by item type slug. Shared by the
// edit form (to show the inputs) and the update query (to decide what to save),
// so a snippet can never be given a URL or a link a code body.
const CONTENT_TYPES = new Set(["snippet", "prompt", "command", "note"]);
const LANGUAGE_TYPES = new Set(["snippet", "command"]);
const URL_TYPES = new Set(["link"]);
const MARKDOWN_TYPES = new Set(["prompt", "note"]);

// Types that can be created from the New Item dialog. File and Image wait for
// file uploads (R2).
export const CREATABLE_TYPE_SLUGS = [
  "snippet",
  "prompt",
  "command",
  "note",
  "link",
] as const;

export type CreatableTypeSlug = (typeof CREATABLE_TYPE_SLUGS)[number];

export function isCreatableTypeSlug(slug: string): slug is CreatableTypeSlug {
  return (CREATABLE_TYPE_SLUGS as readonly string[]).includes(slug);
}

export interface EditableFields {
  content: boolean;
  language: boolean;
  url: boolean;
}

// Snippets and commands (the types with a language) show their content in the
// Monaco code editor; other text types use a plain textarea.
export function usesCodeEditor(typeSlug: string): boolean {
  return LANGUAGE_TYPES.has(typeSlug);
}

// Prompts and notes are written in Markdown (Write/Preview editor).
export function usesMarkdownEditor(typeSlug: string): boolean {
  return MARKDOWN_TYPES.has(typeSlug);
}

export function getEditableFields(typeSlug: string): EditableFields {
  return {
    content: CONTENT_TYPES.has(typeSlug),
    language: LANGUAGE_TYPES.has(typeSlug),
    url: URL_TYPES.has(typeSlug),
  };
}

// "react, hooks , ,React" -> ["react", "hooks"]: trimmed, blanks dropped,
// duplicates removed case-insensitively (first spelling wins).
export function parseTagInput(input: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of input.split(",")) {
    const tag = raw.trim();
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}
