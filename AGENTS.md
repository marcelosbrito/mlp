# AGENTS.md — AI SLA & Margin Leakage Predictor

## Project identity
- **What:** Portfolio app for CX systems integrators combining deterministic financial modeling with resilient free-tier LLM document analysis.
- **Stack:** Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · @base-ui/react (shadcn/ui) · Supabase · Vitest · Playwright · OmniRoute gateway.
- **Node:** 24 (`.nvmrc`). Use `nvm install && nvm use`.

## Directory layout (root-level — NOT `src/`)
```
app/              # Next.js pages, layouts, API routes
components/ui/    # shadcn/ui primitives (@base-ui/react)
lib/              # Supabase client, AI gateway, SLA extraction helpers
openspec/         # Living specs + OpenSpec change proposals
supabase/migrations/  # SQL migrations (schema + seed data)
tests/unit/       # Vitest unit tests (.test.ts)
tests/e2e/        # Playwright E2E tests (.e2e.ts)
```

## Commands
```bash
npm run dev              # Next.js dev server (Turbopack, port 3000)
npm run build            # Production build
npm start                # Production server
npm test                 # Vitest unit suite
npm run test:watch       # Vitest watch mode
npm run test:e2e         # Playwright E2E (auto-starts dev server on :3000)
npm run lint             # ESLint
npm run omniroute:start  # Start OmniRoute gateway (port 20128, separate terminal)
```

## Environment
Copy `.env.example` → `.env.local`. Required keys:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials.
- `SUPABASE_SERVICE_ROLE_KEY` — referenced in `.env.example`; not used by current server client (uses anon key only).
- `OMNIROUTE_API_BASE_URL` (default `http://localhost:20128/v1`) + `OMNIROUTE_API_KEY` — runtime AI gateway.

**Dev workflow:** OmniRoute runs as a standalone service on port **20128**. Start it in one terminal (`npm run omniroute:start`) before running the Next.js app. On first run, OmniRoute auto-generates secrets; create your API key at `http://localhost:20128` → Settings → API Keys.

## Architectural guardrails (non-negotiable)
1. **Dev AI vs Runtime AI:** Development agents use local models via OpenCode. The application runtime connects exclusively to cloud-hosted free-tier models through OmniRoute (`OMNIROUTE_API_BASE_URL`). Never reference `localhost`, Ollama, LM Studio, or Cloudflare Tunnel in application code.
2. **Free-tier only:** No paid models or paid fallbacks anywhere in the app. If all free providers exhaust simultaneously, degrade gracefully — never crash.
3. **Deterministic finance:** All financial calculations (burn rate, EAC, gross margin, SLA exposure) must be pure TypeScript functions or SQL queries. Never compute money with an LLM.
4. **LLM scope:** Use LLMs strictly for semantic extraction (PDF clause extraction via `unpdf`, ticket scope-creep classification). All AI-extracted clauses start as `pending_review` and require explicit human approval before affecting risk scores.
5. **AI gateway implementation:** The app uses a hand-rolled `lib/ai-gateway.ts` with Zod schema validation and automatic provider fallback (429/503). It does NOT use the Vercel AI SDK (`generateObject`). Do not introduce `@ai-sdk/*` packages unless explicitly scoped.

## OpenSpec workflow
- `openspec/config.yaml` — global project config, stack constraints, architectural rules.
- `openspec/specs/` — consolidated living specifications (source of truth).
- `openspec/changes/<id>/` — active proposals with `proposal.md`, `design.md`, `specs/`, `tasks.md`.

**Rule:** Never write application code in `app/` or `lib/` until an OpenSpec proposal and `tasks.md` exist. Implement tasks sequentially from Foundation → Ingestion & AI → Financial Engine → Executive Dashboard.

## Testing
- **Vitest:** Node environment (`tests/unit/**/*.{test,spec}.ts`). Mock `global.fetch` — never make live network calls during tests.
  - Current test files: `data-import.test.ts`, `ai-gateway.test.ts`, `financial-engine.test.ts`, `placeholder.test.ts`.
- **Playwright E2E:** Matches `tests/e2e/**/*.e2e.ts`. Auto-starts dev server on :3000 (configured in `playwright.config.ts`). Requires `NEXT_PUBLIC_SUPABASE_URL` set.

## OpenCode agents & skills
- `.opencode/agents/*.md` — architect, backend-ai, frontend-ui, reviewer.
- `.opencode/skills/*/` — llm-resilience, testing, ui-exec-dashboard + all OpenSpec lifecycle skills (subdirectories).
- Domain skills (cx-domain-finance, data-ingestion) are loaded from the global skill registry, not a local directory.

## OpenSpec changes
- `openspec/changes/archive/<date>-<slug>/` — completed/archived changes with full proposal/design/specs/tasks.
  - Current: `2026-12-07-mvp-core-predictor` (MVP core predictor implementation).

## Architecture Decision Record
See `ADR.md` for full architecture decisions covering AI separation policy, OmniRoute free-tier routing, hybrid processing engine design, and demo data strategy.
