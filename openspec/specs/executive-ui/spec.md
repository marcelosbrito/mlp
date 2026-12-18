# Executive UI — Global Layout Shell

## Purpose

Provides a polished global UI shell for the MLP executive dashboard application: sticky translucent header with Night Mode toggle, minimal footer with internal navigation and social links, and three supporting pages (Changelog, FAQ, Privacy) that share the same layout structure. This capability is purely presentational — it does not alter any financial calculations, data ingestion, AI routing, or database behavior.

## Requirements

### Requirement: Sticky header with scroll-triggered glass effect

The system SHALL render a global header component fixed at the top of the viewport across all pages. When the user scrolls past 60 px, the header SHALL transition smoothly (≤200 ms) to a translucent state using `backdrop-filter: blur(12px)` with a semi-transparent slate background (`rgba(255,255,255,0.85)` in Light mode / `rgba(9,13,22,0.85)` in Night mode), a 1 px hairline border (`#e2e8f0` / `#1e293b`), and a subtle shadow (`box-shadow: 0 1px 4px rgba(0,0,0,0.06)`). The header SHALL display the "MLP" brand wordmark on the left (linking to `/`) with an optional subtitle "SLA & Margin Predictor" visible only at ≥768 px viewport width, and navigation links ("Changelog", "FAQ", "Privacy") plus a Night Mode toggle button on the right.

#### Scenario: Header is sticky at page top

- **WHEN** the user loads any page in the application
- **THEN** the header is visible at the top of the viewport with an opaque background and no blur effect

#### Scenario: Header transitions to glass effect on scroll

- **WHEN** the user scrolls down past 60 px on any page
- **THEN** the header applies a translucent background, `backdrop-filter: blur(12px)`, subtle border, and shadow with a smooth transition lasting no more than 200 ms

#### Scenario: Brand wordmark links to home

- **WHEN** the user clicks "MLP" in the header
- **THEN** navigation goes to the root dashboard route (`/`)

### Requirement: Night Mode toggle persisted across sessions

The system SHALL provide a Night Mode toggle button in the global header that switches between Light and Night modes. The current mode SHALL be stored in `localStorage` under the key `"mtp-theme"` and read on page load before paint to prevent flash of unstyled content (FOUC). The toggle button SHALL use `Material Symbols Outlined` icons (`dark_mode` for Night, `light_mode` for Light) and carry an `aria-label` attribute ("Toggle night mode"). The system SHALL sync the mode by adding or removing `"dark"` on `document.documentElement.classList`.

#### Scenario: Toggle switches to Night Mode

- **WHEN** the user clicks the Night Mode toggle button
- **THEN** the application applies dark CSS custom property values, adds `"dark"` to `document.documentElement`, stores `"mtp-theme":"dark"` in `localStorage`, and updates the icon to `light_mode`

#### Scenario: Preference persists across page reloads

- **WHEN** the user sets Night Mode, navigates away, then returns to the application
- **THEN** the application loads in Night Mode without any flash of Light mode content

### Requirement: Executive neutral color palette applied globally

The system SHALL define CSS custom properties for all surface, text, border, and semantic colors used across Light and Night modes. Light mode surfaces use `#f8fafc` (canvas), `#ffffff` (elevated cards), `#e2e8f0` (borders), `#0f172a` (primary text), `#475569` (secondary text). Night mode surfaces use `#090d16`/`#0f172a` (canvas), `#111827` (elevated cards), `#1e293b` (borders), `#f1f5f9` (primary text), `#94a3b8` (secondary text). Semantic status colors (emerald for positive, amber for warning, rose for critical) SHALL be reserved exclusively for risk indicators and SLA/margin badges. No bright or vibrant reference colors from external sources shall appear in the palette.

#### Scenario: Light mode renders with correct surface colors

- **WHEN** the application is in Light mode
- **THEN** page backgrounds use `#f8fafc`, cards use `#ffffff` with border `#e2e8f0`, primary text uses `#0f172a`, and secondary text uses `#475569`

#### Scenario: Night mode renders with correct surface colors

- **WHEN** the application is in Night Mode
- **THEN** page backgrounds use `#090d16`, cards use `#111827` with border `#1e293b`, primary text uses `#f1f5f9`, and secondary text uses `#94a3b8`

#### Scenario: Semantic colors reserved for risk indicators only

- **WHEN** a KPI card or SLA badge displays a status indicator
- **THEN** the color is emerald (healthy), amber (warning), or rose (critical) — no other UI element uses these semantic colors

### Requirement: Minimal global footer with navigation, attribution, and social links

The system SHALL render a minimal footer component at the bottom of every page containing: (1) "MLP" wordmark; (2) internal navigation links to `/changelog`, `/faq`, `/privacy` using Next.js `<Link>` components; (3) creator attribution text "Created by Marcelo Brito" as an external link to `https://x.com/_marcelo_brito` with `target="_blank" rel="noopener noreferrer"`; (4) three social icon links (GitHub → `https://github.com/marcelosbrito`, X → `https://x.com/_marcelo_brito`, LinkedIn → `https://www.linkedin.com/in/marcelosbrito/`) with inline SVG icons, accessible `aria-label` attributes ("GitHub", "X", "LinkedIn"), visible hover/focus states, and `target="_blank" rel="noopener noreferrer"` for external destinations. The footer SHALL NOT contain newsletter forms, large navigation menus, marketing descriptions, social feeds, or excessive legal text.

#### Scenario: Footer renders on every page

- **WHEN** the user loads any route in the application
- **THEN** the minimal footer is visible at the bottom of the page with MLP wordmark, three internal links, creator attribution, and three social icons

#### Scenario: Social links open externally with security attributes

- **WHEN** the user clicks a social icon link (GitHub, X, or LinkedIn)
- **THEN** the link opens in a new browser tab with `target="_blank" rel="noopener noreferrer"` applied

### Requirement: Changelog page displays verified release history

The system SHALL render `/changelog` as a page with a title, short introductory description, and chronological release entries ordered newest first. Each entry SHALL show version identifier, date, and a human-readable description of changes grouped by category (e.g., "Financial Engine", "Data Ingestion", "Executive Dashboard"). The content MUST be derived from actual project evidence: OpenSpec files (`openspec/specs/`, `openspec/changes/`, `openspec/archive/`), `README.md`, `AGENTS.md`, and git commit history. No fabricated releases, dates, or unimplemented features shall appear.

#### Scenario: Changelog shows initial release entry

- **WHEN** the user navigates to `/changelog`
- **THEN** at least one verified release entry is displayed (e.g., `v0.1.0 — Initial Release`) covering documented capabilities such as the deterministic financial engine, CSV/PDF ingestion, OmniRoute AI extraction with human-in-the-loop review, executive dashboard, and synthetic CX demo dataset

### Requirement: FAQ page uses accessible accordion pattern

The system SHALL render `/faq` as a page containing at least six questions derived strictly from current implementation facts. Each question SHALL be presented as an accessible collapsible section using semantic `<button>` elements with `aria-expanded` and `aria-controls` attributes, toggling visibility of the answer below. The expand/collapse indicator SHALL use `Material Symbols Outlined` (`expand_more`). Questions SHALL cover: (1) What is MLP?, (2) How are margins/burn rate/SLA risks calculated?, (3) What role does AI play?, (4) Why do AI-extracted clauses require manual approval?, (5) How does AI routing work without paid costs?, (6) Can I test without uploading private contracts?. No fabricated answers for non-existent features shall appear.

#### Scenario: FAQ accordion opens and closes with keyboard

- **WHEN** the user presses Enter or Space on an FAQ `<button>` element
- **THEN** the answer section expands or collapses, `aria-expanded` toggles between `"true"` and `"false"`, and focus remains on the button

#### Scenario: All six core questions are present

- **WHEN** the user loads `/faq`
- **THEN** all six specified question topics are displayed with accurate answers based on actual implementation

### Requirement: Privacy page accurately describes data handling

The system SHALL render `/privacy` as a page that honestly describes how the application handles data, including: (1) demonstration data stored in Supabase database and storage; (2) uploaded PDF contracts and CSV operational files processed client-side or via OmniRoute; (3) AI requests routed through OmniRoute to free-tier cloud providers; (4) `localStorage` theme preference. The page SHALL explicitly advise users not to upload confidential production client contracts or sensitive personal data in a public portfolio demonstration environment. No fabricated analytics, tracking cookies, or third-party integrations shall be mentioned.

#### Scenario: Privacy page warns against uploading confidential data

- **WHEN** the user reads `/privacy`
- **THEN** the page contains an explicit advisory that users should not upload confidential production client contracts or sensitive personal data in this portfolio demonstration environment

### Requirement: Global layout consistency across all pages

The system SHALL ensure that every route — including `/`, `/changelog`, `/faq`, and `/privacy` — shares the same sticky header, footer, typography (TASA Orbiter), iconography (Material Symbols Outlined), color palette, and responsive behavior. Header and footer markup SHALL be managed centrally in `app/layout.tsx` and NOT duplicated across individual page components.

#### Scenario: Supporting pages share global layout

- **WHEN** the user navigates to `/changelog`, `/faq`, or `/privacy`
- **THEN** each page renders with the same sticky header (MLP + nav links + Night Mode toggle) and minimal footer as the dashboard, without duplicated markup in individual page files

### Requirement: Responsive design with zero horizontal overflow

The system SHALL render correctly on desktop (≥1024 px), tablet (768–1023 px), and mobile (<768 px) viewports. On mobile, the footer SHALL stack vertically, social icons SHALL remain easily tappable (minimum 44 × 44 px touch targets), FAQ accordion entries AND changelog cards SHALL wrap without horizontal overflow, and the sticky header SHALL remain compact and usable. No page shall produce horizontal scroll on any supported viewport width.

#### Scenario: Mobile layout has no horizontal overflow

- **WHEN** the user views any page at 375 px viewport width
- **THEN** all content wraps within the container with zero horizontal scrollbar

### Requirement: Full keyboard navigation and visible focus states

The system SHALL support full keyboard navigation across all interactive elements (header links, Night Mode toggle, FAQ accordion buttons, social icon links). All interactive elements SHALL display a visible focus ring on focus. The Night Mode button AND each social link SHALL carry an appropriate `aria-label` attribute. Semantic heading hierarchy (`h1` → `h2` → `h3`) SHALL be maintained across all pages. Text contrast ratios SHALL meet WCAG AA (4.5:1 for normal text, 3:1 for large text) in both Light and Night modes.

#### Scenario: FAQ buttons are keyboard accessible

- **WHEN** the user tabs through an FAQ page
- **THEN** each accordion `<button>` receives visible focus styling and can be activated with Enter or Space

#### Scenario: Color contrast meets WCAG AA in both modes

- **WHEN** viewing any page in Light mode or Night Mode
- **THEN** all text elements meet a minimum contrast ratio of 4.5:1 against their background (WCAG AA)
