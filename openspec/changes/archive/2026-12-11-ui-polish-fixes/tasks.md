# Tasks

## 1. Typography — Replace Geist with TASA Orbiter

- [x] 1.1 Remove `Geist` and `Geist_Mono` imports from `app/layout.tsx`, replace the Material Symbols link (already present) with Google Fonts CSS API for TASA Orbiter (`wght@400;500;600;700`) in `<head>`, and verify no Geist font requests appear in Network tab
- [x] 1.2 Update `--font-sans` theme variable in `app/globals.css` to `'TASA Orbiter', system-ui, sans-serif`; remove any Geist-related font references; verify TASA Orbiter loads from Google Fonts CDN

## 2. Layout — Fix hydration error and header overlap

- [x] 1.3 Replace `<html className="${geistSans.variable} ${geistMono.variable} h-full antialiased">` with `<html lang="en" className="h-full antialiased">`; verify no React hydration mismatch warning in dev console
- [x] 1.4 Add `pt-[60px]` to `<main>` element so page content is not hidden behind the fixed header at scroll-top; verify first line of content appears below the header

## 3. Branding — Update wordmark from "MTP" to "MLP"

- [x] 1.5 Change brand text from `"MTP"` → `"MLP"` in `components/ui/header.tsx` (line 34) and `components/ui/footer.tsx` (line 9); verify both locations display "MLP"

## 4. Navigation — Move nav links to footer only

- [x] 1.6 Remove the three `<Link>` elements for Changelog, FAQ, and Privacy from `components/ui/header.tsx` nav section; remove the separator `<span>` that preceded them; verify header right side contains only Night Mode toggle
- [x] 1.7 Verify Changelog, FAQ, and Privacy links remain intact in `components/ui/footer.tsx`

## 5. Theme Toggle — Replace text with sun/moon icons

- [x] 1.8 In `components/ui/night-mode-toggle.tsx`, replace the text span (`{isDark ? "light_mode" : "dark_mode"}`) with `<span className="material-symbols-outlined">{isDark ? "light_mode" : "dark_mode"}</span>`; remove `gap-1` from button classes; verify sun/moon icons render correctly in both modes

## 6. Verification — Build and visual check

- [x] 1.9 Run `npm run build` and verify zero TypeScript errors, zero hydration warnings
- [x] 1.10 Visual inspection: confirm TASA Orbiter font applied globally, Material Symbols icons render (not text), header does not overlap content at scroll-top, "MLP" wordmark in both header and footer, nav links only in footer

## Workflow follow-up

- Archive the change after review requirements are satisfied.
- Verify the archived result.
