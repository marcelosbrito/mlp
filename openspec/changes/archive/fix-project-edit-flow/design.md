## Context

The MVP change scaffolded the project registration flow but left two gaps: no PATCH /api/projects/[id] handler and no /projects/[id]/edit page route. The existing ProjectForm component already supports editing via optional projectId and initialData props, so the UI layer is partially ready — only the server endpoint and page route are missing.

## Goals / Non-Goals

**Goals:**
- Implement PATCH handler in pp/api/projects/[id]/route.ts that validates and updates project baselines.
- Create /projects/[id]/edit/page.tsx that loads project data and renders the existing ProjectForm.
- Fix "Back to projects" navigation on the edit page to point to /projects instead of /.

**Non-Goals:**
- No changes to the database schema — uses existing columns.
- No authentication middleware added (per MVP constraint #3).
- No SLA term fields added (per proposal constraint #2).
- No multi-contract support or other MVP scope creep.

## Decisions

### D1: Extend existing route file instead of creating a new one
The PATCH handler goes in pp/api/projects/[id]/route.ts alongside the existing GET handler. This follows Next.js App Router conventions where a single oute.ts can export multiple HTTP method handlers (GET, POST, PATCH). Alternative: create a separate update/route.ts — rejected because it would diverge from the existing pattern and require updating all client-side references.

### D2: Server component for edit page with ProjectForm
The edit page is a server component that fetches project data via Supabase, then passes it as props to the client-side <ProjectForm> component (same pattern used by pp/projects/new/page.tsx). This keeps data fetching on the server and reuses the existing form component without duplication.

### D3: Validation mirrors POST handler
The PATCH handler uses identical field validation logic to the POST handler (client_name required, udget_cents > 0, hourly_rate_cents > 0), ensuring consistency. Only udget_cents, committed_hours, and hourly_rate_cents are accepted as updatable fields; other fields (client_name, start_date) are intentionally not editable to prevent accidental data corruption of core identifiers.

### D4: "Back to projects" navigates to /projects
The edit page's back link points to /projects (the project list page), matching the user's mental model of returning to a list view after editing. The dashboard (/) is a portfolio overview, not a project listing — users expect to see their updated project in the list immediately.

## Risks / Trade-offs

- **Partial field updates**: PATCH accepts only budget_cents, committed_hours, hourly_rate_cents. If a user needs to change client_name or start_date later, they must be added as updatable fields. ? Mitigation: document current limits; add more fields in follow-up if needed.
- **No optimistic UI on edit page**: The form uses standard fetch + redirect pattern (same as new project creation). No optimistic updates or inline error display beyond the form's built-in validation. ? Acceptable for MVP scope.

## Migration Plan

Greenfield fix — no data migration needed:
1. Add PATCH handler to pp/api/projects/[id]/route.ts.
2. Create pp/projects/[id]/edit/page.tsx with server-side project fetch and ProjectForm render.
3. Fix "Back to projects" link in edit page (or in project-detail-client.tsx if shared).
4. Verify: navigate to any project's edit page, modify a field, submit — confirm dashboard reflects changes after redirect.

**Rollback:** Delete the two new/modified files; no database or schema impact.

## Open Questions

None identified. All requirements are covered by existing specs and the current codebase structure supports this approach without ambiguity.
