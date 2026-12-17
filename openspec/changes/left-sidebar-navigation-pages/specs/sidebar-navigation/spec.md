# Spec Delta — sidebar-navigation

## Purpose

Provides a persistent left sidebar navigation shell with collapsible desktop rail, mobile slide-over drawer, active-route highlighting, accessible landmarks, keyboard navigation, and Material Symbols Outlined iconography across all workspace routes.

## ADDED Requirements

### Requirement: Persistent left sidebar on desktop
The system SHALL render a fixed-position left sidebar (`w-64` expanded) beneath the sticky header (`top-16 h-[calc(100vh-4rem)]`) on viewports at `lg` breakpoint and above. The sidebar MUST be collapsible to an icon-only rail (`w-16`) with tooltip labels on hover, toggled by a collapse button within the sidebar itself.

#### Scenario: Sidebar renders expanded on desktop
- **WHEN** the viewport width is ≥ 1024px (lg breakpoint) and the user navigates to any workspace route
- **THEN** the left sidebar displays in its expanded `w-64` state with full labels, icons, and group headers visible

#### Scenario: Sidebar collapses to icon rail on desktop
- **WHEN** the user clicks the collapse toggle button on the desktop sidebar
- **THEN** the sidebar transitions to `w-16` icon-only mode, hiding all text labels and showing only Material Symbols Outlined glyphs with accessible tooltip titles

### Requirement: Mobile slide-over drawer
The system SHALL render a hamburger menu button in the sticky header on viewports below the `lg` breakpoint. Tapping this button opens a full-height slide-over drawer containing the complete sidebar navigation. The drawer MUST close automatically when the user navigates to a new route or presses the Escape key.

#### Scenario: Drawer opens from header menu button
- **WHEN** the viewport width is < 1024px and the user taps the hamburger menu icon in the sticky header
- **THEN** a full-height slide-over drawer animates open from the left edge, overlaying the page content with a semi-transparent backdrop

#### Scenario: Drawer closes on route navigation or Escape key
- **WHEN** the mobile drawer is open and the user either presses Escape or navigates to a different route via a sidebar link
- **THEN** the drawer closes immediately and focus returns to the triggering element or new page content

### Requirement: Active-route highlighting
The system SHALL highlight the currently active sidebar link using `bg-slate-200/70 dark:bg-slate-800/80` background, `text-slate-950 dark:text-white` text color, `font-semibold` weight, and a subtle left accent indicator border. The active state MUST be determined by matching the current route against `usePathname()` from Next.js.

#### Scenario: Active link reflects current route
- **WHEN** the user is on `/sla-clauses` with the sidebar expanded
- **THEN** the "SLA Clauses" sidebar link displays the active visual state (highlighted background, bold text, left accent border) and `aria-current="page"` attribute

#### Scenario: Active state updates on navigation
- **WHEN** the user clicks a different sidebar link to navigate from `/projects` to `/contracts`
- **THEN** the previous active link returns to its default state and the new target link immediately reflects the active visual state without page reload

### Requirement: Accessible navigation landmarks
The system SHALL wrap the sidebar in an `<aside>` element with `aria-label="Workspace navigation"` and include a `<nav>` element inside it. Every sidebar link MUST have an accessible `title` or `aria-label` attribute that describes its destination, even when collapsed to icon-only mode.

#### Scenario: Sidebar has proper ARIA landmarks
- **WHEN** the page renders with the sidebar visible (any breakpoint)
- **THEN** the DOM contains `<aside aria-label="Workspace navigation">` wrapping a `<nav>` element containing all sidebar links

#### Scenario: Collapsed links retain accessibility labels
- **WHEN** the desktop sidebar is collapsed to `w-16` icon-only mode and the user hovers over or focuses on any link
- **THEN** an accessible tooltip or aria-label describing the link destination (e.g., "Executive Dashboard", "Projects & P&L") is visible

### Requirement: Keyboard navigation support
The system SHALL support full keyboard navigation through all sidebar items, including Tab/Shift+Tab for sequential focus traversal, Enter/Space to activate links, and Escape to close the mobile drawer. Visible focus rings MUST be applied to all interactive elements using Tailwind CSS outline utilities.

#### Scenario: Tab navigation cycles through sidebar items
- **WHEN** a keyboard user tabs into the sidebar on any viewport size
- **THEN** focus moves sequentially through each sidebar link, group header, and toggle button in DOM order with visible focus rings on each element

#### Scenario: Escape closes mobile drawer
- **WHEN** the mobile slide-over drawer is open and the user presses the Escape key
- **THEN** the drawer closes immediately and focus returns to the hamburger menu button that opened it

### Requirement: Material Symbols Outlined iconography
The system SHALL use only Material Symbols Outlined glyphs for all sidebar icons — `dashboard`, `folder_managed`, `description`, `gavel`, `schedule`, `upload_file`, `psychology` for workspace pages, and `chevron_left`, `menu` for navigation controls. No other icon packages or libraries MAY be installed or referenced.

#### Scenario: Sidebar uses correct Material Symbols glyphs
- **WHEN** the sidebar renders on any viewport size
- **THEN** each workspace page link displays its designated Material Symbols Outlined glyph (e.g., `dashboard` for Executive Home, `gavel` for SLA Clauses) without any alternative icon sources
