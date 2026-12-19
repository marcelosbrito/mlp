# Proposal — Left Sidebar Navigation & Workspace Pages

## Why

The MLP application currently renders as a single-page dashboard (`/`) with no persistent navigation to other operational areas. Executives and operators must rely on browser URLs or external links to reach project details, contract repositories, SLA governance tables, hours/tickets ledgers, data ingestion hubs, and AI risk insights. This creates friction in the daily workflow and prevents the app from functioning as a true **Executive Operations Workspace**.

Adding a persistent left sidebar navigation consolidates all core operational pages under one shell, reduces route discovery time, and establishes a clear information hierarchy: Overview → Operations → Ingestion & AI Intelligence.

## What Changes

- Introduce a persistent left-hand sidebar (`w-64` expanded / `w-16` icon-only rail on desktop; slide-over drawer on mobile) alongside the existing sticky header and minimal footer.
- Create six new workspace pages that do not yet exist: `/contracts`, `/sla-clauses`, `/operations`, `/imports`, `/insights`. The `/projects` page already exists as a detail route — it will be promoted to a portfolio-level table view at `app/projects/page.tsx`.
- Wire each new page to existing Supabase tables, deterministic financial engine functions, and OmniRoute free-tier AI extraction pipelines.
- Enforce human-in-the-loop SLA clause governance: approving/rejecting clauses on `/sla-clauses` persists to Supabase and recalculates the parent project's deterministic SLA exposure.
- Preserve all existing behavior: sticky header with Night Mode toggle, minimal footer links (`/changelog`, `/faq`, `/privacy`), deterministic financial formulas, OmniRoute free-tier routing rules, and no third-party UI libraries.

## Capabilities

### New Capabilities

- **workspace-pages**: Defines the six new operational workspace pages (`/contracts`, `/sla-clauses`, `/operations`, `/imports`, `/insights`) plus promoted portfolio table at `/projects`. Each page renders real or seeded Supabase data, supports interactive tables with search/filter/sort, and provides clear empty states with CTAs.

- **sidebar-navigation**: Defines the persistent left sidebar navigation shell — collapsible desktop rail (`w-64` ↔ `w-16`), mobile slide-over drawer, active-route highlighting via `usePathname()`, accessible landmarks (`<aside aria-label="Workspace navigation">` + `<nav>`), keyboard navigation with visible focus rings, and Material Symbols Outlined iconography.

### Modified Capabilities

- **global-layout**: Extends the existing global layout spec to include the persistent left sidebar alongside the sticky header and minimal footer. The sidebar is persistent across all routes (including static pages) for fast executive navigation. Active link visual state uses `bg-slate-200/70 dark:bg-slate-800/80` with a subtle left accent indicator and `aria-current="page"`.

## Impact

- **App shell**: `app/layout.tsx` — new sidebar component, mobile drawer, route-aware active-link highlighting.
- **New pages**: `app/projects/page.tsx`, `app/contracts/page.tsx`, `app/sla-clauses/page.tsx`, `app/operations/page.tsx`, `app/imports/page.tsx`, `app/insights/page.tsx`.
- **Components**: New sidebar, drawer, and page-shell components under `components/`.
- **Existing pages preserved**: `/changelog`, `/faq`, `/privacy` remain untouched; `/projects/[id]` detail routes unchanged.
- **APIs**: No new API routes required — all pages consume existing Supabase tables and deterministic engine functions directly from the client or existing API endpoints.
- **Dependencies**: No new npm packages. Uses existing Material Symbols Outlined, Tailwind CSS v4, @base-ui/react primitives.
