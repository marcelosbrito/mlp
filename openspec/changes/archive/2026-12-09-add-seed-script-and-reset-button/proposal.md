# Proposal — Add Seed Script and Reset Demo Data Button

## Why

The current seed data (3 projects in `20261203_000000_seed_demo_data.sql`) is incomplete for demonstrating all four risk scenarios the financial engine can produce. Recruiters and evaluators need a richer synthetic dataset that showcases healthy, scope-creep, margin-erosion, and critical-SLA projects — plus an easy way to reset everything without touching the database manually.

## What Changes

- Create `supabase/seed.sql` with 4 realistic fictional CX integrator projects:
  1. **Healthy Project** — low burn rate (~5%), healthy margin (~35%), minimal SLA exposure → green risk
  2. **Hidden Scope Creep** — tickets disguised as feature requests inflowing hours beyond committed budget, pushing burn rate above 20% → red risk
  3. **Margin Erosion via Senior Hour Overruns** — senior engineers logging excessive hours causing EAC to exceed budget, margin drops below target → amber/red risk
  4. **Critical SLA Penalty Exposure** — numerous P1/P2 breaches with high penalty rates driving SLA exposure above 5% of contract value → red risk
- Add a "Reset Demo Data" button in the app header that calls a new `POST /api/reset-demo` endpoint, which truncates all seedable tables and re-inserts the seed data using fixed UUIDs (idempotent-safe).
- Update `app/layout.tsx` to include the reset button.

## Capabilities

### New Capabilities
- **demo-seed**: Manages synthetic demo dataset — SQL seed script with 4 CX integrator scenarios, idempotent re-insertion via API endpoint, and UI reset control. Covers projects, contracts, SLA clauses, engineering hours, tickets, and imports records for each scenario.

### Modified Capabilities
- **executive-dashboard**: Adds a "Reset Demo Data" action to the dashboard header (new requirement for demo workflow).

## Impact

- New file: `supabase/seed.sql`
- New API route: `app/api/reset-demo/route.ts` (POST)
- Modified file: `app/layout.tsx` (reset button in header)
- Existing seed migration (`20261203_000000_seed_demo_data.sql`) remains unchanged; the new seed script is a standalone replacement for manual demo resets.
