## Context

Greenfield MVP for the *AI SLA & Margin Leakage Predictor*. Stack (per `openspec/config.yaml`): Next.js App Router + TypeScript, Tailwind CSS + shadcn/ui + Recharts, Supabase (PostgreSQL + Auth + Storage), OmniRoute as AI runtime gateway (`@ai-sdk/openai` + Zod), unpdf for PDF text extraction. Hard constraints:

- Application runtime MUST use only free-tier cloud models via OmniRoute with automatic fallback; local (localhost/Ollama/LM Studio) or paid fallbacks are strictly prohibited.
- All financial calculations MUST be 100% deterministic TypeScript/SQL.
- AI-extracted SLA clauses require explicit human confirmation before affecting risk scores.
- A rich synthetic seed dataset must make public demos work without private uploads.

See proposal.md for motivation; see the delta specs in `specs/` for requirements.

## Goals / Non-Goals

**Goals:**
- End-to-end MVP flow: register project → upload PDF contract → AI-extract SLA clauses → human confirmation → import hours/tickets → deterministic financial calculations → executive dashboard.
- Demo-ready out of the box via seeded synthetic data.
- Free-tier-only AI with automatic provider fallback and graceful degradation when all providers are exhausted.

**Non-Goals:**
- Multi-tenancy / org-level access control beyond Supabase Auth basics.
- Billing, invoicing, or payment integrations.
- Real-time streaming of ticket/hours data (batch imports only).
- ML-based prediction in the financial engine; derived metrics only.
- Mobile-first UX; desktop-first responsive layout only.

## Decisions

### D1: Single AI gateway module with free-tier-only fallback chain
All LLM calls go through one `ai-gateway` service that wraps `@ai-sdk/openai` pointed at the OmniRoute endpoint, configured with an ordered list of free-tier providers/models. On 429/503/quota errors it automatically falls back to the next provider in the chain. Structured outputs are validated with Zod before being persisted.

*Alternatives considered:* (a) direct per-provider SDK calls — rejected: no single fallback path and duplicated retry logic; (b) local model fallback on exhaustion — prohibited by project policy; (c) paid provider as last resort — strictly prohibited.

### D2: Deterministic financial engine as pure TypeScript functions + SQL aggregation
Financial calculations (burn rate, gross margin, SLA exposure) are implemented as pure, side-effect-free TypeScript functions over canonical data, with SQL views for row-level aggregation. Money is handled in integer cents to avoid floating-point drift; rounding happens only at display time. Every function has unit tests against fixed fixtures.

*Alternatives considered:* (a) compute everything in SQL — rejected: harder to unit test and evolve; (b) LLM-assisted estimates for missing data — prohibited by policy (financial math must be deterministic).

### D3: Data model
Supabase Postgres tables: `projects` (commercial baseline), `contracts` (PDF storage reference, project link), `sla_clauses` (project, clause text, structured fields, status: `extracted | confirmed | rejected`), `engineering_hours`, `tickets`, `imports` (file name, timestamp, per-row error report). The financial engine reads only `sla_clauses` with `status = 'confirmed'`.

*Alternatives considered:* (a) store clauses as free text only — rejected: exposure calculation needs structured fields; (b) separate "risk rules" table — over-engineered for MVP.

### D4: Human confirmation gate
`sla_clauses.status` is the single source of truth for whether a clause affects calculations. The UI shows extracted clauses in a review queue with confirm/reject actions; the financial engine never reads unconfirmed rows (enforced by query filter, not just UI).

*Alternatives considered:* (a) auto-confirm extraction — rejected: violates the human-confirmation rule; (b) multi-role approval workflow — over-engineered for MVP.

### D5: Import pipeline
Server-side parsing (CSV via `papaparse`, JSON via Zod schemas), row-level validation, transactional upsert keyed on natural keys (`project_id + date + engineer` for hours; `ticket_id` for tickets), and a per-row error report returned to the UI. Imports are idempotent so re-uploading the same export does not duplicate data.

*Alternatives considered:* (a) client-side parsing only — rejected: validation must be authoritative server-side; (b) hard-fail on first invalid row — rejected: partial imports with an error report are more usable for messy real-world exports.

### D6: Dashboard as a single aggregation endpoint
One API route (`/api/dashboard`) aggregates KPIs per project via SQL views + the financial engine, returning a JSON payload consumed by Recharts and shadcn/ui cards. Keeps client complexity low and keeps calculations in one place.

*Alternatives considered:* (a) multiple endpoints per widget — rejected: N+1 queries and duplicated logic; (b) server components only with no API route — possible, but an API route makes the engine testable and reusable for future exports.

### D7: Seed data
An idempotent SQL seed script creates synthetic projects, contracts, confirmed clauses, hours, and tickets. Runs on first deploy (guarded by a marker table) so public demos work without private uploads.

## Risks / Trade-offs

- **Free-tier quota exhaustion** → Mitigation: fallback chain across multiple free-tier providers; when all are exhausted, extraction fails gracefully with a clear error, confirmed clauses remain usable, and the dashboard continues to render (no hard dependency on AI for core numbers).
- **PDF parsing quality varies by document** → Mitigation: extraction is assistive only; the human confirmation gate means bad extractions never silently corrupt risk scores. Users can edit structured fields before confirming.
- **Business thresholds need sign-off** → Mitigation: all thresholds (risk levels, breach probability rules) live in one constants module so they are easy to adjust and document.
- **Deterministic formulas may not match finance team's exact definitions** → Mitigation: audit view exposes inputs/intermediates; formulas are pure functions that can be adjusted without touching data.

## Migration Plan

Greenfield deployment — no migration of existing data:
1. Create Supabase project; run schema migrations (`projects`, `contracts`, `sla_clauses`, `engineering_hours`, `tickets`, `imports`).
2. Run seed script to populate synthetic demo data.
3. Deploy Next.js app with environment variables (Supabase keys, OmniRoute endpoint + API key).
4. Verify: dashboard renders seeded projects; upload → extract → confirm flow works end-to-end.

**Rollback:** drop the Supabase schema and redeploy the previous version of the app; no user data is at risk since this is a new MVP.

## Open Questions

- Which specific free-tier models/providers to configure in the OmniRoute fallback chain (deferrable: the gateway abstracts provider selection, so it can be tuned after first deploy).
- Whether ticket SLA breach probability should use a rolling window (e.g., last 30 days) or all-time history (deferrable: configurable constant; does not change specs or approach).
