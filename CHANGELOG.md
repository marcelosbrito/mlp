# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.1] — 2026-12-15

### Fixed

- **Database access for all public-schema tables** — Added explicit `GRANT SELECT, INSERT, UPDATE, DELETE` to `anon` and `authenticated` roles on every table (`projects`, `contracts`, `sla_clauses`, `engineering_hours`, `tickets`, `imports`). Also ensured Row Level Security is enabled on any table that didn't already have it. Fixes "permission denied for table projects" (PostgreSQL error 42501) and identical errors on all other tables when accessing the Supabase REST API. ([#fix-projects-rls-permission-denied](openspec/changes/archive/2026-12-13-fix-projects-rls-permission-denied/))

### Dependencies Updated

- `@supabase/supabase-js` 2.109.0 → 2.120.1
- `next` 16.5.0 → 16.5.2
- `eslint-config-next` 16.5.0 → 16.5.2
- `@playwright/test` 1.65.2 → 1.66.0
- `tailwindcss` + `@tailwindcss/turbopack` 4.3.3 → 4.3.5
- `lucide-react` 1.86.0 → 1.92.0
- `@types/react` 19.3.3 → 19.3.4
- `@types/papaparse` 5.5.2 → 5.5.3
- `papaparse` 5.7.1 → 5.7.2
- `tw-animate-css` 1.4.0 → 1.5.0
- `eslint` 10.16.0 → 10.17.0
- `cn` 0.4.0 → 0.5.2
- `shadcn` 4.23.1 → 4.24.1
- `omniroute` 3.7.9 → 3.8.55 (major)
- `unpdf` 2.2.3 → 3.1.0 (major)
- `typescript` 5.9.3 → 7.0.2 (major)
- `vitest` 4.1.12 → 5.1.2 (major)

## [0.2.0] — 2026-12-12

### Added

- Executive dashboard with KPI cards, risk indicators, and Recharts visualizations
- Seed script and reset demo data button for realistic CX integrator scenarios
- Sticky header, night mode toggle, global footer, and supporting pages (FAQ, About)
- MLP branding with Orbiter font, sun/moon icons

### Fixed

- Hydration mismatch in dashboard components
- Footer centering across page widths
- Header overlap on narrow viewports

## [0.1.0] — 2026-12-07

### Added

- Core database schema (projects, contracts, sla_clauses, engineering_hours, tickets, imports)
- Project registration and editing forms
- Financial engine: burn rate, EAC, gross margin projections, SLA penalty exposure
- AI document analysis pipeline via OmniRoute gateway with free-tier provider fallback
- Contract PDF upload to Supabase Storage
- Human-in-the-loop review workflow for AI-extracted SLA clauses
