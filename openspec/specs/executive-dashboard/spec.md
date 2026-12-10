## Purpose

Provides executives a dashboard view of KPIs (margin, burn rate, SLA risk), deterministic risk indicators, and the contract review workflow for pending AI-extracted clauses.

## Requirements

### Requirement: Dashboard displays project-level KPIs
The system SHALL display gross margin, monthly burn rate, and SLA penalty exposure as KPI cards for the selected project.

#### Scenario: Data present
- **WHEN** a project has confirmed terms and imported data
- **THEN** the dashboard renders KPI cards with computed values

#### Scenario: No data yet
- **WHEN** a project has no imported hours or tickets
- **THEN** the dashboard shows empty states for affected KPIs rather than zeros that could be misread as real figures

### Requirement: Risk indicators use deterministic thresholds
The system SHALL classify each project's risk level (low / medium / high) using fixed, documented thresholds over margin and SLA exposure, and display them with consistent color coding.

#### Scenario: High-risk project flagged
- **WHEN** a project's SLA exposure exceeds the high-risk threshold
- **THEN** the dashboard shows a red "high risk" indicator for that project

### Requirement: Contract review workflow is accessible from the dashboard
The system SHALL list AI-extracted clauses awaiting confirmation with confirm/reject actions; confirming a clause MUST update financial engine inputs and recompute exposure.

#### Scenario: Confirming a clause updates exposure
- **WHEN** an executive confirms a pending SLA clause on the dashboard
- **THEN** the project's SLA penalty exposure is recomputed to include that clause

### Requirement: Demo data works without uploads
The system SHALL seed synthetic demo projects (contracts, confirmed clauses, hours, tickets) so the dashboard renders meaningfully on first load for public demos. The system SHALL provide a "Reset Demo Data" button in the dashboard header that restores all seeded records via `POST /api/reset-demo`.

#### Scenario: First load with no user data
- **WHEN** a new user opens the dashboard without registering any project
- **THEN** the dashboard displays seeded demo projects with computed KPIs and risk indicators

#### Scenario: User resets demo data
- **WHEN** a user clicks "Reset Demo Data" in the dashboard header
- **THEN** the system calls `POST /api/reset-demo`, clears all seedable tables, re-inserts the seed dataset, and refreshes the dashboard view with the restored data

### Requirement: Dashboard header includes demo reset control
The system SHALL display a "Reset Demo Data" button in the dashboard header that calls the `/api/reset-demo` endpoint. The button must show loading and success/error states to the user.

#### Scenario: Reset button appears on dashboard
- **WHEN** a user navigates to the executive dashboard (`/`)
- **THEN** a "Reset Demo Data" button is visible in the page header alongside existing controls

#### Scenario: Reset button shows feedback
- **WHEN** a user clicks "Reset Demo Data" and the API call completes
- **THEN** the system shows a success toast or inline confirmation; if the call fails, an error message is displayed without crashing the page
