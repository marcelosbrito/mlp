# Design: Chart Palette & Highlight Surface Polish

## Context

The three chart components (`BurnRateChart`, `MarginChart`, `TicketVolumeChart`) currently use Tailwind CSS utility classes (`hsl(var(--primary))`, `hsl(var(--destructive))`) for bar and line fills. These generic tokens provide no hue differentiation across multi-series charts, and their computed RGB values shift unpredictably between Light and Night modes due to the inverted HSL definitions in `app/globals.css`.

The application already has a working Night Mode toggle (stored in `localStorage` under `"mtp-theme"`) that adds/removes the `"dark"` class on `document.documentElement`. The chart components are rendered inside `<ProjectDetailClient>` which lives at `/projects/[id]`, scoped to the workspace pages.

## Goals / Non-Goals

**Goals:**
- Centralize all chart color tokens in a single theme-aware helper module.
- Replace hardcoded palette fills across all three chart components with resolved hex values from the five-token system.
- Update tooltip cursor, legend styling, and gridline opacity to match the new visual hierarchy.
- Ensure WCAG AA contrast ratios for all chart elements in both Light and Night modes.

**Non-Goals:**
- Adding new chart types or data sources.
- Modifying financial calculations (burn rate, margin, SLA exposure).
- Changing Supabase schemas, CSV/PDF parsers, or OmniRoute routing.
- Altering pages outside `/projects/[id]` (except shared theme tokens if already centralized).
- Introducing new charting libraries or icon packs.

## Decisions

### Decision 1: Centralized theme helper vs inline CSS variables

**Choice:** Create `lib/chart-theme.ts` exporting a pure function `getChartColors(mode: 'light' | 'dark'): ChartPalette` that returns resolved hex/RGBA values for all chart elements. Each chart component calls this function on mount and passes the result as props to Recharts components.

**Rationale:**
- Inline CSS custom properties would require re-rendering the entire page when mode changes (since Tailwind's `hsl(var(--chart-X))` is resolved at build time, not runtime).
- A JS helper gives us exact hex control per series and avoids CSS variable cascade issues.
- The function is pure and deterministic — no side effects, easy to test with Vitest.

**Alternatives considered:**
- *CSS-only approach*: Define `--chart-primary-light`, `--chart-primary-dark` etc. in globals.css and reference via `hsl(var(--chart-primary))`. Rejected because Tailwind's JIT compiler resolves these at build time; runtime mode switching would not update chart fills without a full page re-render.
- *Recharts CSS override*: Inject `<style>` tags with `.recharts-surface rect { fill: ... }`. Rejected as fragile and hard to maintain across library updates.

### Decision 2: Palette token structure

**Choice:** Export a typed record mapping semantic roles to hex strings, plus helper functions for RGBA variants (tooltip cursor) and opacity-adjusted variants (gridlines).

```typescript
export interface ChartPalette {
  // Series fills
  primaryBaseline: string;    // #003d5c / #3b82b8
  secondaryActual: string;    // #594e90 / #7c70c2
  scopeSecondary: string;     // #bc4c96 / #d46cb0
  riskAlert: string;          // #ff5f66 / #ff7a80
  warningThreshold: string;   // #ffa600 / #ffb733
  
  // Highlight surfaces (RGBA)
  tooltipCursorLight: string; // rgba(0, 61, 92, 0.08)
  tooltipCursorDark: string;  // rgba(124, 112, 194, 0.14)
  
  // Gridlines (hex with low opacity)
  gridLight: string;          // #e2e8f0
  gridDark: string;           // #1e293b
  
  // Tooltip container
  tooltipBgLight: string;     // #ffffff
  tooltipBgDark: string;      // #111827
  tooltipBorderLight: string; // #e2e8f0
  tooltipBorderDark: string;  // #1e293b
  
  // Row/card highlight
  rowHighlightLight: string;  // #eef4f8
  rowHighlightDark: string;   // #172233
  rowBorderLight: string;     // #b8ceda
  rowBorderDark: string;      // #2e4a66
}
```

**Rationale:** Explicit naming per semantic role makes it impossible to accidentally swap series colors. The interface documents the contract between the helper and chart components.

### Decision 3: Mode detection strategy

**Choice:** Use `window.matchMedia('(prefers-color-scheme: dark)')` as a fallback, but read the stored `"mtp-theme"` value from `localStorage` first (matching the existing Night Mode toggle behavior). On server-side rendering, default to Light mode.

```typescript
function getActiveMode(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem('mtp-theme');
  if (stored) return stored === 'dark' ? 'dark' : 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
```

**Rationale:** This matches the existing toggle behavior exactly. The `useEffect` + state pattern in chart components ensures re-renders when mode changes without requiring a full page reload.

### Decision 4: Chart component refactoring approach

**Choice:** Each chart component wraps its Recharts `<BarChart>` / `<LineChart>` in a `useTheme()` hook that returns the current palette, then passes resolved values to individual `<Bar>`, `<Line>`, `<Tooltip>`, and `<Legend>` children. No prop drilling from parent components — each chart is self-contained.

**Rationale:** Keeps changes localized to each component file. The parent (`project-detail-client.tsx`) does not need to know about palette tokens. This minimizes the blast radius of any future palette changes.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Palette colors may not meet WCAG AA contrast on all card surfaces | Pre-computed dark-mode tones are lifted specifically for this purpose; validate with a contrast checker before implementation |
| `localStorage` read during SSR causes hydration mismatch | Guard with `typeof window === 'undefined'` check; default to Light mode on server |
| Recharts `<Tooltip cursor>` fill may not respect RGBA in all browsers | Use standard CSS `rgba()` syntax which is universally supported; fallback to solid color if needed |
| Legend text color may conflict with new palette hues | Legend uses `hsl(var(--foreground))` (the existing global foreground token) — no change needed |

## Migration Plan

1. Create `lib/chart-theme.ts` with the palette interface and helper function.
2. Update each chart component to import the theme helper, add a `useEffect` listener for mode changes, and pass resolved tokens to Recharts elements.
3. Update `project-detail-client.tsx` row/card highlight surfaces (no chart changes needed here — just CSS class updates on selected rows).
4. Run `npm run build` to verify no TypeScript errors.
5. Manually verify all three charts in both Light and Night modes.

**Rollback:** If issues arise, revert the three chart component files and delete `lib/chart-theme.ts`. The existing `hsl(var(--primary))` fills remain functional as a fallback.

## Open Questions

None identified. All technical decisions can be resolved during implementation without changing the specs or approach.
