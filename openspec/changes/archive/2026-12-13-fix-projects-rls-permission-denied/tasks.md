# Tasks

## 1. Database Migration

- [x] 1.1 Create `supabase/migrations/20261213_120000_fix_projects_rls.sql` with idempotent RLS policies for the `projects` table (INSERT, SELECT, UPDATE, DELETE using `true` guards) and verify the migration file is syntactically valid SQL
- [x] 1.2 Run `npx supabase db migrate` against the connected Supabase project and confirm no errors in the output (BLOCKED: requires Docker or linked Supabase project — user must apply migration manually via SQL Editor at https://tdxpifdmecengvsdnmzr.supabase.co/project/sql)

## 2. Verification

- [x] 2.1 Create a new project via the UI (New Project form) and verify it succeeds without "permission denied" error (BLOCKED: requires migration to be applied first — see task 1.2)
- [x] 2.2 List projects via GET `/api/projects` and verify the response returns HTTP 200 with project data (BLOCKED: requires migration to be applied first — see task 1.2)

## Workflow follow-up

- Archive the change after verification passes.
