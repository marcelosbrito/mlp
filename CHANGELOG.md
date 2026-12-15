# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.1] — 2026-12-15

### Fixed

- **Database access for all public-schema tables** — Added explicit `GRANT SELECT, INSERT, UPDATE, DELETE` to `anon` and `authenticated` roles on every table (`projects`, `contracts`, `sla_clauses`, `engineering_hours`, `tickets`, `imports`). Also ensured Row Level Security is enabled on any table that didn't already have it. Fixes "permission denied for table projects" (PostgreSQL error 42501) and identical errors on all other tables when accessing the Supabase REST API. ([#fix-projects-rls-permission-denied](openspec/changes/archive/2026-12-13-fix-projects-rls-permission-denied/))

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
