# AGENTS.md — AI SLA & Margin Leakage Predictor

## Project identity
- **What:** Portfolio app for CX systems integrators combining deterministic financial modeling with resilient free-tier LLM document analysis.
- **Stack:** Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · @base-ui/react (shadcn/ui, base-nova style) · Supabase · Vitest · Playwright · OmniRoute gateway.
- **Node:** 24 (`.nvmrc`). Use `nvm install && nvm use`.

## Directory layout (root-level — NOT `src/`)
```
app/              # Next.js pages, layouts, API routes
components/ui/    # shadcn/ui primitives (@base-ui/react)
lib/              # ai-gateway.ts, financial-engine.ts, sla-extraction.ts, supabase/, utils.ts
openspec/         # Living specs + OpenSpec change proposals
supabase/migrations/  # SQL migrations (5 files)
tests/unit/       # Vitest unit tests (.test.ts)
tests/e2e/        # Playwright E2E tests (.e2e.ts)
```

## Commands
```bash
npm run dev              # Next.js dev server (Turbopack, port 3000)
npm run build            # Production build
npm start                # Production server
npm test                 # Vitest unit suite (`vitest run`)
npm run test:watch       # Vitest watch mode (`vitest`)
npm run test:e2e         # Playwright E2E (auto-starts dev server on :3000 via playwright.config.ts)
npm run lint             # ESLint (uses eslint-config-next + TypeScript rules)
npm run omniroute:start  # Start OmniRoute gateway (port 20128, separate terminal)
npm run omniroute:stop   # Kill OmniRoute (`taskkill /F /IM node.exe`)
```

**Database setup:** `db:migrate` and `db:seed` are referenced in README but **not defined in package.json**. Use Supabase CLI directly:
```bash
npx supabase db migrate    # runs migrations from supabase/migrations/
# Seed is applied via the app's "Reset Demo Data" button or manually run supabase/seed.sql.
```

## Environment
Copy `.env.example` → `.env.local`. Required keys:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials.
- `SUPABASE_SERVICE_ROLE_KEY` — referenced in `.env.example`; not used by current server client (uses anon key only).
- `OMNIROUTE_API_BASE_URL` (default `http://localhost:20128/v1`) + `OMNIROUTE_API_KEY` — runtime AI gateway.
- `AI_GATEWAY_PROVIDER_1`, `AI_GATEWAY_PROVIDER_2`, `AI_GATEWAY_PROVIDER_3` — free-tier model names consumed by `lib/ai-gateway.ts`.

**Dev workflow:** OmniRoute runs as a standalone service on port **20128**. Start it in one terminal (`npm run omniroute:start`) before running the Next.js app. On first run, OmniRoute auto-generates secrets; create your API key at `http://localhost:20128` → Settings → API Keys.

**Windows prerequisite:** Visual Studio Build Tools ("Desktop development with C++" workload) required for native dependency compilation (e.g., `better-sqlite3`).

## Architectural guardrails (non-negotiable)
1. **Dev AI vs Runtime AI:** Development agents use local models via OpenCode. The application runtime connects exclusively to cloud-hosted free-tier models through OmniRoute (`OMNIROUTE_API_BASE_URL`). Never reference `localhost`, Ollama, LM Studio, or Cloudflare Tunnel in application code.
2. **Free-tier only:** No paid models or paid fallbacks anywhere in the app. If all free providers exhaust simultaneously, degrade gracefully — never crash.
3. **Deterministic finance:** All financial calculations (burn rate, EAC, gross margin, SLA exposure) must be pure TypeScript functions or SQL queries. Never compute money with an LLM.
4. **LLM scope:** Use LLMs strictly for semantic extraction (PDF clause extraction via `unpdf`, ticket scope-creep classification). All AI-extracted clauses start as `pending_review` and require explicit human approval before affecting risk scores.
5. **AI gateway implementation:** The app uses a hand-rolled `lib/ai-gateway.ts` with Zod schema validation and automatic provider fallback (429/503). It does NOT use the Vercel AI SDK (`generateObject`). Do not introduce `@ai-sdk/*` packages unless explicitly scoped.

## OpenSpec workflow
- `openspec/config.yaml` — global project config, stack constraints, architectural rules. **Read this first** when creating or modifying anything.
- `openspec/specs/` — consolidated living specifications (source of truth). 6 spec domains: contract-upload, data-import, demo-seed, executive-dashboard, financial-engine, project-registration.
- `openspec/changes/<id>/` — active proposals with `proposal.md`, `design.md`, `specs/`, `tasks.md`.
- `.opencode/commands/opsx-*` — OpenCode commands for the full OpenSpec lifecycle (new, propose, apply, archive, verify, sync, update, explore).

**Rule:** Never write application code in `app/` or `lib/` until an OpenSpec proposal and `tasks.md` exist. Implement tasks sequentially from Foundation → Ingestion & AI → Financial Engine → Executive Dashboard.

## Testing
- **Vitest:** Node environment (`tests/unit/**/*.{test,spec}.ts`). Mock `global.fetch` — never make live network calls during tests.
  - Current test files: `data-import.test.ts`, `ai-gateway.test.ts`, `financial-engine.test.ts`, `placeholder.test.ts`.
- **Playwright E2E:** Matches `tests/e2e/**/*.e2e.ts` (currently `dashboard.e2e.ts`, `project-flow.e2e.ts`). Auto-starts dev server on :3000. Requires `NEXT_PUBLIC_SUPABASE_URL` set. CI mode: 2 retries, single worker.

## OpenCode agents & skills
- `.opencode/agents/*.md` — architect (OpenSpec proposals only), backend-ai (DB, finance engine, parsers, OmniRoute), frontend-ui (dashboard, upload workflows), reviewer (read-only audit).
- `.opencode/skills/*/` — llm-resilience, testing, ui-exec-dashboard + all OpenSpec lifecycle skills.
- Domain skills (cx-domain-finance, data-ingestion) are loaded from the global skill registry (`skills-lock.yaml`).

## OpenSpec changes
- `openspec/changes/archive/<date>-<slug>/` — completed/archived changes with full proposal/design/specs/tasks.
  - Current: `2026-12-07-mvp-core-predictor`, `2026-12-09-add-seed-script-and-reset-button`, `2026-12-11-ui-polish-fixes`, `2026-12-12-ui-polish-fixes`, `2026-12-13-fix-projects-rls-permission-denied`.
- Active (unarchived): `left-sidebar-navigation-pages`, `ui-polish-sticky-header-footer-pages`.

## Architecture Decision Record
See `ADR.md` for full architecture decisions covering AI separation policy, OmniRoute free-tier routing, hybrid processing engine design, and demo data strategy.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
