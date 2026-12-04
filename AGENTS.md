# AGENTS.md — AI SLA & Margin Leakage Predictor

## Project identity
- **What:** Technical portfolio app demonstrating hybrid deterministic finance + resilient free-tier LLM analysis for CX systems integrators.
- **Stack:** Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · @base-ui/react (shadcn/ui components) · Supabase client · Vitest · Playwright.
- **Current state:** Scaffold / pre-implementation. `app/page.tsx` is the Next.js template placeholder; `tests/unit/placeholder.test.ts` passes trivially. Financial engine, AI integration, PDF parsing, and dashboard UI are planned but not yet coded.

## Directory layout (root-level — NOT `src/`)
```
app/          # Next.js App Router pages & layouts
components/ui/# shadcn/ui components (@base-ui/react)
lib/          # Supabase client, utility helpers
openspec/     # Living specs + OpenSpec change proposals
supabase/migrations/  # SQL migrations (seed + schema)
tests/unit/   # Vitest unit tests
tests/e2e/    # Playwright E2E tests (.e2e.ts)
```

## Commands
```bash
npm run dev          # Start Next.js dev server (Turbopack)
npm run build        # Production build
npm test             # Run Vitest unit suite
npm run test:watch   # Vitest watch mode
npm run test:e2e     # Playwright E2E (auto-starts dev server on :3000)
npm run lint         # ESLint
```

## Environment
Copy `.env.example` → `.env.local`. Required keys at runtime:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials.
- `OMNIROUTE_API_BASE_URL`, `OMNIROUTE_API_KEY` — OmniRoute gateway endpoint (cloud free-tier only).

## Architectural guardrails (non-negotiable)
1. **Dev AI vs Runtime AI:** Development agents use local models (Ollama / LM Studio via OpenCode). The application runtime connects exclusively to cloud-hosted free-tier models through OmniRoute (`OMNIROUTE_API_BASE_URL`). Never reference `localhost`, Ollama, LM Studio, or Cloudflare Tunnel in application code.
2. **Free-tier only:** No paid models or paid fallbacks anywhere in the app. If all free providers exhaust simultaneously, degrade gracefully — never crash.
3. **Deterministic finance:** All financial calculations (burn rate, EAC, gross margin, SLA exposure) must be pure TypeScript functions or SQL queries. Never compute money with an LLM.
4. **LLM scope:** Use LLMs strictly for semantic extraction (PDF clause extraction via `unpdf`, ticket scope-creep classification, executive mitigation drafts). All AI-extracted clauses start as `pending_review` and require explicit human approval before affecting risk scores.
5. **OmniRoute resilience:** Wrap all calls in Vercel AI SDK (`generateObject`) with strict Zod validation. Handle 429/503/quota exhaustion without crashing the UI.

## OpenSpec workflow
- `openspec/config.yaml` — global project config, stack constraints, and architectural rules (source of truth for toolchain).
- `openspec/specs/` — consolidated living specifications.
- `openspec/changes/<id>/` — active proposals with `proposal.md`, `design.md`, `specs/`, `tasks.md`.

**Rule:** Never write application code in `app/` or `lib/` until an OpenSpec proposal and `tasks.md` exist. Implement tasks sequentially from Foundation → Ingestion & AI → Financial Engine → Executive Dashboard.

## Domain skills (loaded before relevant work)
- `.agents/skills/cx-domain-finance/` — deterministic formulas for margin, burn rate, SLA exposure.
- `.agents/skills/data-ingestion/` — CSV/JSON normalization and PDF text extraction standards.
- `.agents/skills/supabase-postgres-best-practices/` — Postgres schema design, migrations, RLS, performance.
- `.agents/skills/supabase/` — Supabase MCP server usage guidance.

## Architecture Decision Record
See `ADR.md` for the full architecture decision record covering AI separation policy, OmniRoute free-tier routing, hybrid processing engine design, and demo data strategy.

## Testing notes
- Vitest runs in Node environment (`tests/unit/**/*.{test,spec}.ts`). Mock the OmniRoute layer — never make live network calls during tests.
- Playwright E2E starts its own dev server on port 3000 (configured in `playwright.config.ts`). Set `NEXT_PUBLIC_SUPABASE_URL` before running E2E tests.
