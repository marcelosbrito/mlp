# Design — Seed Script and Reset Demo Data Button

## Context

The existing seed migration (`20261203_000000_seed_demo_data.sql`) contains only 3 projects with limited scenario coverage. The financial engine's risk classification logic can produce green, amber, and red outcomes, but the current dataset only demonstrates two of these. Users need a richer dataset and an easy reset mechanism for demos.

## Goals / Non-Goals

**Goals:**
- Create `supabase/seed.sql` with 4 projects covering all risk classifications
- Add `POST /api/reset-demo` endpoint for idempotent seed restoration
- Add "Reset Demo Data" button to the dashboard header in `app/layout.tsx`

**Non-Goals:**
- Modifying existing migrations (the seed migration remains untouched)
- Adding auth-gating to the reset endpoint (demo data is public anyway)
- Supporting selective resets (only full-reset is needed for demos)
- Creating a dedicated admin page for data management

## Decisions

### 1. Standalone `seed.sql` vs. extending existing migration
**Decision:** Create a new standalone `supabase/seed.sql` file rather than modifying the existing migration.

**Rationale:** Migrations are immutable once applied to a project. The existing seed migration is already referenced by other code paths. A separate seed script can be run independently via Supabase CLI (`npx supabase db reset`) or invoked programmatically through the API endpoint. This keeps migrations clean and allows the seed to evolve without migration churn.

**Alternatives considered:**
- Extending `20261203_000000_seed_demo_data.sql` — rejected because migrations should be immutable after first run.
- Creating a Next.js API route that runs raw SQL from a `.sql` file — rejected to avoid coupling the seed data format to the Node runtime; keeping it pure SQL makes it portable across environments.

### 2. Reset endpoint implementation approach
**Decision:** `POST /api/reset-demo` uses `TRUNCATE ... RESTART IDENTITY CASCADE` followed by re-inserting all seed records with fixed UUIDs via `ON CONFLICT DO NOTHING`.

**Rationale:** TRUNCATE is the fastest way to clear tables and resets sequences. Re-inserting with fixed UUIDs ensures idempotency — running reset twice produces identical state. The endpoint uses the server Supabase client (same pattern as existing API routes).

**Alternatives considered:**
- `DELETE FROM` without cascade — rejected because it leaves orphaned rows from foreign keys and doesn't reset sequences.
- Dropping and recreating tables — rejected because it breaks RLS policies, indexes, and views.

### 3. Seed data UUID scheme
**Decision:** Use the same fixed-UUID pattern as the existing migration (`a0000000-...`) but with new ranges to avoid conflicts:
- Projects: `b0000000-0000-0000-0000-000000000001` through `04`
- Contracts: `b0000000-0000-0000-0000-000000000101` through `04`
- SLA clauses: `b0000000-0000-0000-0000-000000010001` through `20`
- Engineering hours: `b0000000-0000-0000-0000-000000100001` through `40`
- Tickets: `b0000000-0000-0000-0000-000000200001` through `30`
- Imports: `b0000000-0000-0000-0000-000000300001` through `12`

**Rationale:** Same prefix pattern (`a000...`) maintains consistency with existing seed, but the `b` prefix avoids UUID collisions. Ranges are generous to allow future expansion without conflicts.

### 4. UI reset button placement
**Decision:** Place "Reset Demo Data" in `app/layout.tsx` header next to the page title, using a secondary button variant (not primary). The button calls the API via client-side fetch with loading/error state management.

**Rationale:** The layout file is already the single place where global chrome lives. A secondary button variant signals this is an auxiliary action, not a primary workflow step. Client-side fetch avoids creating a server action for a simple POST call.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| TRUNCATE could accidentally wipe user-created data in shared environments | The endpoint is intended for demo/public use only; RLS policies already restrict access. Add a confirmation dialog on the UI side before executing. |
| Seed SQL becomes stale if schema changes | Document that seed.sql must be updated alongside any schema migration that affects seedable tables. Add to AGENTS.md as a reminder. |
| Reset endpoint has no auth check (relies on RLS) | Existing RLS policies use `true` for all operations, meaning anyone with the database URL can modify data. This is acceptable for a public demo app; if auth is added later, the endpoint will inherit those protections automatically. |

## Migration Plan

1. Create `supabase/seed.sql` with 4 projects and all related records
2. Create `app/api/reset-demo/route.ts` (POST handler)
3. Update `app/layout.tsx` to add reset button in header
4. Test: run seed SQL against local Supabase, verify all 4 risk classifications appear correctly on dashboard
5. Test: call reset endpoint multiple times, verify idempotency

## Open Questions

None identified. All technical decisions are resolved based on existing patterns and constraints.
