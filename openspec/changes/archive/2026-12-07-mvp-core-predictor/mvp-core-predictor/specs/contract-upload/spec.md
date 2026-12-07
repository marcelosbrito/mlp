## Purpose

Uploads PDF contracts and extracts SLA clauses via OmniRoute AI, with a human confirmation gate so AI-extracted rules only affect risk scores after explicit user approval.

## ADDED Requirements

### Requirement: User can upload a PDF contract
The system SHALL accept PDF files (up to 10 MB) for an existing project, store them in object storage associated with the project, and make them available for extraction.

#### Scenario: Successful upload
- **WHEN** a user uploads a valid PDF under 10 MB for an existing project
- **THEN** the system stores the file, associates it with the project, and shows a success state with an option to run extraction

#### Scenario: Invalid file rejected
- **WHEN** a user uploads a non-PDF file or a file over 10 MB
- **THEN** the system rejects the upload with a clear error message and does not store the file

### Requirement: AI-assisted SLA clause extraction
The system SHALL extract SLA clauses from uploaded PDFs using free-tier cloud models via OmniRoute, with automatic fallback to another free-tier provider on quota exhaustion (HTTP 429/503). The system MUST NOT use local models or paid providers for this extraction.

#### Scenario: Extraction succeeds
- **WHEN** a user runs extraction on an uploaded PDF and at least one free-tier provider returns a result
- **THEN** the system returns structured SLA clauses (clause text, response time target, resolution time target, penalty rate) for review

#### Scenario: All free-tier providers exhausted
- **WHEN** every free-tier provider in the fallback chain fails with quota exhaustion or an error
- **THEN** the system reports extraction failure with a clear message and does not create any clause records marked as confirmed

### Requirement: Extracted clauses require human confirmation
The system SHALL display each extracted clause with its text and structured fields, and SHALL NOT include unconfirmed clauses in financial risk calculations. A clause only affects risk scores after explicit user confirmation.

#### Scenario: User confirms a clause
- **WHEN** a user reviews an extracted clause and clicks confirm
- **THEN** the clause status becomes confirmed and it is included in subsequent SLA exposure calculations

#### Scenario: Unconfirmed clause excluded from risk
- **WHEN** extraction produces clauses but the user has not confirmed any of them
- **THEN** the financial engine computes SLA penalty exposure using only previously confirmed clauses (or zero if none)

### Requirement: Extraction can be re-run and edited
The system SHALL allow users to re-run extraction on a contract or edit structured fields of an extracted clause; the latest user-confirmed state takes precedence in calculations.

#### Scenario: Re-run extraction
- **WHEN** a user re-runs extraction on the same PDF after editing clauses
- **THEN** new extractions are shown as pending review and do not overwrite previously confirmed clauses
