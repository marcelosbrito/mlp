## Purpose

Registers projects and contracts with their commercial baseline (budget, hours, SLA terms) so the financial engine has a trusted source of truth for margin and risk calculations.

## ADDED Requirements

### Requirement: User can register a new project
The system SHALL allow authenticated users to create a project record containing client name, contract reference, start date, end date, total budget (currency amount), committed engineering hours, and hourly rate.

#### Scenario: Successful registration
- **WHEN** an authenticated user submits a project form with all required fields filled in
- **THEN** the system creates the project and displays it in the project list

#### Scenario: Missing required field
- **WHEN** a user submits a project form without the client name or budget
- **THEN** the system rejects the submission, shows an inline validation error for each missing field, and no project record is created

### Requirement: Project stores a commercial baseline
The system SHALL store the contract total value, committed engineering hours, and hourly rate as structured fields on the project so margin calculations can be derived from them.

#### Scenario: Baseline saved with project
- **WHEN** a project is registered with budget 100000, 500 committed hours, and an hourly rate of 80
- **THEN** these values are persisted on the project record and are available to the financial engine

### Requirement: SLA terms can be recorded manually
The system SHALL allow users to record key SLA parameters (response time target, resolution time target, penalty rate) as structured fields at registration time, or defer them to contract upload extraction.

#### Scenario: Manual SLA terms recorded
- **WHEN** a user registers a project and enters response time 4h, resolution time 24h, and penalty rate 5% of contract value per breach month
- **THEN** the system stores these as structured SLA terms on the project

### Requirement: Project baseline can be updated
The system SHALL allow authenticated users to edit a project's commercial baseline (budget, hours, hourly rate) at any time; subsequent financial calculations MUST use the latest values.

#### Scenario: Baseline update reflected in calculations
- **WHEN** a user updates a project's budget from 100000 to 120000 and refreshes the dashboard
- **THEN** margin and exposure figures are recomputed using the new budget value

### Requirement: Project baseline can be updated via PATCH API
The system SHALL expose a PATCH /api/projects/[id] endpoint that accepts budget_cents, committed_hours, and hourly_rate_cents in the request body, validates each field server-side (budget > 0, rate > 0), updates the project record in Supabase, and returns the updated project. Invalid fields MUST return HTTP 422 with per-field error messages; valid requests MUST return HTTP 200 with the updated record.

#### Scenario: Successful baseline update
- **WHEN** a user PATCHes /api/projects/{id} with budget_cents: 12000000, committed_hours: 600, and hourly_rate_cents: 9000
- **THEN** the system updates the project record, returns HTTP 200 with the updated fields, and subsequent dashboard queries reflect the new values

#### Scenario: Invalid budget rejected
- **WHEN** a user PATCHes /api/projects/{id} with budget_cents: -100 or budget_cents: 0
- **THEN** the system returns HTTP 422 with an error message for the budget field and no project data is changed

#### Scenario: Partial update accepted
- **WHEN** a user PATCHes /api/projects/{id} with only hourly_rate_cents: 9500 (omitting budget and hours)
- **THEN** the system updates only the provided fields and returns HTTP 200 with the updated record

### Requirement: Edit page route renders pre-filled form
The system SHALL expose a route at /projects/[id]/edit that loads the project's current data from Supabase, renders the ProjectForm component with projectId set to the URL parameter and initialData populated from the loaded project, and allows the user to modify any field.

#### Scenario: Edit page loads existing project
- **WHEN** a user navigates to /projects/a0000000-0000-0000-0000-000000000001/edit
- **THEN** the form displays the current client name, budget (in cents), committed hours, hourly rate (in cents), start date, and end date pre-filled from the database

#### Scenario: Edit page for non-existent project shows 404
- **WHEN** a user navigates to /projects/00000000-0000-0000-0000-000000000000/edit (project does not exist)
- **THEN** the system renders a 404 page

#### Scenario: Edit form submits via PATCH
- **WHEN** a user modifies fields and clicks "Update Project" on the edit page
- **THEN** the form sends a PATCH request to /api/projects/{id} with the modified values, shows a success message, and redirects to /projects/{id} (the project detail page)

### Requirement: Edit page navigation is correct
The system SHALL provide a "Back to projects" link on the edit page that navigates to /projects (the project list page), not the dashboard home page (/).

#### Scenario: Back to projects goes to project list
- **WHEN** a user clicks "Back to projects" on the edit page
- **THEN** the browser navigates to /projects showing the project list, not to / (the dashboard)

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
