# Proposal: UI Polish Fixes

## Why

After the UI polish update, three footer issues remain unresolved and one critical hydration error blocks app rendering entirely. The footer nav links are not visually centered, the FAQ expand/collapse indicator shows raw icon names instead of actual symbols, and the MLP brand text in the footer is non-clickable. Additionally, a React hydration mismatch on the `<html>` className prevents the app from mounting in production builds.

## What Changes

- **Fix hydration mismatch**: Ensure the `<html>` element's `className` remains stable across server render and client hydration by applying the dark-mode class only after hydration completes (no SSR branch or variable input).
- **Center footer nav links**: Restructure the footer so Changelog, FAQ, and Privacy are visually centered between the MLP brand on the left and the attribution/social block on the right.
- **Add MLP home link**: Make the "MLP" text in the footer a clickable `<Link href="/">` element that navigates to the dashboard home page.
- **Replace FAQ expand/collapse text with icons**: Replace the literal `"expand_less"` / `"expand_more"` text strings with Material Symbols Outlined glyphs (`expand_less` / `expand_more`) — the font is already loaded in `<head>`.

## Capabilities

### Modified Capabilities

- **global-layout**: Adds requirements for centered footer navigation layout, clickable MLP brand link in footer, and FAQ accordion icon rendering. Fixes existing hydration mismatch requirement to cover dark-mode class application.

## Impact

- `app/layout.tsx` — hydration fix
- `components/ui/footer.tsx` — layout restructure + MLP link
- `app/faq/page.tsx` — icon replacement

No new components, no database changes, no API routes. Pure UI polish.
