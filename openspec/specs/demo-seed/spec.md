## Purpose

Provides a synthetic demo dataset with four realistic CX integrator project scenarios and an API endpoint to reset all seed data to its initial state without manual database intervention.

## Requirements

### Requirement: Seed script defines four CX integrator projects
The system SHALL include `supabase/seed.sql` containing exactly four projects representing distinct risk profiles: Healthy Project, Hidden Scope Creep, Margin Erosion via Senior Hour Overruns, and Critical SLA Penalty Exposure. Each project uses fixed UUIDs for deterministic re-insertion.

#### Scenario: Seed script contains all four scenarios
- **WHEN** `supabase/seed.sql` is read
- **THEN** it contains INSERT statements for exactly 4 projects with client names representing fictional CX integrators, each with distinct budget, committed hours, hourly rate, and date ranges that produce different risk classifications

#### Scenario: Seed data uses fixed deterministic UUIDs
- **WHEN** the seed script is executed
- **THEN** every record (projects, contracts, clauses, hours, tickets, imports) uses a fixed UUID that allows idempotent re-insertion via `ON CONFLICT DO NOTHING`

### Requirement: Seed data exercises all risk classifications
The system SHALL produce at least one green-risk project and at least one red-risk project from the seed dataset when evaluated by the financial engine.

#### Scenario: Healthy project produces green risk
- **WHEN** the financial engine evaluates the healthy project with its hours, clauses, and tickets
- **THEN** `classifyRisk` returns `"green"` (burn rate ≤ 10%, margin within target, SLA exposure ratio ≤ 1%)

#### Scenario: Scope creep project produces red risk
- **WHEN** the financial engine evaluates the scope creep project with inflated hours from disguised feature-request tickets
- **THEN** `classifyRisk` returns `"red"` (burn rate > 20% or margin below target by > 8%)

#### Scenario: SLA exposure project produces red risk
- **WHEN** the financial engine evaluates the critical SLA project with numerous P1/P2 breaches and high penalty rates
- **THEN** `classifyRisk` returns `"red"` (SLA exposure ratio > 5% of contract value)

### Requirement: Reset demo data endpoint restores seed state
The system SHALL expose a `POST /api/reset-demo` endpoint that truncates all seedable tables and re-inserts the complete seed dataset using fixed UUIDs. The endpoint must be idempotent — calling it multiple times produces identical database state.

#### Scenario: Successful reset
- **WHEN** an authenticated user calls `POST /api/reset-demo`
- **THEN** all projects, contracts, clauses, hours, tickets, and imports are cleared and re-populated with the seed dataset; the response returns `{ success: true }`

#### Scenario: Reset is idempotent
- **WHEN** `POST /api/reset-demo` is called twice in succession
- **THEN** both calls return `{ success: true }` and the database contains exactly one copy of each seed record (no duplicates)

### Requirement: Seed data includes realistic ticket patterns for scope creep detection
The system SHALL include tickets that simulate hidden scope creep — feature-request type tickets disguised as incidents or low-priority items, with resolved_at timestamps showing extended resolution times.

#### Scenario: Scope creep tickets have distinguishing attributes
- **WHEN** the scope creep project's tickets are queried
- **THEN** at least 3 tickets have `type = 'feature'` mixed among incident tickets, and their `resolved_at - created_at` spans exceed typical SLA targets
