# Current Feature

<!-- Feature Name -->

Dashboard Database Data (Collections, Items, Stats & Sidebar)

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

Replace the mock collections and items in the dashboard main area with real data from Neon via Prisma, per `context/features/dashboard-collections-spec.md`, `context/features/dashboard-items-spec.md` and `context/features/stats-sidebar-spec.md`.

- Add `src/lib/db/collections.ts` with the data fetching functions
- Fetch collections directly in the dashboard server component
- Show the 6 most recently updated collections, keeping the current card design
- Card border color comes from the most-used item type in the collection
- Show small icons of every item type in the collection
- Add `src/lib/db/items.ts` with pinned items, the 10 most recent items, and item stats
- Item card icon and border come from the item type; show the item's tags, pin and favorite markers
- Hide the Pinned section when there are no pinned items
- All four stats cards come from the database
- Sidebar lists the system item types with icons and counts, linking to `/items/[slug]`
- Sidebar shows favorite collections with a star (hidden when there are none) and the 5 most recent other collections with a colored dot from their most-used type
- "View all collections" link under the list goes to `/collections` (stub page for now)
- The sidebar user area stays on mock data until auth exists

## Notes

<!-- Any extra notes -->

- There is no auth yet, so queries are scoped to the seeded demo user (`demo@devstash.io`) until login exists
- The dashboard layout and page call `connection()` so it renders per request instead of being prerendered at build time with stale data

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Added `src/lib/mock-data.ts` with mock user, item types, collections, and pinned items for the dashboard UI
- **Dashboard UI Phase 1**: initialized shadcn/ui, added the `/dashboard` route with a top bar (search input + "New Item" button, display only) and sidebar/main placeholders, defaulted the app to dark mode. Build and lint pass; merged to `main`
- **Dashboard UI Phase 2**: replaced the sidebar placeholder with a working collapsible sidebar (item type links to `/items/TYPE`, favorite/recent collections, user avatar area) that becomes an overlay drawer on mobile, wired a toggle button into the top bar, and added a minimal `/items/[type]` stub route so the type links resolve. Build and lint pass
- **Dashboard UI Phase 3**: filled the main area with stats cards, recent collections, pinned items, and the 10 most recent items from mock data, added a shared `ItemCard`, and animated the sidebar toggle. Build and lint pass; merged to `main`
- **Prisma + Neon PostgreSQL Setup**: added Prisma 7 with the Neon driver adapter (`src/lib/prisma.ts`, pooled `DATABASE_URL` at runtime, `DIRECT_URL` for migrations via `prisma.config.ts`), the initial schema from the project overview plus NextAuth models with indexes and cascade deletes, and the `init` migration applied to the Neon dev branch. Build and lint pass; merged to `main`
- **Seed Data**: added `prisma/seed.ts` (7 system item types with Lucide icon names, the `demo@devstash.io` user hashed with bcryptjs, and 5 collections with 18 items per `context/features/seed-spec.md`), safe to re-run; added `scripts/test-db.ts` (`npm run db:test`); keyed `type-icons.ts` and mock data by Lucide component name. Build and lint pass; merged to `main`
- **Dashboard Database Data**: replaced the dashboard mock data with Neon via Prisma. Added `src/lib/db/` (collections, items, demo user lookup); collection cards and sidebar dots use the most-used item type color; item cards use their type icon/color with tags, pin and favorite; Pinned and sidebar Favorites hide when empty; all stats come from the database; sidebar lists system types with counts linking to `/items/[slug]` and a "View all collections" link to a stub `/collections` page. Queries are scoped to the demo user until auth exists; the sidebar user area is still mock data. Build and lint pass; merged to `main`
