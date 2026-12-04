# Item CRUD Architecture

A design for creating, reading, updating and deleting all 7 item types (snippet, prompt, command, note, file, image, link) with one action file, one query module, one dynamic route and shared components that adapt by type. Written on 2026-12-04 against Next.js 16.3.4, Prisma 7.10.1, NextAuth v5 beta and Zod 4.

**Sources:** `context/project-overview.md`, `context/coding-standards.md`, `docs/item-types.md`, `prisma/schema.prisma`, `src/lib/db/*`, `src/actions/profile.ts`, `src/app/**`, `src/components/dashboard/*`, `src/proxy.ts`, and the Next.js docs in `node_modules/next/dist/docs/` (mutating data, `revalidatePath`, `refresh`, route groups, dynamic routes).

> The research prompt lists `docs/content-types.md` and `src/lib/constants.tsx`. Neither exists. The content-type reference is `docs/item-types.md`, and type icons live in `src/lib/type-icons.ts`. This design adds the missing per-type constants as `src/lib/item-type-config.ts` (see below).

## Summary

| Layer | Location | Knows about types? |
|-------|----------|--------------------|
| Mutations | `src/actions/items.ts` (`createItem`, `updateItem`, `deleteItem`) | Only through `contentType` (`text`, `url`, `file`), never by slug |
| Validation | `src/lib/validations/items.ts` | One schema per `contentType`, joined in a discriminated union |
| Type config | `src/lib/item-type-config.ts` | Yes: slug to content type, editor kind, labels |
| Queries | `src/lib/db/items.ts` (extended) | No: filters by `typeId` or slug |
| Route | `src/app/(app)/items/[type]/page.tsx` | Resolves the slug to an `ItemType`, 404 if unknown |
| UI | `src/components/items/*` | Yes: picks fields and previews from the type config |

The rule: **actions and queries are type-agnostic; type-specific behaviour lives in the config and in components.** Adding a type means a seed row, a config entry and (if it needs a new editor) one component. No action or query changes.

## Current state (what this builds on)

- `/items/[type]/page.tsx` is a stub that prints the slug. It sits **outside** `src/app/dashboard/`, so it gets no sidebar or top bar, and `src/proxy.ts` only protects `/dashboard/:path*` and `/profile`, so the route is **not auth-protected**.
- The sidebar links each system type to `/items/<slug>` (`sidebar.tsx`); the top bar has a display-only "New Item" button.
- `src/lib/db/items.ts` has dashboard queries built on a shared `DASHBOARD_ITEM_SELECT` and `toDashboardItem` mapper. Collections queries follow the same pattern.
- Dashboard and sidebar data are still scoped to the demo user through `getDemoUserId()`. Items created by a signed-in user would not appear there (see Open questions).
- `src/actions/profile.ts` sets the action pattern to follow: `"use server"`, `auth()` re-checked inside every action, Zod `safeParse` with `z.flattenError` for field errors, `{ success, data, error, fieldErrors }` state, try/catch with a generic message.
- No `cacheComponents` in `next.config.ts`. Pages opt into per-request rendering with `await connection()`; nothing uses `"use cache"`.

## File structure

```
src/
├── actions/
│   └── items.ts                    # createItem, updateItem, deleteItem (+ toggle helpers)
├── app/
│   └── (app)/                      # route group: shared authenticated shell
│       ├── layout.tsx              # moved from dashboard/layout.tsx (sidebar + top bar)
│       ├── dashboard/page.tsx      # unchanged URL: /dashboard
│       ├── collections/page.tsx    # unchanged URL: /collections
│       └── items/
│           └── [type]/
│               ├── page.tsx        # list of items of one type + create/edit dialogs
│               ├── loading.tsx     # skeleton list (optional)
│               └── not-found.tsx   # unknown type slug
├── components/
│   └── items/
│       ├── item-list.tsx           # server: grid/list of ItemCard, empty state
│       ├── item-card.tsx           # moved from dashboard/, adds type-aware preview
│       ├── item-preview.tsx        # picks a preview by contentType / editor kind
│       ├── new-item-button.tsx     # client: opens ItemDialog in create mode
│       ├── item-dialog.tsx         # client: create/edit modal wrapping ItemForm
│       ├── item-form.tsx           # client: shared fields + type-specific field slot
│       ├── fields/
│       │   ├── code-fields.tsx     # content (monospace) + language: snippet, command
│       │   ├── markdown-fields.tsx # content (markdown): note, prompt
│       │   ├── url-fields.tsx      # url: link
│       ├── item-actions-menu.tsx   # client: edit, pin, favorite, delete
│       └── delete-item-dialog.tsx  # client: AlertDialog confirm -> deleteItem
├── lib/
│   ├── db/items.ts                 # + getItemsByType, getItemById, getItemTypeBySlug
│   ├── item-type-config.ts         # per-slug config (content type, editor, labels)
│   └── validations/items.ts        # Zod schemas
└── types/items.ts                  # + ItemDetail, ItemFormValues, ItemActionState
```

`src/proxy.ts` gains `/items/:path*` and `/collections` in its matcher.

## Routing: `/items/[type]`

### Route group for the shell

Today only `/dashboard` renders the sidebar because the shell lives in `src/app/dashboard/layout.tsx`. Moving that layout into a route group, `src/app/(app)/layout.tsx`, lets `/dashboard`, `/items/[type]` and `/collections` share it without changing any URL (route groups are left out of the path). The layout code itself does not change: it still calls `connection()`, `auth()`, `getUserProfile` and builds the sidebar data. `/profile` keeps its own standalone layout.

**Decided (2026-12-04):** use the `(app)` route group. The alternative, nesting items under `/dashboard/items/[type]`, would change the sidebar links and the URLs in the project overview.

### Page flow

```tsx
// src/app/(app)/items/[type]/page.tsx (sketch)
export default async function ItemTypePage({ params }: PageProps<"/items/[type]">) {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in");

  const { type: slug } = await params;
  const itemType = await getItemTypeBySlug(slug, userId); // system or user's own
  if (!itemType) notFound();

  const [items, collections] = await Promise.all([
    getItemsByType(userId, itemType.id),
    getCollectionOptions(userId), // id + name, for the form's collection select
  ]);

  return (
    <>
      <header>… {itemType.name} · <NewItemButton itemType={itemType} collections={collections} /></header>
      <ItemList items={items} itemType={itemType} collections={collections} />
    </>
  );
}
```

- `params` is a Promise in this Next.js version (the stub already awaits it, typed with the global `PageProps<"/items/[type]">` helper).
- No `generateStaticParams`: the page depends on the session, so it renders per request like the dashboard.
- Unknown slugs call `notFound()`; custom types (Pro, later) resolve through the same lookup because it matches `{ slug, OR: [{ isSystem: true }, { userId }] }`.
- Create and edit happen in a dialog on this page, matching the overview's "Item Detail Modal". That keeps the spec's single dynamic route. A dedicated `/items/[type]/[id]` page can be added later for deep links without touching the actions.
- Search params (`?collection=`, `?tag=`, `?q=`) can be read here later and passed to `getItemsByType` as filters.

## Queries: `src/lib/db/items.ts`

Server components call these directly. Every function takes `userId` first and puts it in the `where` clause, so row-level ownership is enforced in one place.

| Function | Purpose |
|----------|---------|
| `getItemTypeBySlug(slug, userId)` | Resolve the route param. Returns `{ id, name, slug, icon, color }` or `null`. Uses `findFirst` (system types have `userId: null`, so the compound unique can't be used, same reason as the seed). |
| `getItemsByType(userId, typeId, filters?)` | List page. Pinned first, then `updatedAt desc`, `id asc` for stable order. Uses `ITEM_DETAIL_SELECT`. |
| `getItemById(userId, id)` | Single item for edit (if the dialog loads it lazily) or a future detail page. `findFirst({ where: { id, userId } })`. |
| existing `getPinnedItems`, `getRecentItems`, `getSystemItemTypes`, `getItemStats` | Unchanged. |

Add `ITEM_DETAIL_SELECT` next to `DASHBOARD_ITEM_SELECT`. It extends it with the editable fields: `contentType`, `content`, `language`, `url`, `fileUrl`, `fileName`, `fileSize`, `fileMimeType`, `collectionId`, `updatedAt` and `type.slug`. A `toItemDetail` mapper flattens tags the same way `toDashboardItem` does. The dashboard keeps the lighter select so its cards don't load full content.

`getCollectionOptions(userId)` (id and name only, ordered by name) goes in `src/lib/db/collections.ts`.

## Type config: `src/lib/item-type-config.ts`

The single place that maps a slug to behaviour. Both the server action (to derive `contentType`) and the components (to choose fields and previews) read it.

```ts
export type ContentType = "text" | "url" | "file";
export type EditorKind = "code" | "markdown" | "url" | "file";

interface ItemTypeConfig {
  contentType: ContentType;
  editor: EditorKind;
  contentLabel: string;     // "Code", "Prompt", "Command", "Note", "URL", "File"
  showLanguage: boolean;    // snippet, command
  defaultLanguage?: string; // "bash" for command
  isPro: boolean;           // file, image (moves PRO_TYPE_SLUGS here)
  uploadsEnabled?: boolean; // false until R2 is built
}

export const ITEM_TYPE_CONFIG: Record<string, ItemTypeConfig> = {
  snippet: { contentType: "text", editor: "code",     contentLabel: "Code",    showLanguage: true,  isPro: false },
  command: { contentType: "text", editor: "code",     contentLabel: "Command", showLanguage: true,  defaultLanguage: "bash", isPro: false },
  prompt:  { contentType: "text", editor: "markdown", contentLabel: "Prompt",  showLanguage: false, isPro: false },
  note:    { contentType: "text", editor: "markdown", contentLabel: "Note",    showLanguage: false, isPro: false },
  link:    { contentType: "url",  editor: "url",      contentLabel: "URL",     showLanguage: false, isPro: false },
  file:    { contentType: "file", editor: "file",     contentLabel: "File",    showLanguage: false, isPro: true, uploadsEnabled: false },
  image:   { contentType: "file", editor: "file",     contentLabel: "Image",   showLanguage: false, isPro: true, uploadsEnabled: false },
};

export function getItemTypeConfig(slug: string): ItemTypeConfig | null;
```

`PRO_TYPE_SLUGS` in `sidebar.tsx` can then read `isPro` from here. Custom types (future) have no entry; the simplest extension is a `contentType` column on `ItemType` with the config as the system-type default.

## Validation: `src/lib/validations/items.ts`

Validation is per **content type**, not per item type, so the action needs three branches at most.

```ts
const base = z.object({
  typeId: z.string().min(1),
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(1000).optional().transform(emptyToNull),
  collectionId: z.string().optional().transform(emptyToNull),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(20).default([]),
});

const textFields = z.object({
  contentType: z.literal("text"),
  content: z.string().min(1, "Content is required").max(100_000),
  language: z.string().trim().max(40).optional().transform(emptyToNull),
});
const urlFields = z.object({
  contentType: z.literal("url"),
  url: z.url({ protocol: /^https?$/ }), // rejects javascript: and data: URLs
});

// No "file" branch in v1: File and Image are skipped until the R2 upload feature.
export const createItemSchema = z.discriminatedUnion("contentType", [
  base.extend(textFields.shape), base.extend(urlFields.shape),
]);
export const updateItemSchema = /* same, plus id, without typeId */;
```

Limits above are suggestions. The client form can import the same schema for per-field errors before submitting, as `register-form.tsx` does.

## Mutations: `src/actions/items.ts`

One `"use server"` file. Each exported function is a public POST endpoint, so each one re-checks the session (the Next.js docs warn about this explicitly) and never trusts ids from the form without an ownership check.

### Shared helpers (not exported)

- `getSessionUserId()` – same as in `profile.ts` (could move to `src/lib/session.ts` to share).
- `parseItemForm(formData, contentType)` – reads `FormData` (tags arrive as repeated `tags` entries or a comma string) and runs the schema.
- `resolveItemType(typeId, userId)` – loads the type (system or owned by the user), returns its slug, and derives `contentType` from `getItemTypeConfig(slug)`. **The client never chooses `contentType`**; the server derives it, so a link can't be saved as text.
- `assertCollectionOwned(collectionId, userId)` – rejects a collection id that isn't the user's.
- `tagsInput(tags, userId)` – builds `connectOrCreate` on `Tag` by the `userId_name` compound unique, wrapped in `ItemTag` create rows.
- `contentData(parsed)` – maps the parsed union to columns, **nulling the columns of the other content types** so a row never carries stale fields.

### Actions

| Action | Signature | Behaviour |
|--------|-----------|-----------|
| `createItem` | `(prev: ItemActionState, formData) => Promise<ItemActionState>` | Session → resolve type → reject `file` types (`uploadsEnabled: false`, error "File uploads aren't available yet") → validate → check collection → `prisma.item.create` with tags → `refresh()` → `{ success: true, data: { id } }`. Free-tier limits (50 items) and Pro gating hook in here later. |
| `updateItem` | same | Session → `findFirst({ id, userId })` to load the existing item and its type (404-style error if missing) → validate against **its** type's content type → check collection → in a `$transaction`: delete the item's `ItemTag` rows, then `update` with new fields and tags → `refresh()`. The type is immutable on edit in v1 (changing between content types would need a field migration). |
| `deleteItem` | `(prev, formData)` or `(id: string)` | Session → `prisma.item.deleteMany({ where: { id, userId } })` (scoped delete; `count === 0` means not found or not owned) → `refresh()`. `ItemTag` rows cascade. File items will also delete the R2 object once uploads exist. |
| `toggleItemFavorite` / `toggleItemPin` | `(id: string, value: boolean)` | Optional small updates for the card menu; `updateMany({ where: { id, userId }, data })` → `refresh()`. They are field updates, so they belong in the same file. |

All return the project's `{ success, data, error, fieldErrors }` shape inside try/catch, with `console.error` and a generic message on failure, matching `profile.ts`. `ItemActionState` goes in `src/types/items.ts`.

### Revalidation

Nothing is cached (pages use `connection()`, no `"use cache"`), so the action only needs the client router to re-render the current route. `refresh()` from `next/cache` does that from inside a Server Action and also refreshes the `(app)` layout, which updates sidebar counts. If caching is added later, switch to `revalidatePath("/dashboard")` plus `revalidatePath("/items/[type]", "page")`, or tags.

Rate limiting is not required for CRUD by the current spec; `checkRateLimit` from `src/lib/rate-limit.ts` can be added per user if abuse becomes a concern.

## Where type-specific logic lives

| Concern | Lives in | Not in |
|---------|----------|--------|
| Which content type a slug uses | `item-type-config.ts` | actions, routes |
| Which form fields show | `ItemForm` → `fields/*` chosen by `config.editor` | actions |
| Default language, labels, placeholders | config + field components | schemas |
| Rendering content (code block, markdown, link, file) | `ItemPreview` chosen by `config.editor` | `ItemCard` branching inline |
| Field rules (URL protocol, required content) | `validations/items.ts`, by content type | per-slug branches |
| Ownership, auth, nulling other fields | actions (generic) | components |

The actions contain exactly one `switch`, on `contentType` inside `contentData`, and it has three cases.

## Component responsibilities

| Component | Kind | Responsibility |
|-----------|------|----------------|
| `ItemList` | server | Renders `ItemCard`s for the page's items; empty state with a "Create your first <type>" call to action. |
| `ItemCard` | server | Moved from `components/dashboard/` (dashboard imports update). Header (icon, title, pin, favorite), description, tags, date, plus `ItemPreview` in compact mode and `ItemActionsMenu`. Keeps `createElement` for the icon because of the `react-hooks/static-components` lint rule. |
| `ItemPreview` | server | Picks by `config.editor`: `code` → monospace `<pre>` with language label (syntax highlighting later); `markdown` → clamped plain text (Markdown render later); `url` → hostname + external link (`rel="noopener noreferrer"`). A `file` preview (name, size, mime) comes with the R2 feature. |
| `NewItemButton` | client | Opens `ItemDialog` in create mode for the page's type. The top bar's global "New Item" can later open the same dialog with a type picker. |
| `ItemDialog` | client | shadcn `Dialog` (to be added) hosting `ItemForm`; closes on success. |
| `ItemForm` | client | `useActionState(createItem or updateItem)`. Shared fields: title, description, collection select, tags input. Renders the type's fields component in a slot. Hidden `typeId` (create) or `id` (edit). Shows `fieldErrors` and `error` on the form, like the auth and profile forms. |
| `fields/CodeFields` | client | `content` textarea in monospace, `language` input/select with the config default. |
| `fields/MarkdownFields` | client | `content` textarea (a Markdown editor later). |
| `fields/UrlFields` | client | `url` input (`type="url"`). |

**File and Image in v1 (decided 2026-12-04: skipped):** no `FileFields` component, no `file` schema branch. `/items/file` and `/items/image` still resolve and list items (none exist), but `NewItemButton` is replaced by a "File uploads are coming soon" notice when `config.uploadsEnabled` is false, and the action rejects `file` types as a backstop. File/Image fields, preview and R2 storage arrive with the upload feature.
| `ItemActionsMenu` | client | Dropdown: Edit (opens `ItemDialog` with the item), Pin/Unpin, Favorite/Unfavorite, Delete. |
| `DeleteItemDialog` | client | `AlertDialog` confirm that calls `deleteItem`, like `delete-account-dialog.tsx`. |

New shadcn components needed: `dialog`, `textarea`, `select` (and later `tabs`/`sonner` if toasts are adopted).

## Data flow

```
Create / edit
ItemForm (client) ── FormData ──▶ createItem / updateItem (server action)
                                    ├─ auth() → userId
                                    ├─ resolve type → config → contentType
                                    ├─ Zod (by contentType)
                                    ├─ ownership checks (item, collection)
                                    ├─ Prisma write (+ tags, other fields nulled)
                                    └─ refresh()
ItemForm ◀── { success, data, error, fieldErrors } ── dialog closes, list re-renders

Read
/items/[slug] → page.tsx → getItemTypeBySlug → getItemsByType → ItemList → ItemCard → ItemPreview
```

## Security checklist

- `auth()` inside every action; `userId` only from the session.
- Every read and write is filtered by `userId` (`findFirst`/`updateMany`/`deleteMany` with `{ id, userId }`).
- `typeId` must be a system type or the user's own; `collectionId` must be the user's.
- `contentType` derived on the server from the type.
- URLs limited to `http`/`https`, so `javascript:` links can't be stored and rendered.
- Text is rendered through React (escaped); a future Markdown renderer must sanitize HTML.
- `/items/:path*` and `/collections` added to the proxy matcher, with the page-level `auth()` check kept as the real guard.

## Implementation order

1. Route group move and proxy matcher (no behaviour change; verify `/dashboard` still works).
2. Config, validation schemas and the new queries.
3. `/items/[type]` list page with `ItemList`/`ItemCard`/`ItemPreview` (read only).
4. `createItem` + `ItemDialog`/`ItemForm` for text and link types.
5. `updateItem`, `deleteItem`, pin/favorite toggles.

File and Image are out of scope; they come with the R2 upload feature.

## Decisions

- **Route group (2026-12-04):** yes. `dashboard/layout.tsx` moves to `(app)/layout.tsx`; `/dashboard`, `/items/[type]` and `/collections` share the shell. No URL changes.
- **File and Image (2026-12-04):** skipped for v1; added with the R2 upload feature.

## Open questions

1. **Demo user scoping:** dashboard and sidebar queries still use `getDemoUserId()`. CRUD must use the session user, so either switch those pages to the session user first or accept that new items only show on `/items/[type]` until then.
2. **Type change on edit:** v1 keeps the type fixed. Allow changes within the same content type (e.g. snippet ↔ command)?
3. **Feedback:** the coding standards ask for toasts, but existing forms show messages inline. Keep inline, or add `sonner` with this feature?
