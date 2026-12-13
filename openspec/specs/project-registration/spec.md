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
