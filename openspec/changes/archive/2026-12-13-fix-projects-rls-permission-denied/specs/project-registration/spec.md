# Spec Delta

## ADDED Requirements

### Requirement: Projects table enforces RLS policies for authenticated access
The system SHALL enforce Row Level Security (RLS) on the `projects` table so that only authenticated users can INSERT, SELECT, UPDATE, and DELETE project records. All RLS policies MUST follow the same permissive pattern used by other tables in the schema (`USING (true)` / `WITH CHECK (true)`) to support single-tenant demo usage while maintaining baseline auth gating.

#### Scenario: Authenticated user creates a project
- **WHEN** an authenticated user POSTs to `/api/projects` with valid required fields
- **THEN** the Supabase client inserts the row into the `projects` table and returns the created record (HTTP 201)

#### Scenario: Unauthenticated request to create a project
- **WHEN** an unauthenticated or anonymous request POSTs to `/api/projects`
- **THEN** PostgreSQL rejects the INSERT via RLS policy denial and the API returns HTTP 403 or 500

#### Scenario: Authenticated user lists projects
- **WHEN** an authenticated user GETs `/api/projects`
- **THEN** the Supabase client selects all rows from `projects` and returns them (HTTP 200)
