# Design

## Context

The MTP application currently has a functional dashboard with KPI cards, contract review workflow, CSV/PDF ingestion, and synthetic demo data — all built on Next.js 16 App Router, Tailwind CSS v4, `@base-ui/react` components, and Supabase. The root layout (`app/layout.tsx`) provides the current header structure but lacks sticky behavior, Night Mode, and a global footer. Supporting pages do not exist. The project uses TASA Orbiter as its primary font (loaded via Google Fonts) and has no icon library installed beyond inline SVGs already present in components.

## Goals / Non-Goals

**Goals:**
- Implement a sticky header with scroll-triggered glass effect that works across all routes.
- Add Night Mode toggle persisted to `localStorage` with FOUC-free initialization.
- Define executive neutral CSS custom properties for Light and Night modes applied globally.
- Create a minimal global footer component rendered in the root layout.
- Build three supporting pages (`/changelog`, `/faq`, `/privacy`) sharing the global layout.
- Load Material Symbols Outlined via Google Fonts stylesheet (no npm package).
- Ensure full keyboard accessibility, WCAG AA contrast, and responsive design with zero horizontal overflow.

**Non-Goals:**
- Modifying the deterministic financial engine or any calculation logic.
- Changing CSV/JSON parsing, `unpdf` extraction, or OmniRoute provider routing.
- Altering Supabase schemas, authentication flows, or demo seed data.
- Installing new npm packages (icons via Google Fonts stylesheet only).
- Rewriting existing dashboard components (KPI cards, contract review table) — only the global shell changes.

## Decisions

### 1. Sticky header glass effect: CSS `backdrop-filter` + scroll state in a React client component

**Decision:** Use a small Next.js Client Component (`Header`) with `useState` for scroll position and Night Mode, applying conditional CSS classes based on scroll depth (>60 px). The glass effect uses `backdrop-filter: blur(12px)` with semi-transparent backgrounds.

**Alternatives considered:**
- Intersection Observer API — more complex setup, marginal performance benefit over simple scroll listener with `requestAnimationFrame` throttling for a single header element.
- Pure CSS `position: sticky` — cannot apply the translucent glass effect; only works at container boundaries.

**Rationale:** The scroll listener approach is straightforward, well-understood by the team, and adds negligible overhead to a single fixed element. `backdrop-filter` has excellent support in all modern browsers (Chrome 76+, Safari 9+, Firefox 32+).

### 2. Night Mode: `localStorage` + `document.documentElement.classList` sync with SSR-safe initialization

**Decision:** Store theme preference as `"mtp-theme"` in `localStorage`. On the server side, use a `<script>` inline block in `app/layout.tsx` that reads `localStorage` and applies `"dark"` class before paint. The React component then reads from `localStorage` on mount to avoid hydration mismatch.

**Alternatives considered:**
- CSS `@media (prefers-color-scheme: dark)` only — does not respect user override preference across sessions.
- Server-side session cookie — unnecessary complexity for a client-only preference; adds server render variance.

**Rationale:** Inline script before paint prevents FOUC, which is the most common pain point with theme toggles. `localStorage` is the standard approach for this pattern and aligns with the project's no-new-dependency constraint.

### 3. Color tokens: Tailwind CSS v4 CSS variables (no new config files)

**Decision:** Define all color tokens as CSS custom properties in the existing global stylesheet (`app/globals.css`). Use Tailwind's `@theme` directive or direct `@layer base` to register them, allowing both `bg-surface-light` and arbitrary value usage. Light mode values are defaults; Night Mode values are under `[class="dark"]` selectors.

**Alternatives considered:**
- Extending `tailwind.config.ts` — adds a JS config file when CSS variables suffice for this scope.
- Inline styles in components — defeats the purpose of a global design system and makes maintenance harder.

**Rationale:** Tailwind CSS v4 natively supports CSS variable theming via `@theme`. This keeps everything in CSS, avoids build-time config changes, and allows runtime theme switching without rebuilds.

### 4. Footer: Server Component rendered in root layout

**Decision:** Create a `Footer` server component (`components/ui/footer.tsx`) with inline SVG icons for GitHub, X, and LinkedIn. Render it at the bottom of `<body>` inside `app/layout.tsx`. Internal links use Next.js `<Link>`; external links use standard `<a>` with `target="_blank" rel="noopener noreferrer"`.

**Alternatives considered:**
- Client component — unnecessary interactivity for a static footer.
- Inline SVG in layout.tsx directly — better to keep it as a reusable component file for clarity and future edits.

### 5. Supporting pages: Static markdown-style content, no database or API dependencies

**Decision:** All three supporting pages (`/changelog`, `/faq`, `/privacy`) are static Next.js page components with hardcoded content derived from project evidence (for Changelog) and implementation facts (for FAQ and Privacy). No API routes, no database queries, no dynamic data fetching. Content lives directly in the page component files.

**Alternatives considered:**
- Markdown files + `remark` parser — adds a dependency for content that is small enough to embed directly.
- Database-stored pages — over-engineered for static documentation; would require schema changes and admin UI.

### 6. FAQ accordion: Semantic `<button>` elements with `aria-expanded`, no external library

**Decision:** Build the FAQ accordion using native HTML `<details>/<summary>` or custom `<button>` + `aria-expanded` pattern (the spec requires semantic `<button>` elements). Each question is a `<button>` that toggles the visibility of its answer `<div>`. Expand/collapse indicator uses Material Symbols Outlined (`expand_more` / `expand_less`).

**Alternatives considered:**
- `<details>/<summary>` — native but limited styling control and inconsistent keyboard behavior across browsers.
- shadcn/ui Collapsible component — would require installing a new dependency; the accordion is simple enough to build inline.

### 7. Material Symbols Outlined: Google Fonts stylesheet link in root layout head

**Decision:** Add `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap">` to the `<head>` section of `app/layout.tsx`. Use the font via CSS `font-family: "Material Symbols Outlined"` on elements with class `.icon-material`.

**Alternatives considered:**
- npm package (`@material-icons/web`) — adds ~1 MB bundle; Google Fonts stylesheet is already the project's precedent for TASA Orbiter.
- Inline SVG icons for every control — would require creating dozens of SVG paths; Material Symbols provides a comprehensive icon set with zero bundle cost.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| `backdrop-filter` not supported in older browsers (e.g., Safari < 9) | Fallback to opaque background via CSS `@supports`; this is acceptable since the target audience uses modern browsers for a portfolio demo. |
| FOUC on initial page load if `localStorage` read is delayed | Inline script in `<head>` runs before React hydration; tested with multiple page loads during verification. |
| Night Mode state inconsistency after SSR navigation (`<Link>` to another route) | Theme class applied at both the inline-script level and the client component mount level; double-sync ensures consistency. |
| Changelog content becomes stale as project evolves | Content is static by design (per Decision 5); the change spec notes this is a snapshot of current state, not a live changelog system. |
| Tailwind CSS v4 `@theme` directive syntax may conflict with existing config | Test in dev server (`npm run dev`) and verify build passes (`npm run build`) before committing; fall back to direct CSS variables if `@theme` causes issues. |

## Migration Plan

No database migration, no API changes, no breaking changes to existing components. The change is purely additive:
1. Add CSS custom properties to `app/globals.css`.
2. Create/modify header and footer components.
3. Update root layout (`app/layout.tsx`) with new header, footer, Material Symbols link, and inline theme script.
4. Create three page route directories and files under `app/`.
5. Verify build passes and all pages render correctly in both Light and Night modes.

Rollback is trivial: revert the modified/added files. No data or schema changes are involved.

## Open Questions

None. All technical decisions have been resolved based on the UI_POLISH.MD specification constraints (no new dependencies, no core logic changes, executive neutral palette only).
