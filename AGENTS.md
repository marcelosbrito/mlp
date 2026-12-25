# AGENTS.md — AI SLA & Margin Leakage Predictor

## Project identity
- **What:** Portfolio app for CX systems integrators combining deterministic financial modeling with resilient free-tier LLM document analysis.
- **Stack:** Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · @base-ui/react (shadcn/ui, base-nova style via `components.json`) · Supabase · Vitest · Playwright · OmniRoute gateway.
- **Node:** 24 (`.nvmrc`). Use `nvm install && nvm use`.

## Directory layout (root-level — NOT `src/`)
```
app/              # Next.js pages, layouts, API routes
components/ui/    # shadcn/ui primitives (@base-ui/react, base-nova style)
lib/              # ai-gateway.ts, financial-engine.ts, sla-extraction.ts, supabase/, utils.ts
openspec/         # Living specs + OpenSpec change proposals (config.yaml is the global config)
supabase/migrations/  # SQL migrations
tests/unit/       # Vitest unit tests (.test.ts)
tests/e2e/        # Playwright E2E tests (.e2e.ts)
```

**Path alias:** `@/*` → `./*`. Do not import from `src/`.

## Commands
```bash
npm run dev              # Next.js dev server (Turbopack, port 3000)
npm run build            # Production build
npm start                # Production server
npm test                 # Vitest unit suite (`vitest run`)
npm run test:watch       # Vitest watch mode (`vitest`)
npm run test:e2e         # Playwright E2E (auto-starts dev server via playwright.config.ts webServer)
npm run lint             # ESLint flat config (`eslint.config.mjs`, uses eslint-config-next)
npm run omniroute:start  # Start OmniRoute gateway (port 20128, separate terminal)
npm run omniroute:stop   # Kill OmniRoute (`taskkill /F /IM node.exe 2>nul || true`)
```

**Database setup:** `db:migrate` and `db:seed` are referenced in README but **not defined in package.json**. Use Supabase CLI directly:
```bash
npx supabase db migrate    # runs migrations from supabase/migrations/
# Seed is applied via the app's "Reset Demo Data" button or manually run supabase/reset-and-seed.sql.
```

## Environment
Copy `.env.example` → `.env.local`. Required keys (4 total):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials.
- `SUPABASE_SERVICE_ROLE_KEY` — optional, for server-side API routes that bypass RLS.
- `OMNIROUTE_API_BASE_URL` (default `http://localhost:20128/v1`) + `OMNIROUTE_API_KEY` — runtime AI gateway.

**Dev workflow:** OmniRoute runs as a standalone service on port **20128**. Start it in one terminal (`npm run omniroute:start`) before running the Next.js app. On first run, OmniRoute auto-generates secrets; create your API key at `http://localhost:20128` → Settings → API Keys.

**Windows prerequisite:** Visual Studio Build Tools ("Desktop development with C++" workload) required for native dependency compilation (e.g., `better-sqlite3`). Or: `winget install Microsoft.VisualStudioBuildTools`.

## Architectural guardrails (non-negotiable)
1. **Dev AI vs Runtime AI:** Development agents use local models via OpenCode. The application runtime connects exclusively to cloud-hosted free-tier models through OmniRoute (`OMNIROUTE_API_BASE_URL`). Never reference `localhost`, Ollama, LM Studio, or Cloudflare Tunnel in application code.
2. **Free-tier only:** No paid models or paid fallbacks anywhere in the app. If all free providers exhaust simultaneously, degrade gracefully — never crash.
3. **Deterministic finance:** All financial calculations (burn rate, EAC, gross margin, SLA exposure) must be pure TypeScript functions or SQL queries. Never compute money with an LLM.
4. **LLM scope:** Use LLMs strictly for semantic extraction (PDF clause extraction via `unpdf`, ticket scope-creep classification). All AI-extracted clauses start as `pending_review` and require explicit human approval before affecting risk scores.
5. **AI gateway implementation:** The app uses a hand-rolled `lib/ai-gateway.ts` with Zod schema validation and automatic provider fallback (429/503). It does NOT use the Vercel AI SDK (`generateObject`). Do not introduce `@ai-sdk/*` packages unless explicitly scoped.

## OpenSpec workflow
- `openspec/config.yaml` — global project config, stack constraints, architectural rules. **Read this first** when creating or modifying anything.
- `openspec/specs/` and `openspec/changes/<id>/` — directories exist but are currently empty (no active changes).

**Rule:** Never write application code in `app/` or `lib/` until an OpenSpec proposal and `tasks.md` exist. Implement tasks sequentially from Foundation → Ingestion & AI → Financial Engine → Executive Dashboard.

## Testing
- **Vitest:** Node environment, globals enabled (`tests/unit/**/*.{test,spec}.ts`). Mock `global.fetch` — never make live network calls during tests.
  - Test files: `ai-gateway.test.ts`, `data-import.test.ts`, `financial-engine.test.ts`, `placeholder.test.ts`.
- **Playwright E2E:** Matches `tests/e2e/**/*.e2e.ts` (`dashboard.e2e.ts`, `project-flow.e2e.ts`). Auto-starts dev server via webServer config in `playwright.config.ts` with hardcoded Supabase credentials — no `.env` needed for E2E. CI mode: 2 retries, single worker; local mode: 0 retries, parallel workers.

## OpenCode agents & skills
- **Agents:** `.opencode/agents/*.md` — architect (OpenSpec proposals only), backend-ai (DB, finance engine, parsers, OmniRoute), frontend-ui (dashboard, upload workflows), reviewer (read-only audit).
- **Lifecycle skills:** `.opencode/skills/*/SKILL.md` — all OpenSpec lifecycle operations (new, propose, apply, archive, continue, explore, sync, update, verify).
- **Domain skills:** `.agents/skills/` — `cx-domain-finance`, `data-ingestion`, plus Supabase and Postgres best-practices skills.
- Skill registry: `skills-lock.json`.

## Architecture Decision Record
See `ADR.md` for full architecture decisions covering AI separation policy, OmniRoute free-tier routing, hybrid processing engine design, and demo data strategy.

## Gotchas
- **README tree diagram is stale:** The README references a `src/features/` directory layout that does not exist. All source files live at root level (`app/`, `lib/`, `components/ui/`).
- **Turbopack** is enabled in `next.config.ts`. Use it for faster dev builds.
- **OpenSpec config.yaml line 44 mentions Vercel AI SDK**, but the package is not installed — the app uses a hand-rolled gateway only. Trust the code over this config line.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
