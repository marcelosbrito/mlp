# Design: UI Polish Fixes

## Context

The `ui-polish-sticky-header-footer-pages` change shipped the global layout shell (sticky header, footer, night mode toggle, changelog/faq/privacy pages) but left several issues unresolved. The app uses Next.js 16 with Turbopack, Tailwind CSS v4, and @base-ui/react components. Font loading was done via `next/font/google` (Geist), which generates hashed class names that cause React hydration mismatches when the server-rendered HTML attributes differ from client-side expectations.

## Goals / Non-Goals

**Goals:**
- Eliminate all six post-completion issues in a single minimal change
- Remove Geist fonts entirely to prevent future hydration mismatches
- Use Google Fonts CSS API for TASA Orbiter (automatic WOFF2 delivery)

**Non-Goals:**
- No changes to page content, financial engine, or data import logic
- No new routes or API endpoints
- No database schema changes
- No changes to the Night Mode toggle persistence mechanism (localStorage + class on `document.documentElement`)

## Decisions

### 1. Google Fonts CSS API instead of self-hosted WOFF2 files
**Chosen:** `<link href="https://fonts.googleapis.com/css2?family=TASA+Orbiter:wght@400;500;600;700&display=swap">` in `layout.tsx` `<head>`.

**Rationale:** Google Fonts CDN serves WOFF2 automatically when the browser supports it. The previous approach of self-hosting a single `.woff2` file for all weights (400–700) would have meant identical font data regardless of weight, losing visual distinction between regular and bold text. The CSS API provides weight-specific files at no extra maintenance cost.

**Alternatives considered:**
- Self-host each weight's TTF from Google Fonts CDN — works but slightly larger than WOFF2; requires manual `@font-face` declarations
- Use the variable font version (`opsz,wght`) — not available for TASA Orbiter on Google Fonts (returns 400)

### 2. Static className on `<html>` instead of Geist variable classes
**Chosen:** `className="h-full antialiased"` — no dynamic variable classes.

**Rationale:** `next/font/google` generates hashed class names (`geist_a71539c9__variable`) that can differ between server render and client hydration under Turbopack hot-reload, causing the exact error reported. Since TASA Orbiter is loaded via Google Fonts CSS API (not `next/font`), no variable classes are needed.

### 3. Header overlap fix via `<main>` padding
**Chosen:** Add `pt-[60px]` to `<main className="flex-1 pt-[60px]">`.

**Rationale:** The header is `fixed top-0 z-50` with approximately 48px height (`py-3` = 24px + flex content). A 60px top padding on `<main>` provides a clean 12px buffer above the first page content, preventing overlap without affecting footer or other layout areas.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Google Fonts CSS API adds an extra network request | WOFF2 files are cached; swap font-display ensures text remains visible during load |
| Removing nav links from header reduces discoverability | Links remain in footer; users already accustomed to the layout will find them there |
| Font swap may cause a brief CLS (Cumulative Layout Shift) on first paint | TASA Orbiter metrics are similar to Geist Sans; `font-display: swap` prevents invisible text |

## Migration Plan

No deployment steps required. The change is purely frontend CSS/TSX modifications applied at build time. Rollback is a git revert of this single change with no data or schema impact.

## Open Questions

None.
