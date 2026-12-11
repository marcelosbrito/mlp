# Proposal: UI Polish — Sticky Header, Night Mode, Footer & Supporting Pages

## Why

The MTP (AI SLA & Margin Leakage Predictor) portfolio application has a functional core but lacks the visual polish expected of a production-grade executive dashboard. The header does not persist during scrolling, there is no night mode toggle, no global footer, and no supporting pages for Changelog, FAQ, or Privacy. This polish pass elevates the project from a working prototype to a complete, credible portfolio application suitable for public demonstration.

## What Changes

- **Sticky header** with scroll-triggered translucent glass effect (`backdrop-filter: blur`, semi-transparent background, subtle border/shadow) that remains visible and readable over all page content.
- **Night Mode toggle** in the header using `Material Symbols Outlined` icons, persisted to `localStorage`, synced with `document.documentElement.classList("dark")` without layout shift.
- **Executive neutral color palette** for both Light mode (cool alabaster/slate) and Night mode (deep obsidian-slate), applied globally via CSS custom properties — no bright/vibrant reference colors copied from external sources.
- **Minimal footer** rendered globally with MTP wordmark, internal navigation links (Changelog, FAQ, Privacy), creator attribution ("Created by Marcelo Brito" linking to X profile), and three social icons (GitHub, X, LinkedIn) opening externally with `target="_blank" rel="noopener noreferrer"`.
- **Three supporting pages**: `/changelog` (chronological release history derived from actual project evidence), `/faq` (accessible accordion with semantic `<button>` elements), `/privacy` (honest data-handling disclosure). All share the global header/footer layout.
- **Material Symbols Outlined** font loaded via Google Fonts stylesheet in root layout, used for Night Mode toggle and FAQ expand/collapse indicators — no new npm packages installed.

## Capabilities

### New Capabilities

- **executive-ui**: Global UI polish covering sticky translucent header with scroll transparency, Night Mode toggle persisted to localStorage, executive neutral color tokens for light/night modes, minimal global footer with internal navigation links, creator attribution, and social icons, plus three supporting pages (Changelog, FAQ, Privacy) sharing the same layout structure.

### Modified Capabilities

<!-- None — no existing spec-level requirements are changed -->

## Impact

- **Modified files**: Root layout (`app/layout.tsx`), global CSS/theme tokens, new header component with scroll/Night Mode state, new footer component, three page routes (`app/changelog/page.tsx`, `app/faq/page.tsx`, `app/privacy/page.tsx`).
- **New dependencies**: Google Fonts stylesheet link (Material Symbols Outlined) — no npm packages installed.
- **Unaffected**: Deterministic financial engine, CSV/PDF ingestion, OmniRoute routing, Supabase schema, authentication, demo seed logic, existing dashboard KPI cards and contract review workflow.
