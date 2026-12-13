# Design

## Context

The `projects` table was created in migration `20261202_000000_create_core_tables.sql` without RLS. A subsequent migration (`20261203_000001_setup_storage_and_rls.sql`) added RLS policies to all other tables but omitted `projects`. The API route at `app/api/projects/route.ts` uses the Supabase anon key client, which requires an INSERT policy on every table it writes to.

## Goals / Non-Goals

**Goals:**
- Add idempotent RLS policies for the `projects` table (INSERT, SELECT, UPDATE, DELETE).
- Match the existing permissive pattern (`USING (true)` / `WITH CHECK (true)`) used by all other tables.

**Non-Goals:**
- Tenant isolation or multi-tenant RLS guards (single-user demo app).
- Changes to the API route logic, validation, or response format.
- RLS policy changes on child tables (they already have policies).

## Decisions

1. **Idempotent migration with `DO $$` / `IF NOT EXISTS` guards.**
   - *Rationale:* Migrations may be re-run during development; idempotency prevents errors on repeated execution. Consistent with the project's existing migration style (see `20261202_000000_create_core_tables.sql`).

2. **Permissive `true` guards matching existing patterns.**
   - *Rationale:* The app is a single-user demo; all other tables use `USING (true)` / `WITH CHECK (true)`. Introducing tenant-scoped policies would be inconsistent and unnecessary for the demo scope.

3. **Single migration file with four policies (INSERT, SELECT, UPDATE, DELETE).**
   - *Rationale:* All policies belong to one logical fix; grouping them avoids partial-apply states during development.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Migration not applied in existing deployed instances | The migration is additive (new file); running `npx supabase db migrate` applies it. No data loss or breaking change. |
| Permissive RLS allows any authenticated user to see all projects | Acceptable for single-tenant demo; consistent with existing table policies. If multi-tenancy is added later, policies can be tightened. |

## Migration Plan

1. Create migration file `supabase/migrations/YYYYMMDDHHMMSS_fix_projects_rls.sql`.
2. Run `npx supabase db migrate` to apply it against the connected Supabase project.
3. Verify by creating a new project via the UI — no "permission denied" error should appear.

## Open Questions

None.
