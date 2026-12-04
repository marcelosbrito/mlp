## Why

As a CX systems integrator, we lose margin visibility until after the fact: SLA penalties are discovered in billing disputes, engineering burn rate is tracked in spreadsheets, and contract terms live in PDFs nobody re-reads. This change builds the MVP of the *AI SLA & Margin Leakage Predictor* — a single tool that ingests contracts, hours, and tickets, then deterministically computes margin and SLA risk so executives can act before penalties accrue.

## What Changes

- **New**: Project registration flow (client, contract, SLA terms, commercial baseline).
- **New**: PDF contract upload with AI-assisted SLA clause extraction via OmniRoute (free-tier cloud models only, automatic fallback; extracted clauses require explicit human confirmation before affecting risk scores).
- **New**: CSV/JSON import for engineering hours and operational tickets, with validation and normalization.
- **New**: Deterministic financial calculation engine (burn rate, gross margin, SLA penalty exposure) in TypeScript/SQL — no LLM involvement in the math.
- **New**: Executive dashboard with KPI cards, risk indicators, and contract review workflow.
- **New**: Rich synthetic seed dataset so public demos work without private uploads.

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
