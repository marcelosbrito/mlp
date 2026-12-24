# Proposal

## Why

The MVP core change marked all project registration tasks as complete, but the **edit/update flow** was never implemented: the PATCH API endpoint and edit page route are missing. Users can create projects and view them on the dashboard, but clicking "Edit" results in a 404 and no server-side handler exists to persist baseline changes (budget, hours, hourly rate). This blocks the spec requirement that Project baseline can be updated at any time; subsequent financial calculations MUST use the latest values.

## What Changes

- **Add** PATCH /api/projects/[id] endpoint that accepts budget_cents, committed_hours, and hourly_rate_cents, validates them server-side, and updates the project record via Supabase.
- **Add** pp/projects/[id]/edit/page.tsx route that loads an existing project's data and renders <ProjectForm> with projectId and initialData props for editing.
- **Fix** navigation: ensure "Back to projects" on the edit page returns to /projects (the project list), not the dashboard home page.
- **Verify** that updated baseline values are reflected in subsequent financial calculations via the existing /api/dashboard and /api/projects/[id] endpoints (no changes needed — they already read live from the database).

## Capabilities

### Modified Capabilities

- project-registration: Adds missing UPDATE capability for project baselines. The spec requirement "Project baseline can be updated" existed but had no implementation. This change adds delta requirements covering the PATCH API contract, edit page route, and navigation correctness.

## Impact

- **New files**: pp/projects/[id]/edit/page.tsx (edit page), pp/api/projects/[id]/route.ts — add PATCH handler to existing file.
- **Modified files**: pp/projects/[id]/project-detail-client.tsx — fix "Back to projects" link target if needed.
- **No schema changes**: Uses existing projects table columns (budget_cents, committed_hours, hourly_rate_cents).
- **No new dependencies**.
