# Proposal

## Why

Authenticated users cannot create new projects because the `projects` table lacks Row Level Security (RLS) policies. The table was created in migration `20261202_000000_create_core_tables.sql`, but RLS policies were only applied to other tables (`contracts`, `sla_clauses`, `engineering_hours`, `tickets`, `imports`) in a subsequent migration — the `projects` table was inadvertently omitted. This causes a "permission denied for table projects" error on every INSERT and SELECT via the Supabase anon key client used by the API routes.

## What Changes

- Add RLS policies to the `projects` table so authenticated users can INSERT, SELECT, UPDATE, and DELETE project records.
- Create a new Supabase migration file to apply these policies idempotently (using `IF NOT EXISTS` / `DO $$` guards).

## Capabilities

### Modified Capabilities

- **project-registration**: Adds the requirement that project creation (and all related reads/writes) succeeds for authenticated users via RLS-enforced INSERT/SELECT/UPDATE/DELETE policies on the `projects` table.

## Impact

- **New file:** `supabase/migrations/YYYYMMDDHHMMSS_fix_projects_rls.sql`
- **Modified behavior:** `app/api/projects/route.ts` POST (create) and GET (list) will succeed for authenticated users instead of returning 500 "permission denied".
- **No API contract changes** — the endpoint signatures remain identical.
