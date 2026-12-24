# Proposal

## Why

The changelog page (pp/changelog/page.tsx) has not been updated since v0.2.1 and is missing several recent releases, fixes, and improvements that should be documented for users and reviewers.

## What Changes

- Add **v0.2.2** entry documenting the AGENTS.md overhaul: dual skill directory clarification, OpenSpec config.yaml stale Vercel AI SDK warning, Playwright E2E hardcoded credentials note, ESLint flat config reference, and skills-lock.json correction.
- Add **v0.2.1 (updated)** entry noting the RLS fix migration series (20261213_120000_fix_projects_rls.sql, 20261223_120000_fix_all_rls.sql, 20261223_130000_grant_all_rls.sql) beyond the initial grant-only fix.
- Add **v0.2.3** entry documenting new app pages and API routes added since v0.2.1: operations page, project detail client, contract upload section, edit project page, SLA clauses page, FAQ/Privacy/Changelog supporting pages, and all associated API endpoints (/api/clauses/[id]/approve, /api/clauses/[id]/reject, /api/projects/[id]/clauses, /api/projects/[id]/contracts, /api/projects/[id]/extract, /api/projects/[id]/imports/hours, /api/projects/[id]/imports/tickets).
- Update footer navigation links to include all new pages.

## Capabilities

No spec-level behavior changes - this is a pure documentation update. skip_specs: true is set in .openspec.yaml.

## Impact

- pp/changelog/page.tsx - add changelog entries for v0.2.2 and v0.2.3, update v0.2.1 entry
- No API changes, no new dependencies, no database schema changes
