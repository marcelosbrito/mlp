# Spec Delta

## Purpose

Defines global layout and appearance behavior for the application shell — sticky header, footer navigation, theme toggle rendering, brand wordmark identity, and typography family.

## ADDED Requirements

### Requirement: Navigation links appear only in footer
The system SHALL display Changelog, FAQ, and Privacy links exclusively within the global footer component. The sticky header MUST NOT contain these navigation links.

#### Scenario: Header has no nav links
- **WHEN** a user views any page (`/`, `/changelog`, `/faq`, `/privacy`)
- **THEN** the sticky header contains only the brand wordmark and the theme toggle — no Changelog, FAQ, or Privacy links

#### Scenario: Footer retains nav links
- **WHEN** a user scrolls to the bottom of any page
- **THEN** the footer displays Changelog, FAQ, and Privacy as internal `<Link>` elements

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
The system SHALL render "MLP" as the brand wordmark in both the sticky header and the global footer. The previous value "MTP" MUST NOT appear anywhere in the UI.

#### Scenario: Header shows MLP
- **WHEN** a user views any page
- **THEN** the sticky header displays "MLP" as the clickable brand link (href="/")

#### Scenario: Footer shows MLP
- **WHEN** a user scrolls to the footer
- **THEN** the footer displays "MLP" as the brand label

### Requirement: Typography uses TASA Orbiter font family
The system SHALL load and apply TASA Orbiter (weights 400, 500, 600, 700) via Google Fonts CSS API as the `--font-sans` typeface. Geist Sans and Geist Mono MUST NOT be loaded or referenced.

#### Scenario: Font loads from Google Fonts
- **WHEN** a user navigates to any page
- **THEN** the browser requests TASA Orbiter WOFF2 files from `fonts.googleapis.com/css2?family=TASA+Orbiter:wght@400;500;600;700&display=swap`

#### Scenario: No Geist fonts loaded
- **WHEN** a user inspects the Network tab on page load
- **THEN** no requests are made to `fonts.gstatic.com` for Geist Sans or Geist Mono font files

### Requirement: No hydration mismatch from font classes
The system SHALL omit dynamic font variable class names (e.g., `geist_a71539c9__variable`) from the `<html>` element's className attribute. The `<html>` tag MUST use only static, predictable class values to prevent React hydration mismatches.

#### Scenario: Static html className
- **WHEN** Next.js renders and hydrates any page
- **THEN** the `<html>` element has a stable `className` (e.g., `"h-full antialiased"`) with no dynamically generated font variable hashes
