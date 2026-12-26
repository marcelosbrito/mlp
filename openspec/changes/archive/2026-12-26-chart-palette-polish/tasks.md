# Tasks: Chart Palette & Highlight Surface Polish

## 1. Create theme-aware chart helper module

- [x] 1.1 Create `lib/chart-theme.ts` with the `ChartPalette` interface, palette constants for Light/Night modes, and `getChartColors(mode)` export function — verify TypeScript compiles without errors
- [x] 1.2 Add a `useChartTheme()` hook that reads `localStorage.getItem('mtp-theme')`, falls back to `prefers-color-scheme`, and returns the resolved palette — verify it returns correct hex values for both modes in a Vitest unit test

## 2. Update Burn Rate chart component

- [x] 2.1 Replace `fill="hsl(var(--primary))"` on the "Committed Hours" `<Bar>` with the theme token `primaryBaseline` and `fill="hsl(var(--destructive))"` on the "Actual Hours" `<Bar>` with `secondaryActual` — verify bars render in correct colors in both modes
- [x] 2.2 Update `<Tooltip cursor={{ fill: ... }} />` to use the mode-aware tooltip cursor color from the palette — verify hover band is legible without washing out adjacent bars
- [x] 2.3 Apply `tabular-nums` to XAxis and YAxis tick labels — verify numeric widths do not shift on hover

## 3. Update Gross Margin chart component

- [x] 3.1 Replace `<Line>` stroke and dot fill with the theme token `secondaryActual` (indigo-violet) — verify line renders in correct color in both modes
- [x] 3.2 Update `<Tooltip cursor={{ fill: ... }} />` to use the mode-aware tooltip cursor color from the palette — verify hover band is legible without washing out adjacent bars
- [x] 3.3 Apply `tabular-nums` to XAxis and YAxis tick labels — verify numeric widths do not shift on hover

## 4. Update Ticket Volume chart component

- [x] 4.1 Replace `<Bar>` fills: "Total Tickets" → `primaryBaseline`, "SLA Breaches" → `riskAlert` — verify both series render in correct colors in both modes
- [x] 4.2 Update `<Tooltip cursor={{ fill: ... }} />` to use the mode-aware tooltip cursor color from the palette — verify hover band is legible without washing out adjacent bars
- [x] 4.3 Apply `tabular-nums` to XAxis and YAxis tick labels — verify numeric widths do not shift on hover

## 5. Update project detail page highlight surfaces

- [x] 5.1 Add CSS classes or inline styles for selected row/card backgrounds: Light mode `#eef4f8` with border `#b8ceda`, Night mode `#172233` with border `#2e4a66` — verify highlight is visible but subtle in both modes
- [x] 5.2 Ensure tooltip containers use the correct theme surface (`#ffffff` / `#111827`) and hairline border — verify tooltips match active mode

## 6. Update changelog with v0.3.3 entry

- [x] 6.1 Add v0.3.3 release section to `app/changelog/page.tsx` with plain-language description of chart color improvements — verify it renders correctly in both Light and Night modes

## 7. Verification & regression checks

- [x] 7.1 Run `npm run build` and confirm zero TypeScript/ESLint errors — verify build succeeds
- [x] 7.2 Run `npm test` (Vitest) and confirm all existing tests pass with no regressions — verify test suite passes
- [x] 7.3 Manually navigate to `/projects/[id]` in both Light and Night modes, inspect all three charts for correct palette colors, tooltip cursor backgrounds, legend readability, gridline subtlety, and axis tick stability — verify visual acceptance criteria met

## Workflow follow-up

- Archive the change after review requirements are satisfied.
- Verify the archived result matches this proposal's Definition of Done checklist.
