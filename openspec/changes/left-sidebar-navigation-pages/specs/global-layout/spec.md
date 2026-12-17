# Spec Delta — global-layout

## ADDED Requirements

### Requirement: Persistent left sidebar alongside header and footer
The system SHALL render a persistent left-hand sidebar beneath the existing sticky header (`top-16`) and above the minimal footer across all application routes, including static pages (`/changelog`, `/faq`, `/privacy`). The sidebar MUST NOT replace, remove, or modify any of the seven existing global-layout requirements (footer nav links, theme toggle icons, header padding, brand wordmark, TASA Orbiter typography, hydration safety, FAQ accordion icons).

#### Scenario: Sidebar renders on all routes including static pages
- **WHEN** the user navigates to `/changelog`, `/faq`, or `/privacy`
- **THEN** the persistent left sidebar is visible and functional, allowing navigation back to any workspace page without leaving the shell

### Requirement: Three-column group organization in sidebar
The system SHALL organize all sidebar links into three logical groups mirroring domain tables and operational workflows: "OVERVIEW" (Executive Dashboard), "OPERATIONS" (Projects & P&L, Contracts & PDFs, SLA Clauses with pending count badge, Hours & Tickets), and "INGESTION & AI" (Data Imports, AI Risk Insights). Group headers MUST be visually distinct from link items using uppercase text styling.

#### Scenario: Sidebar groups render correctly
- **WHEN** the sidebar is expanded on desktop at `/projects`
- **THEN** three group headers ("OVERVIEW", "OPERATIONS", "INGESTION & AI") are visible with their respective links organized under each header in the specified order

### Requirement: SLA Clauses pending count badge
The system SHALL display a numeric badge next to the "SLA Clauses" sidebar link showing the count of clauses with `pending_review` status. The badge MUST update reactively when clauses are approved or rejected without requiring a page reload.

#### Scenario: Badge shows correct pending count
- **WHEN** three SLA clauses exist in `pending_review` status and the user views `/projects`
- **THEN** the "SLA Clauses" sidebar link displays a badge with the number "3" next to its icon and label
