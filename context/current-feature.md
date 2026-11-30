# Current Feature

<!-- Feature Name -->

Seed Data

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

Populate the database with sample data for development and demos, per `context/features/seed-spec.md`.

- Add `prisma/seed.ts`, run with `npx prisma db seed`
- Seed the 7 system item types with the spec's names, Lucide icon names and colors (`isSystem: true`, `userId: null`)
- Seed the demo user `demo@devstash.io` (password hashed with bcryptjs, 12 rounds)
- Seed 5 collections with 18 items: React Patterns, AI Workflows, DevOps, Terminal Commands, Design Resources
- Add `scripts/test-db.ts` (`npm run db:test`) to check the connection and print row counts
- Safe to re-run: updates system types, the user and collections in place, and replaces the demo user's items

## Notes

<!-- Any extra notes -->

- `@@unique([slug, userId])` does not stop duplicates when `userId` is null (Postgres treats NULLs as distinct), and Prisma `upsert` cannot match on a null compound key, so the seed looks up each type by slug among system types and updates or creates it
- Prisma 7 configures the seed command in `prisma.config.ts` (`migrations.seed`) and no longer runs it automatically after `migrate dev`

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Added `src/lib/mock-data.ts` with mock user, item types, collections, and pinned items for the dashboard UI
- **Dashboard UI Phase 1**: initialized shadcn/ui, added the `/dashboard` route with a top bar (search input + "New Item" button, display only) and sidebar/main placeholders, defaulted the app to dark mode. Build and lint pass; merged to `main`
- **Dashboard UI Phase 2**: replaced the sidebar placeholder with a working collapsible sidebar (item type links to `/items/TYPE`, favorite/recent collections, user avatar area) that becomes an overlay drawer on mobile, wired a toggle button into the top bar, and added a minimal `/items/[type]` stub route so the type links resolve. Build and lint pass
- **Dashboard UI Phase 3**: filled the main area with stats cards, recent collections, pinned items, and the 10 most recent items from mock data, added a shared `ItemCard`, and animated the sidebar toggle. Build and lint pass; merged to `main`
- **Prisma + Neon PostgreSQL Setup**: added Prisma 7 with the Neon driver adapter (`src/lib/prisma.ts`, pooled `DATABASE_URL` at runtime, `DIRECT_URL` for migrations via `prisma.config.ts`), the initial schema from the project overview plus NextAuth models with indexes and cascade deletes, and the `init` migration applied to the Neon dev branch. Build and lint pass; merged to `main`
- **Seed Data**: added `prisma/seed.ts` (7 system item types with Lucide icon names, the `demo@devstash.io` user hashed with bcryptjs, and 5 collections with 18 items per `context/features/seed-spec.md`), safe to re-run; added `scripts/test-db.ts` (`npm run db:test`); keyed `type-icons.ts` and mock data by Lucide component name. Build and lint pass; merged to `main`
