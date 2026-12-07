## Purpose

Imports engineering hours and operational tickets from CSV/JSON exports, validates them row by row, and normalizes them into canonical internal models that the financial engine consumes.

## ADDED Requirements

### Requirement: User can import engineering hours
The system SHALL accept CSV or JSON files with fields (project_id, date, engineer, hours) for an existing project, validate each row, and import valid rows while reporting per-row errors without aborting the whole import.

#### Scenario: Valid file imported
- **WHEN** a user uploads a CSV with 100 valid hour rows for an existing project
- **THEN** all rows are stored and the UI shows "100 rows imported"

#### Scenario: Invalid rows reported
- **WHEN** a user uploads a CSV where 5 of 100 rows have missing dates or negative hours
- **THEN** the system imports the 95 valid rows, rejects the 5 invalid ones, and displays an error report listing each failed row with its reason

### Requirement: User can import operational tickets
The system SHALL accept CSV or JSON files with fields (ticket_id, project_id, type, priority, status, created_at, resolved_at), normalize them into canonical ticket records, and make imports idempotent by ticket_id.

#### Scenario: Valid file imported
- **WHEN** a user uploads a JSON export with 50 tickets for an existing project
- **THEN** all tickets are stored with normalized dates and statuses

#### Scenario: Duplicate import is idempotent
- **WHEN** a user re-uploads the same ticket file
- **THEN** no duplicate records are created; existing tickets are updated in place where values changed

### Requirement: Imported data is traceable
The system SHALL record the source file name and import timestamp for each imported row so calculations can be audited back to their origin.

#### Scenario: Traceability visible
- **WHEN** a user inspects an imported hour row or ticket
- **THEN** the record shows the originating file name and import timestamp
