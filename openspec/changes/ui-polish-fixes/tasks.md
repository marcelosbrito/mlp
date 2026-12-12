# Tasks

## 1. Fix hydration mismatch in RootLayout

- [x] 1.1 Review `app/layout.tsx` and ensure the inline dark-mode script runs synchronously before React hydration — verify no console warning on `npm run dev` and zero hydration mismatch errors in production build output
- [x] 1.2 If the current `<html className="h-full antialiased">` still mismatches when dark mode is active, move the theme script to execute before any React code by placing it as the first child of `<head>` (before other scripts/styles) and confirm `npm run build` produces no hydration warnings

## 2. Restructure footer layout and add MLP home link

- [x] 2.1 Refactor `components/ui/footer.tsx` to use a three-column flex layout: brand (left), nav links centered, attribution/social (right) — verify on desktop the nav items are visually centered between brand and attribution
- [x] 2.2 Wrap the "MLP" span in `<Link href="/">MLP</Link>` so it navigates to the dashboard home page — verify clicking MLP from any page routes to `/`

## 3. Replace FAQ expand/collapse text with Material Symbols icons

- [x] 3.1 In `app/faq/page.tsx`, replace the plain-text `"expand_less"` / `"expand_more"` strings with `<span className="material-symbols-outlined">expand_less</span>` and `<span className="material-symbols-outlined">expand_more</span>` — verify icons render correctly on both collapsed and expanded states

## 4. Verify all changes together

- [x] 4.1 Run `npm run dev` and confirm zero console errors/warnings across `/`, `/changelog`, `/faq`, `/privacy` pages
- [x] 4.2 Toggle dark mode from localStorage (`localStorage.setItem("mtp-theme","dark")`) and verify no hydration mismatch appears in DevTools Console
- [x] 4.3 Run `npm run build` and confirm zero warnings related to hydration or font classes

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
