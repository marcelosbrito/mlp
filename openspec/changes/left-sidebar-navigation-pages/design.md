# Design — Left Sidebar Navigation & Workspace Pages

## Context

The current app shell (`app/layout.tsx`) renders a three-part vertical stack: `<Header />` → `<main>` with page content → `<Footer />`. The header contains the MLP brand wordmark on the left and a `NightModeToggle` on the right. No sidebar or secondary navigation exists. Six workspace pages (`/contracts`, `/sla-clauses`, `/operations`, `/imports`, `/insights`) do not exist in `app/`; only `/projects/[id]` detail routes exist, with no portfolio-level table at `/projects/page.tsx`.

Material Symbols Outlined and TASA Orbiter fonts are already loaded in the `<head>` of `layout.tsx`. Tailwind CSS v4 with `@base-ui/react` primitives is the UI foundation. No third-party icon or table libraries are installed.

## Goals / Non-Goals

**Goals:**
- Introduce a persistent left sidebar that coexists with the existing sticky header and minimal footer across all routes.
- Create six new workspace pages wired to existing Supabase tables, deterministic financial engine functions, and OmniRoute free-tier AI pipelines.
- Promote `/projects` from a detail-only route (`/projects/[id]`) to include a portfolio-level table at `app/projects/page.tsx`.
- Enforce human-in-the-loop SLA clause governance with reactive risk score updates.

**Non-Goals:**
- No new database migrations or schema changes — all pages consume existing tables.
- No new npm packages — only Material Symbols Outlined (already loaded), Tailwind CSS v4, and `@base-ui/react` primitives.
- No modifications to deterministic financial formulas in the financial engine.
- No paid AI models or local runtime endpoints — OmniRoute free-tier routing rules unchanged.
- No changes to `/changelog`, `/faq`, `/privacy` page content (sidebar is added around them, not inside).

## Decisions

### 1. Sidebar component location and structure
**Decision:** Create `components/ui/sidebar.tsx` as a client component (`"use client"`) that manages its own collapsed state via `localStorage` persistence and renders the three-group link structure. A sibling `components/ui/mobile-drawer.tsx` handles the mobile slide-over overlay.

**Rationale:** The sidebar must persist collapse state across page navigations (desktop) and be independently closable on mobile. Keeping it as a client component avoids SSR hydration issues with `localStorage`. Placing both in `components/ui/` follows the existing pattern (`header.tsx`, `footer.tsx`).

**Alternatives considered:**
- *Server component with URL-based state:* Would require route changes to toggle collapse, losing instant UX feedback. Rejected.
- *Single monolithic shell component:* Mixing sidebar + drawer + page wrapper in one file would exceed complexity thresholds. Split into three focused components: `sidebar.tsx`, `mobile-drawer.tsx`, and a new `page-shell.tsx` layout wrapper.

### 2. App shell restructuring via `page-shell.tsx`
**Decision:** Create `components/ui/page-shell.tsx` as the new root layout component that wraps `<Header />`, `<Sidebar />`, `<MobileDrawer />`, and `<Footer />` around `{children}` in a CSS grid or flex column layout. Replace the current inline shell in `app/layout.tsx` with an import of this component.

**Rationale:** Extracting the shell into a dedicated component makes it easier to maintain the sidebar/header/footer relationship without bloating `layout.tsx`. The component uses a CSS grid: header spans full width, body row contains sidebar + `<main>`, footer spans full width.

```
┌──────────────────────────────────────────────┐  ← Header (fixed top-0)
│                                              │
├──────────┬───────────────────────────────────┤
│ Sidebar  │   <main> page content             │  ← flex row, sidebar w-64/w-16
│          │                                   │
│          │                                   │
├──────────┴───────────────────────────────────┤
│ Footer                                       │  ← minimal footer
└──────────────────────────────────────────────┘
```

**Alternatives considered:**
- *Inline modification of `layout.tsx`:* Would work but mixes navigation logic with root layout metadata. Rejected for maintainability.

### 3. Active route detection via `usePathname()`
**Decision:** Use Next.js `usePathname()` hook inside the sidebar component to determine active links. Each link compares its `href` against the current pathname, applying the active visual state (`bg-slate-200/70 dark:bg-slate-800/80`, `font-semibold`, left accent border).

**Rationale:** `usePathname()` is a Next.js App Router primitive that updates reactively on client-side navigation. No router event listeners or custom state management needed.

### 4. Mobile drawer implementation
**Decision:** Implement the mobile drawer as an overlay component using Tailwind CSS `fixed inset-0 z-[60]` with a semi-transparent backdrop (`bg-black/30`) and a white/dark panel (`w-72`). The hamburger button in the header toggles a boolean state passed via a lightweight context or direct prop drilling (single-level depth makes context unnecessary).

**Rationale:** Drawer must close on Escape key and route navigation. Using `useEffect` with a `keydown` listener for Escape and Next.js router events (`useRouter().events.onNavigate`) ensures automatic closure without manual cleanup per page.

### 5. Page implementation pattern
**Decision:** Each workspace page follows a consistent pattern:
1. Client component that fetches data from existing Supabase client (via `@supabase/ssr` or direct `createClient`).
2. A data table using `@base-ui/react` primitives (`Table`, `TableCell`, `TableRow`) with Tailwind CSS styling.
3. Search input and filter pills rendered above the table.
4. Empty state with primary CTA button when no data exists.

**Rationale:** Consistent patterns reduce cognitive load for implementers and make future page additions predictable. Using existing Supabase client avoids new API routes. `@base-ui/react` primitives are already in the project's UI library.

### 6. SLA clause approval/rejection flow
**Decision:** Inline action buttons on each row call a server action or `POST /api/projects/[id]/clauses/[clauseId]/approve` endpoint (create if not exists) that updates the `status` column in the `sla_clauses` table and triggers deterministic recalculation of SLA exposure via existing financial engine functions.

**Rationale:** The spec requires immediate persistence and reactive risk score updates. Server actions or API endpoints keep the logic server-side where Supabase service role access is available, avoiding client-side RLS bypass risks.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Sidebar adds ~20KB of new component code to bundle size | Tree-shakeable; only sidebar + drawer components loaded on first render. No heavy dependencies. |
| Mobile drawer could conflict with existing header interactions | Drawer uses `z-[60]` (above header's `z-50`) and `pointer-events-auto` backdrop ensures clean tap-through behavior. |
| New pages querying Supabase directly may expose RLS violations | All queries use the existing anon key with proper RLS policies already defined in migrations. No service role exposure on client. |
| SLA clause approval without a dedicated API endpoint could require new routes | Create minimal `POST /api/clauses/[id]/approve` and `POST /api/clauses/[id]/reject` endpoints — each is 10 lines of Supabase update + financial recomputation call. |
| Sidebar persistent across static pages (`/changelog`, `/faq`, `/privacy`) may feel unexpected | Spec explicitly requires this for fast executive navigation. The sidebar's "OVERVIEW → Executive Dashboard" link provides immediate return to home from any route. |

## Migration Plan

1. **Phase 1 — Shell:** Create `page-shell.tsx`, `sidebar.tsx`, `mobile-drawer.tsx`. Update `app/layout.tsx` to import and render the new shell. Verify existing pages (`/`, `/projects/[id]`, static pages) still render correctly with sidebar visible.
2. **Phase 2 — Pages:** Create all six workspace page files in `app/`. Wire each to Supabase data via client-side queries. Verify seed data populates each table meaningfully.
3. **Phase 3 — Interactions:** Implement SLA clause approve/reject endpoints, PDF upload CTA wiring, CSV import validation feedback, and AI insights quota-exhaustion fallback banner.
4. **Verification:** Run `npm run lint`, `npm test`, `npm run build`. Verify E2E tests pass (`npm run test:e2e`). Confirm no live AI quota consumption in unit tests.

## Open Questions

None identified. All technical decisions are resolvable within existing constraints (no new packages, no schema changes, OmniRoute free-tier only).
