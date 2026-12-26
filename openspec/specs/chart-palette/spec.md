# Chart Palette — Theme-Aware Visualization Colors

## Purpose

Provides a theme-aware color token system for Recharts-based visualizations on project detail pages, ensuring distinct hue separation and WCAG AA contrast across Light and Night modes.

## Requirements

### Requirement: Chart series use theme-aware palette tokens

The system SHALL render all bar and line chart series using resolved hex colors from the five-token palette (`#003d5c` / `#3b82b8`, `#594e90` / `#7c70c2`, `#bc4c96` / `#d46cb0`, `#ff5f66` / `#ff7a80`, `#ffa600` / `#ffb733`) mapped per semantic role, with automatic Light/Night mode selection driven by the active CSS class on `document.documentElement`.

#### Scenario: Burn Rate chart uses correct tokens in Light Mode
- **WHEN** the application is in Light mode and a project has imported hours data
- **THEN** the "Actual Hours" bar fills use `#003d5c` (deep petrol navy) and any threshold/reference series use `#ffa600` (amber-gold)

#### Scenario: Burn Rate chart uses correct tokens in Night Mode
- **WHEN** the application is in Night mode and a project has imported hours data
- **THEN** the "Actual Hours" bar fills use `#3b82b8` (lifted petrol tint) and any threshold/reference series use `#ffb733`

#### Scenario: Gross Margin chart uses correct tokens in Light Mode
- **WHEN** the application is in Light mode and a project has margin data
- **THEN** the "Margin %" line stroke and dot fills use `#594e90` (muted indigo-violet) with benchmark lines using `#003d5c`

#### Scenario: Gross Margin chart uses correct tokens in Night Mode
- **WHEN** the application is in Night mode and a project has margin data
- **THEN** the "Margin %" line stroke and dot fills use `#7c70c2` (lifted indigo) with benchmark lines using `#3b82b8`

#### Scenario: Ticket Volume chart uses correct tokens in Light Mode
- **WHEN** the application is in Light mode and a project has ticket data
- **THEN** "Total Tickets" bars use `#003d5c`, "SLA Breaches" bars use `#ff5f66` (coral-red), and any scope-creep sub-bars use `#bc4c96`

#### Scenario: Ticket Volume chart uses correct tokens in Night Mode
- **WHEN** the application is in Night mode and a project has ticket data
- **THEN** "Total Tickets" bars use `#3b82b8`, "SLA Breaches" bars use `#ff7a80` (lifted coral), and any scope-creep sub-bars use `#d46cb0`

### Requirement: Tooltip cursor highlights respect theme contrast

The system SHALL render the Recharts `<Tooltip cursor>` fill as `rgba(0, 61, 92, 0.08)` in Light mode and `rgba(124, 112, 194, 0.14)` in Night mode so hovered bars are visually isolated without washing out adjacent series.

#### Scenario: Tooltip cursor is legible in Light Mode
- **WHEN** the user hovers over a bar in any chart while in Light mode
- **THEN** the tooltip cursor background renders as `rgba(0, 61, 92, 0.08)` (subtle petrol tint)

#### Scenario: Tooltip cursor is legible in Night Mode
- **WHEN** the user hovers over a bar in any chart while in Night mode
- **THEN** the tooltip cursor background renders as `rgba(124, 112, 194, 0.14)` (subtle indigo tint)

### Requirement: Tooltip container matches active theme surface

The system SHALL render Recharts `<Tooltip>` containers with a white (`#ffffff`) or dark card (`#111827`) background matching the current mode, a hairline border (`#e2e8f0` / `#1e293b`), and `tabular-nums` font styling for value alignment.

#### Scenario: Tooltip container uses Light Mode surface
- **WHEN** the user hovers over any chart in Light mode
- **THEN** the tooltip background is `#ffffff`, border is `#e2e8f0`, and numeric values use `tabular-nums`

#### Scenario: Tooltip container uses Night Mode surface
- **WHEN** the user hovers over any chart in Night mode
- **THEN** the tooltip background is `#111827`, border is `#1e293b`, and numeric values use `tabular-nums`

### Requirement: Chart legend labels reflect series role names

The system SHALL display Recharts `<Legend>` entries with text that matches each semantic series (e.g., "Actual Hours", "Committed Hours", "Margin %", "SLA Breaches") using the active theme's foreground color.

#### Scenario: Legend is readable in both modes
- **WHEN** any chart renders on `/projects/[id]`
- **THEN** legend text uses `hsl(var(--foreground))` and remains legible against the card background in Light and Night modes

### Requirement: Gridlines remain muted to preserve visual hierarchy

The system SHALL render `<CartesianGrid>` lines at low opacity (`#e2e8f0` in Light, `#1e293b` in Night) so that the five palette hues carry the full visual hierarchy without competing with grid structure.

#### Scenario: Gridlines are subtle in Light Mode
- **WHEN** any chart renders in Light mode
- **THEN** CartesianGrid lines use `#e2e8f0` at low opacity, not overpowering data bars or lines

#### Scenario: Gridlines are subtle in Night Mode
- **WHEN** any chart renders in Night mode
- **THEN** CartesianGrid lines use `#1e293b` at low opacity, not overpowering data bars or lines

### Requirement: Axis ticks use tabular-nums for stable alignment

The system SHALL apply `tabular-nums` CSS styling to all Recharts `<XAxis>` and `<YAxis>` tick labels so numeric values do not shift width on hover.

#### Scenario: Axis ticks maintain stable width
- **WHEN** the user hovers over any chart axis in either mode
- **THEN** tick label widths remain constant due to `tabular-nums` font feature settings
