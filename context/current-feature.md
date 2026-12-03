# Current Feature: Auth UI - Sign In, Register & Sign Out

## Status

<!-- Not Started|In Progress|Completed -->

In Progress

## Goals

<!-- Goals & requirements -->

- Replace the NextAuth default pages with a custom UI
- **Sign in page (`/sign-in`)**:
  - Email and password fields
  - "Sign in with GitHub" button
  - Link to the register page
  - Form validation with error display (including failed sign-in)
- **Register page (`/register`)**:
  - Name, email, password and confirm password fields
  - Validation: passwords match, email format
  - Submits to `/api/auth/register`
  - Redirects to `/sign-in` on success
- **Sidebar bottom user area** (replace `mockUser` with the session user):
  - Avatar: GitHub `image` if present, otherwise initials from the name ("Brad Traversy" → "BT")
  - User name
  - Dropdown (opening upward) on avatar click with a "Sign out" option
  - Link to `/profile`
- Reusable avatar component that handles both the image and the initials case
- Sign out logs the user out and redirects

## Notes

<!-- Any extra notes -->

- Spec: `context/features/auth-spec-files/auth-phase-3-spec.md`
- Point NextAuth `pages.signIn` at `/sign-in`, and update `src/proxy.ts`, which currently redirects to `/api/auth/signin`
- Existing pieces: `/api/auth/register` and the Zod schemas in `src/lib/validations/auth.ts` (reuse them for client-side validation), the shadcn `Avatar`, `Input` and `Button`, and a local `initials()` helper in `sidebar.tsx`
- No shadcn `dropdown-menu` or `label` component yet; add via the shadcn CLI
- `/profile` doesn't exist yet
- Spec ambiguities to settle at start:
  - "Clicking on the icon should go to /profile" conflicts with "dropdown on avatar click". Plan: the avatar opens the dropdown, and the dropdown has a Profile link plus Sign out
  - Testing step 4 says "avatar shows in top bar", but the requirements put it at the bottom of the sidebar. Plan: sidebar only
  - Whether to create a stub `/profile` page so the link resolves
- Testing:
  1. `/sign-in` renders the custom page
  2. GitHub sign-in works
  3. Email/password sign-in works
  4. Avatar shows (GitHub image or initials)
  5. Clicking the avatar opens the dropdown
  6. "Sign out" logs out and redirects
  7. `/register` creates an account and redirects to `/sign-in`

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
- **Auth Credentials - Email/Password Provider**: added the NextAuth Credentials provider (edge-safe placeholder `authorize` in `src/auth.config.ts`, overridden in `src/auth.ts` with bcryptjs validation against `User.password`; OAuth-only users without a password are rejected) and `POST /api/auth/register` (Zod validation, matching passwords, lowercased email, 409 on duplicates including the create race, bcrypt hash with 12 rounds, `{ success, data, error }` JSON). Installed `zod` (v4); added `src/lib/password.ts` and `src/lib/validations/auth.ts`. No migration needed. Tested register, sign-in redirect to `/dashboard`, wrong password, and GitHub redirect. Build and lint pass; merged to `main`
