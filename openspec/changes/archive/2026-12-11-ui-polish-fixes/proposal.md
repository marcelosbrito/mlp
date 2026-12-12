# Proposal: UI Polish Fixes

## Why

The initial UI polish change (`ui-polish-sticky-header-footer-pages`) shipped with several post-completion issues that affect usability and visual quality. Navigation links appear in both the header and footer (redundant), the theme toggle renders raw icon names as text instead of icons, the fixed header overlaps page content at scroll-top, branding uses "MTP" instead of "MLP", and Geist fonts remain loaded despite TASA Orbiter being the intended typeface — causing a React hydration mismatch error.

## What Changes

- **Remove** Changelog, FAQ, Privacy links from the sticky header; keep them only in the global footer
- **Replace** Night Mode toggle text labels (`"light_mode"` / `"dark_mode"`) with rendered Material Symbols Outlined sun/moon icons
- **Add** top padding to `<main>` so page content is not hidden behind the fixed header when scrolled to the top
- **Rename** brand wordmark from "MTP" → "MLP" in both header and footer
- **Replace** Geist Sans/Mono fonts with TASA Orbiter via Google Fonts CSS API (`wght@400;500;600;700`)
- **Remove** Geist font variable classes from `<html>` tag to eliminate hydration mismatch

## Capabilities

### New Capabilities
- `global-layout`: Global layout and appearance behavior — header z-index/padding, footer links, theme toggle icon rendering, brand wordmark identity, typography family

### Modified Capabilities
- None (no existing spec requirements are changing; these are new behavioral additions)

## Impact

- `app/layout.tsx` — font imports, `<html>` className, Google Fonts link
- `app/globals.css` — `--font-sans` theme variable, Geist references removed
- `components/ui/header.tsx` — remove nav links, update wordmark
- `components/ui/footer.tsx` — update wordmark
- `components/ui/night-mode-toggle.tsx` — icon rendering instead of text
