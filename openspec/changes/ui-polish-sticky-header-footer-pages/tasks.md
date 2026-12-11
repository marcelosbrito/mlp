# Tasks

## 1. Foundation — Theme tokens and Material Symbols

- [x] 1.1 Add Material Symbols Outlined Google Fonts stylesheet link to `<head>` in `app/layout.tsx` and verify the font loads (inspect Network tab for `fonts.googleapis.com`)
- [x] 1.2 Define executive neutral CSS custom properties in `app/globals.css`: Light mode tokens (`--surface`, `--card`, `--border`, `--text-primary`, `--text-secondary`) with values `#f8fafc`, `#ffffff`, `#e2e8f0`, `#0f172a`, `#475569`; Night mode tokens under `[class="dark"]` selector with values `#090d16`/`#0f172a`, `#111827`, `#1e293b`, `#f1f5f9`, `#94a3b8`; semantic tokens for emerald/amber/rose
- [x] 1.3 Verify all existing dashboard components reference the new CSS custom properties (backgrounds, text colors, borders) and confirm no hard-coded color values remain in layout-level styles

## 2. Night Mode toggle with FOUC-free initialization

- [x] 2.1 Add inline `<script>` block to `app/layout.tsx` `<head>` that reads `"mtp-theme"` from `localStorage` and applies/removes `"dark"` class on `document.documentElement` before React hydration
- [x] 2.2 Create a small Client Component (`NightModeToggle`) with `useState` initialized from `localStorage.getItem("mtp-theme")`, rendering a `<button>` with `aria-label="Toggle night mode"`, Material Symbols icon (`dark_mode` / `light_mode`), and an `onClick` handler that toggles `"dark"` class and updates `localStorage`
- [x] 2.3 Verify Night Mode toggle persists across page reloads (set to dark, navigate away, return — should load dark)
- [x] 2.4 Verify no flash of unstyled content on initial load in both Light and Night modes

## 3. Sticky header with scroll glass effect

- [x] 3.1 Create `Header` Client Component (`components/ui/header.tsx`) with fixed positioning, flexbox layout (brand wordmark left, nav links + toggle right), and conditional CSS class applied when `window.scrollY > 60`
- [x] 3.2 Implement scroll listener with `requestAnimationFrame` throttling to detect scroll depth; apply `.header-scrolled` class for glass effect (`backdrop-filter: blur(12px)`, semi-transparent background, subtle border/shadow)
- [x] 3.3 Display "MTP" brand wordmark linking to `/` with optional subtitle "SLA & Margin Predictor" visible only at `≥768 px` viewport width (use CSS media query or Tailwind responsive utilities)
- [x] 3.4 Include navigation links ("Changelog", "FAQ", "Privacy") using Next.js `<Link>` components in the header right section
- [x] 3.5 Render `NightModeToggle` component inside the header right section
- [x] 3.6 Verify sticky header behavior: opaque at top, translucent glass after scroll, smooth transition (≤200 ms), readable text over all content types

## 4. Minimal global footer component

- [x] 4.1 Create `Footer` Server Component (`components/ui/footer.tsx`) with flexbox layout containing: MTP wordmark, three internal `<Link>` elements (`/changelog`, `/faq`, `/privacy`), creator attribution text "Created by Marcelo Brito" linking to `https://x.com/_marcelo_brito` with `target="_blank" rel="noopener noreferrer"`
- [x] 4.2 Add three inline SVG icon links (GitHub → `https://github.com/marcelosbrito`, X → `https://x.com/_marcelo_brito`, LinkedIn → `https://www.linkedin.com/in/marcelosbrito/`) with accessible `aria-label` attributes, visible hover/focus states, and `target="_blank" rel="noopener noreferrer"`
- [x] 4.3 Render `<Footer />` at the bottom of `<body>` inside `app/layout.tsx` (after `<main>`, before closing `</body>`)
- [x] 4.4 Verify footer renders identically on all routes (`/`, `/changelog`, `/faq`, `/privacy`) without duplicated markup in page files

## 5. Changelog page (`/changelog`)

- [x] 5.1 Create route directory `app/changelog/` and page file `page.tsx`
- [x] 5.2 Implement page with semantic heading hierarchy (`<h1>` title, `<h2>` for release entries), introductory paragraph describing MTP evolution, and chronological release entries ordered newest first
- [x] 5.3 Populate content from actual project evidence: inspect `openspec/specs/`, `openspec/changes/`, `openspec/archive/`, `README.md`, `AGENTS.md`, and git commit history; write verified initial release entry (e.g., `v0.1.0 — Initial Release`) covering documented capabilities
- [x] 5.4 Verify no fabricated releases, dates, or unimplemented features appear in the content

## 6. FAQ page (`/faq`)

- [x] 6.1 Create route directory `app/faq/` and page file `page.tsx`
- [x] 6.2 Implement accessible accordion using semantic `<button>` elements with `aria-expanded`, `aria-controls`, and `Material Symbols Outlined` expand/collapse indicators (`expand_more` / `expand_less`)
- [x] 6.3 Populate all six specified questions: (1) What is MTP?, (2) How are margins/burn rate/SLA risks calculated?, (3) What role does AI play?, (4) Why do AI-extracted clauses require manual approval?, (5) How does AI routing work without paid costs?, (6) Can I test without uploading private contracts?
- [x] 6.4 Verify accordion opens/closes with keyboard (Enter/Space), `aria-expanded` toggles correctly, and focus remains on the button

## 7. Privacy page (`/privacy`)

- [x] 7.1 Create route directory `app/privacy/` and page file `page.tsx`
- [x] 7.2 Implement page with semantic heading hierarchy and sections covering: demonstration data in Supabase, uploaded PDF/CSV processing via OmniRoute, AI request routing to free-tier providers, `localStorage` theme preference storage
- [x] 7.3 Include explicit advisory that users should not upload confidential production client contracts or sensitive personal data in this portfolio demonstration environment
- [x] 7.4 Verify no fabricated analytics, tracking cookies, or third-party integrations are mentioned

## 8. Global layout consistency and responsive design

- [x] 8.1 Verify all pages (`/`, `/changelog`, `/faq`, `/privacy`) share the same sticky header and footer without duplicated markup
- [x] 8.2 Test responsive behavior at three viewport widths: desktop (1440 px), tablet (768 px), mobile (375 px) — confirm zero horizontal overflow on all pages
- [x] 8.3 Verify mobile layout: footer stacks vertically, social icons have ≥44 × 44 px touch targets, FAQ accordion and changelog entries wrap cleanly

## 9. Accessibility audit

- [x] 9.1 Verify full keyboard navigation across all interactive elements (header links, Night Mode toggle, FAQ buttons, social icon links)
- [x] 9.2 Confirm visible focus ring on all interactive elements in both Light and Night modes
- [x] 9.3 Validate text contrast ratios meet WCAG AA (4.5:1 normal text, 3:1 large text) using a browser extension or manual calculation for all color combinations in both modes
- [x] 9.4 Verify semantic heading hierarchy (`h1` → `h2` → `h3`) across all pages

## 10. Build verification and cleanup

- [x] 10.1 Run `npm run build` and verify zero TypeScript errors, zero lint warnings related to new code
- [x] 10.2 Run `npm test` (Vitest) and confirm existing tests still pass (no regression in financial engine, data import, or AI gateway tests)
- [x] 10.3 Remove any temporary debug code, console.log statements, or unused imports from new files
- [x] 10.4 Final visual inspection: confirm TASA Orbiter font applied consistently across all pages, Material Symbols Outlined icons render correctly, executive neutral palette is uniform, and no bright/vibrant reference colors appear
