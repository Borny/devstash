# Current Feature: Auth Credentials - Email/Password Provider

## Status

<!-- Not Started|In Progress|Completed -->

In Progress

## Goals

<!-- Goals & requirements -->

- Add a Credentials provider for email/password sign-in alongside GitHub
- `auth.config.ts`: add the Credentials provider with an `authorize: () => null` placeholder (edge-safe)
- `auth.ts`: override the Credentials provider with real bcryptjs validation against the user's stored password
- Ensure `User.password` exists (add via migration only if missing)
- Add `POST /api/auth/register` accepting `name`, `email`, `password`, `confirmPassword`:
  - Validate the passwords match
  - Reject an email that already exists
  - Hash the password with bcryptjs and create the user
  - Return a success/error JSON response
- GitHub OAuth keeps working

## Notes

<!-- Any extra notes -->

- Spec: `context/features/auth-spec-files/auth-phase-2-spec.md`
- `User.password String?` is already in the schema, so no migration should be needed
- bcryptjs is already installed (used by `prisma/seed.ts`)
- Coding standards say to validate inputs with Zod, which isn't installed yet
- Testing:
  1. Register via curl: `POST /api/auth/register` with `{"name":"Test","email":"test@test.com","password":"password123","confirmPassword":"password123"}`
  2. Go to `/api/auth/signin` and sign in with email/password
  3. Verify the redirect to `/dashboard`
  4. Verify GitHub OAuth still works
- Reference: <https://authjs.dev/getting-started/authentication/credentials>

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
- **Code Review Quick Wins**: low-risk cleanups from the code-reviewer findings. Removed the unused Geist fonts, added `ItemCardProps`/`TopBarProps`, scoped `getTypeCountsByCollection` by `userId` and skipped the query for an empty list, pluralized collection counts, hid empty descriptions, trimmed `mock-data.ts` to `mockUser`, replaced the inline home page style, and made `prisma.ts` throw when `DATABASE_URL` is missing. Kept `createElement` in `ItemCard` because the `react-hooks/static-components` lint rule rejects the alternative. Build and lint pass; merged to `main`
- **Auth Setup - NextAuth + GitHub Provider**: added NextAuth v5 (`next-auth@beta`) with `@auth/prisma-adapter` using the split config pattern (edge-safe `src/auth.config.ts` with the GitHub provider; `src/auth.ts` with the Prisma adapter, JWT sessions and `user.id` on the session), the `/api/auth/[...nextauth]` route handlers, and `src/proxy.ts` redirecting unauthenticated `/dashboard/*` requests to the default sign-in page with a `callbackUrl`. Session/JWT types augmented in `src/types/next-auth.d.ts` (JWT via `@auth/core/jwt`). Dashboard data is still scoped to the demo user. Build and lint pass; merged to `main`
