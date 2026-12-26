# Proposal: Chart Palette & Highlight Surface Polish

## Why

The bar and line charts on the Project Detail page (`/projects/[id]`) currently use generic `hsl(var(--primary))` / `hsl(var(--destructive))` fills that provide insufficient hue separation across multi-series executive dashboards. In Night Mode, dark chart bars blend into the card surface; in Light Mode, bright series glare on white backgrounds. Executives need clear visual hierarchy so burn rate actuals, margin deltas, and SLA breach counts are instantly distinguishable without cognitive load.

## What Changes

- Introduce a theme-aware chart color palette derived from five carefully chosen hues: deep petrol navy (`#003d5c`), muted indigo-violet (`#594e90`), rose-magenta (`#bc4c96`), coral-red (`#ff5f66`), and amber-gold (`#ffa600`).
- Lift dark-mode tones for each hue so contrast ratios meet WCAG AA on the Night Mode card surface.
- Replace hardcoded `hsl(var(--primary))` / `hsl(var(--destructive))` fills in all three chart components with resolved theme tokens.
- Update Recharts `<Tooltip cursor>` backgrounds, selected row/card highlight surfaces, and legend styling to match the new palette.
- Centralize all chart color tokens in a single theme-aware helper so future charts inherit the same system.

## Capabilities

### New Capabilities

- **chart-palette**: Theme-aware color token system for Recharts-based visualizations on project detail pages, providing distinct hues per series with automatic Light/Night mode adaptation and consistent highlight surfaces across all chart types (bar, line, combo).

### Modified Capabilities

<!-- No existing spec requirements are changing — this is a visual polish that adds new behavioral requirements without altering the functional behavior of workspace-pages or executive-dashboard. -->

## Impact

- **Modified files:**
  - `components/burn-rate-chart.tsx` — palette tokens, tooltip cursor, legend styling
  - `components/margin-chart.tsx` — palette tokens, tooltip cursor, legend styling
  - `components/ticket-volume-chart.tsx` — palette tokens, tooltip cursor, legend styling
  - `app/projects/[id]/project-detail-client.tsx` — row/card highlight surfaces
  - `app/changelog/page.tsx` — add v0.3.3 release entry (plain-language changelog update)
- **New files:**
  - `lib/chart-theme.ts` — theme-aware color token helper
- **No changes to:** financial engine, Supabase schemas, CSV/PDF parsers, OmniRoute routing, or unrelated pages.
