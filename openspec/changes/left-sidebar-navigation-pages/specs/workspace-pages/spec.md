# Spec Delta — workspace-pages

## Purpose

Provides six operational workspace pages that render real or seeded Supabase data with interactive tables, search/filter/sort, and clear empty states with direct CTAs for CX integrator daily workflows.

## ADDED Requirements

### Requirement: Portfolio projects table at /projects
The system SHALL display a portfolio-level table of all CX engagements at `/projects`, showing client name, contract value, target margin vs. projected margin, burn rate %, completion %, and risk status badge (green/amber/red). The table MUST support text search across client names and scope descriptions, risk-level filter pills (All / Critical / Warning / Healthy), and right-aligned sortable numeric columns using `tabular-nums`.

#### Scenario: Portfolio table renders seeded data
- **WHEN** the user navigates to `/projects` with demo seed data loaded
- **THEN** the page displays a table with four rows, one per synthetic CX project, each showing correct client name, contract value, margin delta, burn rate percentage, completion percentage, and risk badge color

#### Scenario: Risk filter pills narrow results
- **WHEN** the user clicks the "Critical" filter pill on `/projects`
- **THEN** only projects with critical risk status are visible in the table

### Requirement: Contracts & PDFs repository at /contracts
The system SHALL display a table of uploaded client agreements stored in Supabase Storage, showing file name, page count, parsing status (unpdf), extracted clause counts, and upload date. The table MUST include an "Upload PDF Contract" CTA button that triggers the existing PDF upload workflow via `POST /api/projects/[id]/imports`.

#### Scenario: Contracts table shows uploaded files
- **WHEN** the user navigates to `/contracts` with seeded contract data
- **THEN** the page displays a table listing each contract with its file name, page count, parsing status badge, and clause extraction count

#### Scenario: Empty state shows upload CTA
- **WHEN** no contracts exist in the database at `/contracts`
- **THEN** the page displays an empty state message "No contracts uploaded yet" with a primary "Upload PDF Contract" button

### Requirement: SLA Clauses governance table at /sla-clauses
The system SHALL display a dedicated Human-in-the-Loop governance table listing all AI-extracted SLA obligations and penalty clauses across contracts, showing source PDF page references, penalty exposure formulas, status (pending_review / approved / rejected), and inline Approve / Edit / Reject actions. The sidebar navigation link MUST show a pending count badge when `pending_review` clauses exist.

#### Scenario: SLA clauses table shows all extracted clauses
- **WHEN** the user navigates to `/sla-clauses` with seeded clause data
- **THEN** the page displays a table listing each clause with source PDF, page number, penalty description, exposure amount, status badge, and action buttons

#### Scenario: Approving a clause updates risk score
- **WHEN** the user clicks "Approve" on a pending_review SLA clause at `/sla-clauses`
- **THEN** the clause status persists as `approved` in Supabase and the parent project's deterministic SLA exposure recalculates, updating the risk badge on `/` and `/projects`

#### Scenario: Rejecting a clause removes penalty exposure
- **WHEN** the user clicks "Reject" on an SLA clause at `/sla-clauses`
- **THEN** the clause status persists as `rejected` in Supabase and the parent project's deterministic SLA exposure recalculates without that clause's penalty amount

### Requirement: Hours & Tickets operational ledger at /operations
The system SHALL display a unified operational ledger with two tabs — Engineering Worklogs (planned vs. actual hours, role hourly rates, burn contribution) and Support/Delivery Tickets (Jira/Zendesk keys, priority, SLA countdowns, AI scope-creep flags). Both sub-tables MUST support search and filter controls.

#### Scenario: Operations page shows worklog tab by default
- **WHEN** the user navigates to `/operations`
- **THEN** the Engineering Worklogs tab is active and displays a table of planned vs. actual hours per project with role hourly rates and burn contribution columns

#### Scenario: Switching to tickets tab shows support data
- **WHEN** the user clicks the "Tickets" tab on `/operations`
- **THEN** the Support Tickets sub-table renders showing ticket keys, priority levels, SLA countdown indicators, and AI scope-creep flag badges

### Requirement: Data Imports & Uploads hub at /imports
The system SHALL provide a centralized ingestion hub for uploading PDF contracts (unpdf + OmniRoute clause extraction) and importing CSV/JSON operational exports (Jira tickets, Toggl/Clockify timesheets). Each upload/import MUST display Zod row-level validation feedback and import history logs.

#### Scenario: PDF contract upload with validation
- **WHEN** the user selects a PDF file via the "Upload Contract" form on `/imports`
- **THEN** the system validates the file type, uploads to Supabase Storage, triggers unpdf parsing, and displays success or error feedback

#### Scenario: CSV import with row-level validation
- **WHEN** the user imports a CSV timesheet file on `/imports`
- **THEN** each row is validated against Zod schemas and invalid rows display inline error messages while valid rows are queued for insertion

### Requirement: AI Risk & Scope Insights at /insights
The system SHALL provide a consolidated view of AI-detected scope creep signals, anomaly explanations, and executive mitigation action plans generated via OmniRoute free-tier models. When all providers exhaust simultaneously, the page MUST display a graceful `AI_QUOTA_EXHAUSTED` fallback message instead of crashing.

#### Scenario: Insights page shows detected anomalies
- **WHEN** the user navigates to `/insights` with existing AI analysis data
- **THEN** the page displays a list of scope creep signals, each showing project name, anomaly type, confidence score, and suggested mitigation action

#### Scenario: Graceful fallback when AI quota exhausted
- **WHEN** all OmniRoute free-tier providers return 429 or 503 on `/insights`
- **THEN** the page displays a non-blocking banner "AI analysis temporarily unavailable — quota exhausted" without crashing the page or showing stack traces
