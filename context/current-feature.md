# Current Feature: Code Review Quick Wins

<!-- Feature Name -->

Code Review Quick Wins

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

Low-risk cleanups from the code-reviewer findings. No visual redesign, no schema changes, no behavior changes beyond the small text/spacing fixes listed.

- Remove the unused `Geist` and `Geist_Mono` fonts from `src/app/layout.tsx`
- Add `ItemCardProps` and `TopBarProps` interfaces in `item-card.tsx` and `top-bar.tsx` instead of inline prop types
- In `getTypeCountsByCollection` (`src/lib/db/collections.ts`), also filter by `userId` and return an empty map early when there are no collection IDs, so no query runs on an empty list
- Pluralize the collection card count ("1 item" / "2 items")
- Only render the description `<p>` in collection and item cards when a description exists
- Trim `src/lib/mock-data.ts` to `mockUser` and its type (the rest is unused since the dashboard reads from the database)
- Replace the inline `style={{ color: "red" }}` in `src/app/page.tsx` with a Tailwind class
- Throw a clear error in `src/lib/prisma.ts` when `DATABASE_URL` is missing

## Notes

<!-- Any extra notes -->

- The review found no N+1 queries. The closest issue is the empty-list case in `getTypeCountsByCollection` above
- Auth is not implemented yet, so queries stay scoped to the demo user; the `userId` filter only adds a safeguard
- Left out on purpose:
  - Mobile sidebar starting open, and `inert` on the closed sidebar: behavior changes, better as their own fix
  - Limit on pinned items, a `position` column for type order, seeding pinned/favorite data: these change data or the schema
- Dropped the icon consistency change: `const Icon = getTypeIcon(...)` at the top of `ItemCard` fails the `react-hooks/static-components` lint rule, so `createElement` there is intentional
- Dynamic inline `style` for database colors stays, per the coding standards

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
- **Add Pro Badge to Sidebar**: added a subtle outline shadcn `Badge` reading `PRO` right after the File and Image type names in the sidebar (matched by slug via `PRO_TYPE_SLUGS`); display only, no access restriction. Build and lint pass; merged to `main`
