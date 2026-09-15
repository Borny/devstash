# Current Feature

<!-- Feature Name -->

Dashboard UI Phase 3

## Status

<!-- Not Started|In Progress|Completed -->

In Progress

## Goals

<!-- Goals & requirements -->

Phase 3 of 3 for the dashboard UI layout. Use the screenshot referenced below for how it should look. Use the data from the mock data file referenced below. Just import it directly for now until we implement a database.

- The main area to the right
- Recent collections
- Pinned Items
- 10 Recent items
- 4 stats cards at the top for number of items, collections, favorite items and favorite collections (Not in screenshot)

## Notes

<!-- Any extra notes -->

- Full spec: `context/features/dashboard-phase-3-spec.md`
- References: `context/screenshots/dashboard-ui-main.png`, `context/project-overview.md`, `src/lib/mock-data.ts`, `context/features/dashboard-phase-1-spec.md`, `context/features/dashboard-phase-2-spec.md`

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Added `src/lib/mock-data.ts` with mock user, item types, collections, and pinned items for the dashboard UI
- **Dashboard UI Phase 1**: initialized shadcn/ui, added the `/dashboard` route with a top bar (search input + "New Item" button, display only) and sidebar/main placeholders, defaulted the app to dark mode. Build and lint pass; merged to `main`
- **Dashboard UI Phase 2**: replaced the sidebar placeholder with a working collapsible sidebar (item type links to `/items/TYPE`, favorite/recent collections, user avatar area) that becomes an overlay drawer on mobile, wired a toggle button into the top bar, and added a minimal `/items/[type]` stub route so the type links resolve. Build and lint pass
