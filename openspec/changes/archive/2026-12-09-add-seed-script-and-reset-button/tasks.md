# Tasks — Seed Script and Reset Demo Data Button

## 1. Create seed SQL script

- [x] 1.1 Create `supabase/seed.sql` with 4 projects using fixed UUIDs (prefix `b000...`) and verify the file contains INSERT statements for all tables: projects, contracts, sla_clauses, engineering_hours, tickets, imports
- [x] 1.2 Verify Project 1 (Healthy) — "Meridian Communications" — budget $8M, 400 committed hours, $75/hr rate; ~30 actual hours logged over 6 months → burn rate ~7.5%, margin ~35%, SLA exposure < 1% → green risk
- [x] 1.3 Verify Project 2 (Hidden Scope Creep) — "NexusTel Solutions" — budget $12M, 800 committed hours, $95/hr rate; ~220 actual hours with 6+ feature-request tickets disguised among incidents → burn rate > 27%, margin drops below target → red risk
- [x] 1.4 Verify Project 3 (Margin Erosion) — "ApexConnect Systems" — budget $5M, 300 committed hours, $85/hr rate; ~180 actual hours with senior engineers (rates reflected in higher hourly_cost) → EAC exceeds budget, margin negative or near-zero → red risk
- [x] 1.5 Verify Project 4 (Critical SLA Exposure) — "VeloCloud Partners" — budget $15M, 600 committed hours, $90/hr rate; 8+ P1/P2 tickets with confirmed clauses at 8–12% penalty rates → SLA exposure ratio > 5% of contract value → red risk
- [x] 1.6 Verify each project has associated contracts, sla_clauses (mix of confirmed and extracted), engineering_hours entries across multiple months, and tickets with realistic dates/timestamps

## 2. Create reset demo data API endpoint

- [x] 2.1 Create `app/api/reset-demo/route.ts` with POST handler that truncates all seedable tables (projects, contracts, sla_clauses, engineering_hours, tickets, imports) using CASCADE and re-inserts seed data via fixed UUIDs
- [x] 2.2 Verify the endpoint returns `{ success: true }` on successful reset and `{ error: string }` with status 500 on failure
- [x] 2.3 Verify idempotency by calling the endpoint twice in succession and confirming identical database state (no duplicate records)

## 3. Add Reset Demo Data button to UI

- [x] 3.1 Create `components/reset-demo-button.tsx` client component with loading/success/error states
- [x] 3.2 Implement client-side fetch call to `POST /api/reset-demo` with loading state (disabled button + spinner) and success/error feedback
- [x] 3.3 Update `app/page.tsx` header to include the reset button next to "New Project"

## 4. Integration verification

- [x] 4.1 TypeScript compiles cleanly (`npx tsc --noEmit`) — no errors
- [x] 4.2 All existing unit tests pass (`npm test` — 40/40 passed)
- [x] 4.3 OpenSpec change validates successfully (`openspec validate --changes`)
