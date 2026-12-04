# Item Types

Reference for DevStash's 7 built-in (system) item types, as they exist in the codebase on 2026-12-03.

**Sources:** `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/type-icons.ts`, `src/lib/db/items.ts`, `src/components/dashboard/*`, `src/components/profile/usage-stats.tsx`, `context/project-overview.md`.

> `src/lib/constants.tsx`, listed as a source in the research prompt, does not exist. The icon mapping lives in `src/lib/type-icons.ts` and the type definitions in `prisma/seed.ts` (`SYSTEM_ITEM_TYPES`).

## Overview

| Type | Slug | Icon (Lucide) | Color | Content type | Pro | Seeded items |
|------|------|---------------|-------|--------------|-----|--------------|
| Snippet | `snippet` | `Code` | `#3b82f6` (blue) | text | No | 4 |
| Prompt | `prompt` | `Sparkles` | `#8b5cf6` (purple) | text | No | 3 |
| Command | `command` | `Terminal` | `#f97316` (orange) | text | No | 5 |
| Note | `note` | `StickyNote` | `#fde047` (yellow) | text | No | 0 |
| File | `file` | `File` | `#6b7280` (gray) | file | Yes | 0 |
| Image | `image` | `Image` | `#ec4899` (pink) | file | Yes | 0 |
| Link | `link` | `Link` | `#10b981` (emerald) | url | No | 6 |

- System types are seeded in this order with `isSystem: true` and `userId: null`. The sidebar and profile stats list them in seed order (`getSystemItemTypes`, ordered by `createdAt`).
- `name` and `slug` are both lowercase in the seed (e.g. `"snippet"`); the UI capitalizes where needed.
- "Content type" is the value of `Item.contentType`. The seed only sets `"text"` or `"url"` (`toItemData`: `url ? "url" : "text"`), because no file or image items are seeded yet. `"file"` follows from the schema comments.
- "Pro" is display only: the sidebar adds a `PRO` badge for slugs in `PRO_TYPE_SLUGS` (`file`, `image`) in `src/components/dashboard/sidebar.tsx`. Nothing restricts access yet.

## Per type

### Snippet
- **Icon / color:** `Code`, `#3b82f6`
- **Purpose:** Reusable code blocks such as hooks, components, utilities and config files.
- **Key fields:** `content` (the code), `language` (syntax highlighting; seeded with `typescript` and `dockerfile`), `contentType: "text"`.
- **Seed examples:** `useDebounce & useLocalStorage hooks`, `Context provider with typed hook`, `cn and formatting utilities` (React Patterns), plus a Dockerfile snippet.

### Prompt
- **Icon / color:** `Sparkles`, `#8b5cf6`
- **Purpose:** AI prompts, system messages and prompt templates.
- **Key fields:** `content` (the prompt text), `contentType: "text"`. No `language`.
- **Future AI hooks (overview):** prompt optimization; `aiSummary` and `aiTags` apply to every type.

### Command
- **Icon / color:** `Terminal`, `#f97316`
- **Purpose:** Terminal commands, shell one-liners and scripts.
- **Key fields:** `content` (the command), `language` (all seeded commands use `bash`), `contentType: "text"`.

### Note
- **Icon / color:** `StickyNote`, `#fde047`
- **Purpose:** Free-form Markdown notes and documentation (the overview plans a Markdown editor for Notes and Prompts).
- **Key fields:** `content` (Markdown), `contentType: "text"`.
- **Seed:** none yet.

### File
- **Icon / color:** `File`, `#6b7280`. `File` is also the fallback icon in `getTypeIcon` when an icon name is unknown.
- **Purpose:** Uploaded documents and config files, stored in Cloudflare R2 (planned).
- **Key fields:** `fileUrl` (R2 URL), `fileName`, `fileSize` (bytes), `fileMimeType`, `contentType: "file"`.
- **Pro:** badge in the sidebar. The overview's pricing table allows "Images only" uploads on Free and "Images + documents" on Pro.
- **Seed:** none yet; uploads are not built.

### Image
- **Icon / color:** `Image`, `#ec4899`
- **Purpose:** Screenshots, diagrams and visual references.
- **Key fields:** the same file fields as File (`fileUrl`, `fileName`, `fileSize`, `fileMimeType`), `contentType: "file"`.
- **Pro:** badge in the sidebar. This differs from the overview's pricing table, which allows image uploads on Free (see Inconsistencies).
- **Seed:** none yet.

### Link
- **Icon / color:** `Link`, `#10b981`
- **Purpose:** Bookmarked URLs to docs, tools and references.
- **Key fields:** `url`, `contentType: "url"`. The link preview fields `urlTitle`, `urlDescription` and `urlImage` (og:image) exist in the schema but are not populated yet.
- **Seed examples:** Docker docs, GitHub Actions docs, Tailwind CSS, shadcn/ui, Material Design 3, Lucide icons.

## Classification by content type

| `contentType` | Types | Fields used |
|---------------|-------|-------------|
| `text` | Snippet, Prompt, Command, Note | `content`, plus `language` for Snippet and Command |
| `file` | File, Image | `fileUrl`, `fileName`, `fileSize`, `fileMimeType` |
| `url` | Link | `url`, `urlTitle`, `urlDescription`, `urlImage` |

`contentType` is a plain `String` column, not an enum, so the type-to-content-type mapping is a convention that create/edit code must enforce. Nothing in the schema ties `contentType` to `typeId`.

## Shared properties

Every item, whatever its type, has these fields (`Item` model):

- **Identity and text:** `id`, `title` (required), `description` (optional)
- **Organization:** `isFavorite`, `isPinned`, `viewCount`, `collectionId` (optional, `SetNull` on collection delete), tags through `ItemTag`
- **Ownership:** `userId` (cascade on user delete), `typeId` (`Restrict`: an item type with items can't be deleted)
- **Search and AI:** `searchVector`, `aiSummary`, `aiTags`
- **Timestamps:** `createdAt`, `updatedAt`, `lastUsedAt`

The `ItemType` model itself has `name`, `slug`, `description`, `icon` (Lucide component name), `color` (hex), `isSystem` and an optional `userId`. Custom types (a planned Pro feature) would set `userId`. `@@unique([slug, userId])` prevents duplicate custom slugs per user. Postgres treats `NULL` user ids as distinct, so the seed looks up system types with `findFirst` instead of `upsert`.

## Display

How the UI uses the type today:

- **Icon lookup:** `getTypeIcon(icon)` in `src/lib/type-icons.ts` maps the stored Lucide name to a component and falls back to `File`. New icons must be added to `typeIcons` there.
- **Item card** (`src/components/dashboard/item-card.tsx`): the type icon is tinted with the type color in a muted square, and the card has a 2px left border in the type color. The card shows title, pin/favorite markers, description, tags and the created date. It renders no type-specific content yet: no code, URL, language or file preview.
- **Sidebar** (`sidebar.tsx`): each system type is listed with its tinted icon, the user's item count, a `PRO` badge for File and Image, and a link to `/items/<slug>`.
- **Collection cards** (`collections-grid.tsx`, `src/lib/db/collections.ts`): show the icons of the item types in the collection. The card border uses the color of the most-used type.
- **Profile usage stats** (`usage-stats.tsx`): a count per system type, with icon and color.
- **`/items/[type]`:** still a stub that only prints the slug.

The overview plans type-specific rendering: a code editor with syntax highlighting for Snippets, Markdown for Notes and Prompts, rich previews for files and images, and link metadata previews.

## Inconsistencies to be aware of

- **Link vs URL:** `project-overview.md` names the type "URL"; the code and seed use `link` (slug and name).
- **Pro image uploads:** the sidebar badges Image as Pro, while the overview's pricing table allows image uploads on Free.
- **Icon field comments:** the schema comment says `icon` holds an "emoji or icon name". In practice it holds Lucide component names only.
- **No seed data** for Note, File or Image, so those paths are untested in the UI.
