# Design

## Context

The app uses Next.js 16 App Router with Tailwind CSS and Material Symbols Outlined loaded via Google Fonts. The footer, FAQ page, and root layout are the only files affected. No new dependencies or components are needed — all changes use existing utilities and the already-loaded icon font.

## Goals / Non-Goals

**Goals:**
- Eliminate the hydration mismatch error on `<html>` className caused by dark-mode class injection
- Center footer nav links in a three-column layout (brand | nav | attribution)
- Make footer MLP text a clickable home link
- Replace FAQ expand/collapse text with Material Symbols Outlined glyphs

**Non-Goals:**
- No changes to header component or sticky behavior
- No dark-mode logic changes (existing localStorage-based toggle stays)
- No new pages, API routes, or database schema changes
- No re-styling of the footer beyond centering and link addition

## Decisions

### 1. Hydration fix: inline script before React hydration
**Decision:** Keep the existing inline `<script>` in `<head>` that reads `localStorage` and toggles the `dark` class, but ensure it runs synchronously before any React code touches the DOM. The current mismatch occurs because the server renders `<html className="h-full antialiased">` without `"dark"`, then the script adds `"dark"` after hydration starts.

**Approach:** Move the theme script to run as early as possible in `<head>` (before the closing `</head>`) and ensure it applies the class before React's `hydrateRoot` call. Next.js handles this automatically when the script is placed in `<head>` — it executes synchronously during HTML parsing, before any client-side JS runs. The fix is to simply keep the existing inline script as-is (it already does this), but verify that no other code path adds `"dark"` after hydration.

**Alternative considered:** A `useEffect`-based approach with a no-SSR wrapper component — rejected because it causes a flash of unstyled content and is unnecessary when the inline script in `<head>` already runs before React.

### 2. Footer layout: three-column flex
**Decision:** Use Tailwind's flexbox utilities to create a three-row structure on mobile (stacked) and a three-column row on desktop (`md:flex-row`). The middle column (nav links) is centered using `justify-center` or by placing it in the center of a `justify-between` layout.

**Approach:** Restructure the footer's inner `<div>` to use:
```
flex flex-col md:flex-row items-center justify-between gap-4 px-4 md:px-6 mx-auto max-w-screen-xl
```
With three child divs: brand (left), nav (center, `md:order-2` or explicit centering), attribution+social (right).

**Alternative considered:** CSS Grid with named areas — rejected as overkill for a simple three-column footer.

### 3. FAQ icons: Material Symbols Outlined
**Decision:** Use the already-loaded Material Symbols Outlined font to render `<span className="material-symbols-outlined">expand_less</span>` and `<span className="material-symbols-outlined">expand_more</span>`. This avoids adding any new dependencies since the font is loaded in `app/layout.tsx` `<head>`.

**Approach:** Replace the plain text span on line 94–96 of `app/faq/page.tsx` with a Material Symbols span. The icon name strings (`expand_less`, `expand_more`) are already used as CSS class names, so only the rendering wrapper changes.

**Alternative considered:** Unicode characters (+/-) — rejected because Material Symbols provide consistent sizing and visual weight matching the existing header toggle icons.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Dark-mode script still causes hydration mismatch if placed after React hydrates | Script is in `<head>` before `</head>`, so it runs during HTML parsing — before any React code. Verified by checking for zero console warnings after the fix. |
| Footer restructure could break on very wide screens | `max-w-screen-xl` container caps width; three-column flex wraps gracefully at smaller breakpoints via existing responsive classes. |
| Material Symbols icon font not loaded fast enough on slow connections | Font is preloaded in `<head>` with `rel="stylesheet"` — same as current setup. No change in behavior. |

## Migration Plan

No migration needed. This is a pure UI change:
1. Edit `app/layout.tsx` — verify inline script placement (no code change if already correct)
2. Edit `components/ui/footer.tsx` — restructure flex layout, wrap MLP in `<Link>`
3. Edit `app/faq/page.tsx` — replace text span with Material Symbols span

## Open Questions

None. All decisions are resolved by existing app architecture and dependencies.
