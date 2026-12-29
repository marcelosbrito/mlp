## Why

As a CX systems integrator, we lose margin visibility until after the fact: SLA penalties are discovered in billing disputes, engineering burn rate is tracked in spreadsheets, and contract terms live in PDFs nobody re-reads. This change builds the MVP of the *AI SLA & Margin Leakage Predictor* — a single tool that ingests contracts, hours, and tickets, then deterministically computes margin and SLA risk so executives can act before penalties accrue.

## What Changes

- **New**: Project registration flow (client, contract, SLA terms, commercial baseline).
- **New**: PDF contract upload with AI-assisted SLA clause extraction via OmniRoute (free-tier cloud models only, automatic fallback; extracted clauses require explicit human confirmation before affecting risk scores).
- **New**: CSV/JSON import for engineering hours and operational tickets, with validation and normalization.
- **New**: Deterministic financial calculation engine (burn rate, gross margin, SLA penalty exposure) in TypeScript/SQL — no LLM involvement in the math.
- **New**: Executive dashboard with KPI cards, risk indicators, and contract review workflow.
- **New**: Rich synthetic seed dataset so public demos work without private uploads.

## Constraints

These constraints are intentional MVP limitations that may be expanded in later phases:

1. **Single contract per project** — The UI disables the PDF upload button after the first successful upload (`contracts.length > 0`). A single `storage_path` is stored per contract record, and the extraction endpoint operates on the most recently uploaded contract. Multiple contracts per project are not supported in this version; if a client has multiple agreements, they should be registered as separate projects.

2. **SLA terms can be recorded manually or via PDF extraction** — Key SLA parameters (response time target, resolution time target, penalty rate) are captured as optional structured fields at registration time. They can also be extracted from uploaded PDF contracts via AI; if both manual and extracted values exist, the confirmed extracted clauses take precedence in financial calculations. This dual-path approach lets users record SLA terms without a contract PDF while still benefiting from automated extraction when available.

3. **No authentication middleware** — The API routes currently use `createServerSupabase()` with permissive RLS policies (`USING (true)`) for development. Production deployment requires proper Supabase Auth integration with role-based access control before exposing these endpoints publicly.

4. **Desktop-first responsive layout only** — The UI is optimized for desktop browsers; mobile responsiveness follows standard Tailwind breakpoints but has not been exhaustively tested on mobile devices.

5. **Batch imports only** — Engineering hours and tickets are imported via file upload (CSV/JSON); real-time streaming or webhook integrations are out of scope for this MVP.

## Capabilities

### New Capabilities

- `project-registration`: registering projects/contracts with commercial baseline (budget, hours, SLA terms) that feeds the financial engine.
- `contract-upload`: uploading PDF contracts and extracting SLA clauses via OmniRoute AI, with human confirmation gate before extracted rules affect risk scores.
- `data-import`: importing engineering hours and operational tickets from CSV/JSON exports with validation and normalization into canonical internal models.
- `financial-engine`: deterministic calculation of burn rate, gross margin, and SLA penalty exposure from confirmed contract terms and imported operational data.
- `executive-dashboard`: executive view of KPIs, margin leakage risk indicators, and the contract review workflow (extracted clauses awaiting confirmation).

### Modified Capabilities

- *(none — no existing specs in `openspec/specs/`)*

## Impact

- **New codebase scope**: Next.js (App Router) + TypeScript app, Supabase (PostgreSQL + Auth + Storage), OmniRoute AI gateway integration.
- **New APIs**: project registration endpoints, contract upload endpoint, CSV/JSON import endpoints, financial calculation service (deterministic), dashboard data endpoints.
- **New dependencies**: `@ai-sdk/openai`, Zod, unpdf, Recharts, shadcn/ui (per existing stack in `openspec/config.yaml`).
- **No breaking changes**: greenfield MVP; no existing production code is affected.
