# Design

## Context

The changelog page (pp/changelog/page.tsx) is a static React Server Component that renders markdown-style release entries as JSX sections. It currently has four version blocks (v0.1.0 x2, v0.2.0, v0.2.1) and a footer note. The component uses Tailwind CSS utility classes for styling with semantic color tokens (	ext-text-primary, 	ext-text-secondary).

## Goals / Non-Goals

**Goals:**
- Add accurate changelog entries for recent releases (v0.2.2, v0.2.3) and update existing entry (v0.2.1).
- Maintain visual consistency with existing changelog sections.
- Keep the page as a simple static component — no API routes or dynamic data needed.

**Non-Goals:**
- No automated changelog generation from Git history.
- No new pages, components, or dependencies.
- No spec-level behavior changes (skip_specs: true).

## Decisions

1. **Inline JSX sections over markdown import.** The existing page uses inline JSX <section> blocks with Tailwind classes. Adding a markdown parser would introduce a new dependency for a one-off use case. Keep the pattern consistent.
2. **v0.2.3 before v0.2.2 in display order.** Changelog entries are displayed newest-first (top to bottom). v0.2.3 is the most recent, so it goes at the top after the heading.

## Risks / Trade-offs

- [Risk] Changelog content may drift from actual release notes if not updated with each deployment. **Mitigation:** Update changelog as part of any change that touches pp/changelog/page.tsx.
- [Risk] Page grows large over time. **Mitigation:** Consider pagination or collapsible sections in a future refactor when the changelog exceeds ~20 entries.

## Migration Plan

Single file edit to pp/changelog/page.tsx. No database, API, or dependency changes. Rollback is trivial (git revert).

## Open Questions

None.
