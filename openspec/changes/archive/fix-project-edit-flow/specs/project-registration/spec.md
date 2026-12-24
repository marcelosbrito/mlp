# Spec Delta — project-registration

## ADDED Requirements

### Requirement: Project baseline can be updated via PATCH API
The system SHALL expose a PATCH /api/projects/[id] endpoint that accepts budget_cents, committed_hours, and hourly_rate_cents in the request body, validates each field server-side (budget > 0, rate > 0), updates the project record in Supabase, and returns the updated project. Invalid fields MUST return HTTP 422 with per-field error messages; valid requests MUST return HTTP 200 with the updated record.

#### Scenario: Successful baseline update
- **WHEN** a user PATCHes /api/projects/{id} with udget_cents: 12000000, committed_hours: 600, and hourly_rate_cents: 9000
- **THEN** the system updates the project record, returns HTTP 200 with the updated fields, and subsequent dashboard queries reflect the new values

#### Scenario: Invalid budget rejected
- **WHEN** a user PATCHes /api/projects/{id} with udget_cents: -100 or udget_cents: 0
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
