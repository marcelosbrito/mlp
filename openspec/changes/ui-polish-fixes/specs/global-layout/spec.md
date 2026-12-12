## MODIFIED Requirements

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

### Requirement: No hydration mismatch from font classes
The system SHALL omit dynamic font variable class names (e.g., `geist_a71539c9__variable`) from the `<html>` element's className attribute. The `<html>` tag MUST use only static, predictable class values to prevent React hydration mismatches. When dark mode is applied via a client-side script that reads `localStorage`, the dark-mode class MUST be added after React hydration completes — never during server render or initial mount.

#### Scenario: Static html className
- **WHEN** Next.js renders and hydrates any page
- **THEN** the `<html>` element has a stable `className` (e.g., `"h-full antialiased"`) with no dynamically generated font variable hashes

#### Scenario: Dark mode class applied post-hydration
- **WHEN** a user loads a page with dark mode enabled in localStorage
- **THEN** the `<html>` element receives the `dark` class only after client-side hydration, producing no hydration mismatch warning in the console

## ADDED Requirements

### Requirement: FAQ accordion uses icon glyphs for expand/collapse state
The system SHALL render Material Symbols Outlined icon glyphs (`expand_less` when expanded, `expand_more` when collapsed) as the accordion toggle indicator on the FAQ page. Plain text strings such as `"expand_less"` or `"expand_more"` MUST NOT appear in the rendered UI.

#### Scenario: Collapsed FAQ shows expand_more
- **WHEN** a user views the FAQ page with all items closed
- **THEN** each FAQ item displays an `expand_more` Material Symbols Outlined icon to the right of its question text

#### Scenario: Expanded FAQ shows expand_less
- **WHEN** a user clicks an FAQ item to open it
- **THEN** the icon changes to `expand_less` and the answer becomes visible below the question
