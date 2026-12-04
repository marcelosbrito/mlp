## 1. Foundation

- [x] 1.1 Scaffold Next.js (App Router) + TypeScript project with Tailwind CSS and shadcn/ui
- [x] 1.2 Configure Supabase connection (Auth, Storage) and environment variables (.env.example)
- [x] 1.3 Create DB schema migrations: `projects`, `contracts`, `sla_clauses` (status enum), `engineering_hours`, `tickets`, `imports`
- [x] 1.4 Implement idempotent seed script with synthetic demo dataset (projects, contracts, confirmed clauses, hours, tickets)
- [x] 1.5 Set up Vitest + Playwright test infrastructure
- [x] 1.6 Verify: app boots and seeded demo data exists in the database

## 2. Ingestion / AI

- [ ] 2.1 Implement project registration API endpoint (create/update with validation) — per `specs/project-registration/spec.md`
- [ ] 2.2 Build project registration UI form with inline validation
- [ ] 2.3 Implement PDF upload endpoint: validate type/size (≤10 MB), store in Supabase Storage, link to project — per `specs/contract-upload/spec.md`
- [ ] 2.4 Build AI gateway module: OmniRoute endpoint, free-tier-only provider list, automatic fallback on 429/503, Zod-validated structured output
- [ ] 2.5 Implement SLA clause extraction service: unpdf → text → LLM → structured clauses (text + response/resolution targets + penalty rate)
- [ ] 2.6 Build clause review UI: display extracted clauses with confirm/reject actions; status transitions to `confirmed`/`rejected`
- [ ] 2.7 Implement engineering hours import: CSV/JSON parsing, row-level validation, transactional upsert, per-row error report — per `specs/data-import/spec.md`
- [ ] 2.8 Implement operational tickets import: CSV/JSON parsing, normalization, idempotent upsert by ticket_id, per-row error report
- [ ] 2.9 Verify: full upload → extract → confirm flow works end-to-end with a sample PDF

## 3. Financial Engine

- [ ] 3.1 Implement deterministic burn rate calculation (pure TS function + unit tests against fixed fixtures) — per `specs/financial-engine/spec.md`
- [ ] 3.2 Implement gross margin calculation (integer cents, N/A on zero revenue) + unit tests
- [ ] 3.3 Implement SLA penalty exposure calculation from confirmed clauses + ticket breach history + unit tests
- [ ] 3.4 Add SQL views for aggregation (hours by month, tickets by status/SLA breach)
- [ ] 3.5 Build `/api/dashboard` endpoint aggregating KPIs via engine + views
- [ ] 3.6 Add auditability: expose inputs and intermediate values for margin/exposure figures

## 4. Dashboard

- [ ] 4.1 Build executive dashboard layout with KPI cards (margin, burn rate, SLA exposure) — per `specs/executive-dashboard/spec.md`
- [ ] 4.2 Implement risk indicators with deterministic thresholds and consistent color coding (low/medium/high)
- [ ] 4.3 Add contract review workflow UI on the dashboard (pending clauses list, confirm/reject, live exposure update)
- [ ] 4.4 Add charts via Recharts: margin trend, burn rate, ticket volume vs SLA breaches
- [ ] 4.5 Implement empty states for projects without data
- [ ] 4.6 Playwright smoke test: first load renders seeded demo projects with KPIs and risk indicators
