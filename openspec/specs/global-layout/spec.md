## Purpose

Defines global layout and appearance behavior for the application shell — sticky header, footer navigation, theme toggle rendering, brand wordmark identity, typography family, FAQ accordion icons, and dark-mode class hydration safety.

## Requirements

### Requirement: Navigation links appear only in footer
The system SHALL display Changelog, FAQ, and Privacy links exclusively within the global footer component. The sticky header MUST NOT contain these navigation links. The three nav links SHALL be visually centered between the MLP brand wordmark on the left and the attribution/social block on the right using a three-column flex layout.

#### Scenario: Header has no nav links
- **WHEN** a user views any page (`/`, `/changelog`, `/faq`, `/privacy`)
- **THEN** the sticky header contains only the brand wordmark and the theme toggle — no Changelog, FAQ, or Privacy links

#### Scenario: Footer retains nav links
- **WHEN** a user scrolls to the bottom of any page
- **THEN** the footer displays Changelog, FAQ, and Privacy as internal `<Link>` elements

#### Scenario: Footer nav links centered
- **WHEN** a user views the footer on desktop (≥768px width)
- **THEN** the three nav links are visually centered between MLP (left column) and attribution/social (right column) using a three-column flex layout

### Requirement: Theme toggle renders sun/moon icons
The system SHALL render Material Symbols Outlined icon glyphs for the Night Mode toggle — `dark_mode` when in light mode (clicking switches to dark), `light_mode` when in dark mode (clicking switches to light). Text labels MUST NOT appear.

#### Scenario: Light mode shows moon icon
- **WHEN** the user is in light mode
- **THEN** the Night Mode toggle button displays a `dark_mode` Material Symbols Outlined icon

#### Scenario: Dark mode shows sun icon
- **WHEN** the user is in dark mode
- **THEN** the Night Mode toggle button displays a `light_mode` Material Symbols Outlined icon

### Requirement: Page content not hidden behind fixed header
The system SHALL apply top padding to the `<main>` element equal to or greater than the sticky header height so that page content at scroll-top is fully visible.

#### Scenario: Content visible at scroll-top
- **WHEN** a user loads any page and has not scrolled
- **THEN** the first line of page content appears below the sticky header with no overlap

### Requirement: Brand wordmark displays "MLP"
The system SHALL render "MLP" as the brand wordmark in both the sticky header and the global footer. The previous value "MTP" MUST NOT appear anywhere in the UI. In the footer, "MLP" MUST be a clickable `<Link href="/">` element that navigates to the dashboard home page.

#### Scenario: Header shows MLP
- **WHEN** a user views any page
- **THEN** the sticky header displays "MLP" as the clickable brand link (href="/")

#### Scenario: Footer shows MLP
- **WHEN** a user scrolls to the footer
- **THEN** the footer displays "MLP" as the brand label

#### Scenario: Footer MLP is clickable home link
- **WHEN** a user clicks the "MLP" text in the footer
- **THEN** navigation occurs to `/` (the dashboard home page)

### Requirement: Typography uses TASA Orbiter font family
The system SHALL load and apply TASA Orbiter (weights 400, 500, 600, 700) via Google Fonts CSS API as the `--font-sans` typeface. Geist Sans and Geist Mono MUST NOT be loaded or referenced.

#### Scenario: Font loads from Google Fonts
- **WHEN** a user navigates to any page
- **THEN** the browser requests TASA Orbiter WOFF2 files from `fonts.googleapis.com/css2?family=TASA+Orbiter:wght@400;500;600;700&display=swap`

#### Scenario: No Geist fonts loaded
- **WHEN** a user inspects the Network tab on page load
- **THEN** no requests are made to `fonts.gstatic.com` for Geist Sans or Geist Mono font files

### Requirement: No hydration mismatch from font classes
The system SHALL omit dynamic font variable class names (e.g., `geist_a71539c9__variable`) from the `<html>` element's className attribute. The `<html>` tag MUST use only static, predictable class values to prevent React hydration mismatches. When dark mode is applied via a client-side script that reads `localStorage`, the dark-mode class MUST be added after React hydration completes — never during server render or initial mount.

#### Scenario: Static html className
- **WHEN** Next.js renders and hydrates any page
- **THEN** the `<html>` element has a stable `className` (e.g., `"h-full antialiased"`) with no dynamically generated font variable hashes

#### Scenario: Dark mode class applied post-hydration
- **WHEN** a user loads a page with dark mode enabled in localStorage
- **THEN** the `<html>` element receives the `dark` class only after client-side hydration, producing no hydration mismatch warning in the console

### Requirement: FAQ accordion uses icon glyphs for expand/collapse state
The system SHALL render Material Symbols Outlined icon glyphs (`expand_less` when expanded, `expand_more` when collapsed) as the accordion toggle indicator on the FAQ page. Plain text strings such as `"expand_less"` or `"expand_more"` MUST NOT appear in the rendered UI.

#### Scenario: Collapsed FAQ shows expand_more
- **WHEN** a user views the FAQ page with all items closed
- **THEN** each FAQ item displays an `expand_more` Material Symbols Outlined icon to the right of its question text

#### Scenario: Expanded FAQ shows expand_less
- **WHEN** a user clicks an FAQ item to open it
- **THEN** the icon changes to `expand_less` and the answer becomes visible below the question

### Requirement: Persistent left sidebar alongside header and footer
The system SHALL render a persistent left-hand sidebar beneath the existing sticky header (`top-16`) and above the minimal footer across all application routes, including static pages (`/changelog`, `/faq`, `/privacy`). The sidebar MUST NOT replace, remove, or modify any of the seven existing global-layout requirements (footer nav links, theme toggle icons, header padding, brand wordmark, TASA Orbiter typography, hydration safety, FAQ accordion icons).

#### Scenario: Sidebar renders on all routes including static pages
- **WHEN** the user navigates to `/changelog`, `/faq`, or `/privacy`
- **THEN** the persistent left sidebar is visible and functional, allowing navigation back to any workspace page without leaving the shell

### Requirement: Three-column group organization in sidebar
The system SHALL organize all sidebar links into three logical groups mirroring domain tables and operational workflows: "OVERVIEW" (Executive Dashboard), "OPERATIONS" (Projects & P&L, Contracts & PDFs, SLA Clauses with pending count badge, Hours & Tickets), and "INGESTION & AI" (Data Imports, AI Risk Insights). Group headers MUST be visually distinct from link items using uppercase text styling.

#### Scenario: Sidebar groups render correctly
- **WHEN** the sidebar is expanded on desktop at `/projects`
- **THEN** three group headers ("OVERVIEW", "OPERATIONS", "INGESTION & AI") are visible with their respective links organized under each header in the specified order

### Requirement: SLA Clauses pending count badge
The system SHALL display a numeric badge next to the "SLA Clauses" sidebar link showing the count of clauses with `pending_review` status. The badge MUST update reactively when clauses are approved or rejected without requiring a page reload.

#### Scenario: Badge shows correct pending count
- **WHEN** three SLA clauses exist in `pending_review` status and the user views `/projects`
- **THEN** the "SLA Clauses" sidebar link displays a badge with the number "3" next to its icon and label
