## Purpose

Deterministically computes burn rate, gross margin, and SLA penalty exposure from confirmed contract terms and imported operational data, with no LLM involvement in the math.

## ADDED Requirements

### Requirement: Burn rate is computed deterministically
The system SHALL compute monthly engineering burn rate as (sum of imported engineering hours × hourly rate) divided by months elapsed since project start. The same inputs MUST always produce the same output (no randomness, no model inference).

#### Scenario: Known inputs produce expected burn rate
- **WHEN** a project has 500 hours at an hourly rate of 80 over 3 months
- **THEN** the system reports a monthly burn rate of 13333.33 (currency)

### Requirement: Gross margin is computed deterministically
The system SHALL compute gross margin as (revenue − cost of delivery) / revenue, where revenue is the project budget and cost of delivery includes engineering hours × hourly rate plus recorded operational costs. The same inputs MUST always produce the same output.

#### Scenario: Margin calculation
- **WHEN** a project has budget 100000 and total delivery cost 60000
- **THEN** the system reports gross margin of 40%

#### Scenario: Zero revenue handled gracefully
- **WHEN** a project has zero recorded revenue
- **THEN** the system displays margin as "N/A" rather than an error or division-by-zero value

### Requirement: SLA penalty exposure is computed from confirmed clauses only
The system SHALL compute expected monthly SLA penalty exposure as the sum, over confirmed SLA clauses, of (penalty rate × contract value × breach probability), where breach probability is derived deterministically from ticket history (e.g., share of tickets that exceeded their SLA target). Unconfirmed or rejected clauses MUST be excluded.

#### Scenario: Confirmed clause with breach history
- **WHEN** a project has one confirmed clause (5% penalty rate, contract value 100000) and 20% of recent tickets breached the SLA target
- **THEN** the system reports monthly SLA exposure of 10000 (5% × 100000 × 0.20)

#### Scenario: Unconfirmed clause excluded
- **WHEN** a project has an unconfirmed extracted clause with a penalty rate but no confirmed clauses
- **THEN** the system reports SLA exposure of zero

### Requirement: Calculations are auditable
The system SHALL expose the inputs and intermediate values used in each financial calculation (hours, rates, budget, confirmed clauses, breach counts) so users can verify results.

#### Scenario: Audit view available
- **WHEN** a user opens the details for a project's margin or exposure figure
- **THEN** the system displays the input values and intermediate steps used to compute it
