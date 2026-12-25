# AI SLA & Margin Leakage Predictor — Claude Code Instructions

## Project Overview
Portfolio app for CX systems integrators. Combines deterministic financial modeling with free-tier LLM document analysis.

## Stack
- **Frontend:** Next.js 16 (App Router, Turbopack), TypeScript strict, Tailwind CSS v4, @base-ui/react (shadcn/ui)
- **Backend:** Supabase (Postgres + RLS)
- **AI:** OmniRoute gateway — free-tier only (Gemini → Groq → OpenRouter fallback chain)
- **Testing:** Vitest (unit), Playwright (E2E)
- **Node:** 24

## Directory Layout (root-level — NOT `src/`)
```
app/              # Next.js pages, API routes, layouts
components/ui/    # UI components (@base-ui/react, base-nova style)
lib/              # ai-gateway.ts, financial-engine.ts, sla-extraction.ts, supabase/, utils.ts
openspec/         # Living specs + OpenSpec change proposals
supabase/migrations/  # SQL migrations
tests/unit/       # Vitest unit tests (.test.ts)
tests/e2e/        # Playwright E2E tests (.e2e.ts)
```

**Path alias:** `@/*` → `./*`. Do not import from `src/`.

## Key Commands
```bash
npm run dev              # Dev server (Turbopack, port 3000)
npm run build            # Production build
npm test                 # Vitest unit tests
npm run test:e2e         # Playwright E2E (auto-starts dev server)
npm run lint             # ESLint flat config (`eslint.config.mjs`)
npm run omniroute:start  # OmniRoute gateway (port 20128, separate terminal)
```

## Architecture Guardrails (non-negotiable)
1. **Runtime AI only:** The app connects exclusively to cloud-hosted free-tier models through OmniRoute. Never reference `localhost`, Ollama, LM Studio, or Cloudflare Tunnel in application code.
2. **Free-tier only:** No paid models anywhere. If all free providers exhaust simultaneously, degrade gracefully — never crash.
3. **Deterministic finance:** All financial calculations (burn rate, EAC, gross margin, SLA exposure) are pure TypeScript/SQL functions. Never compute money with an LLM.
4. **LLM scope:** Use LLMs strictly for semantic extraction (PDF clause extraction, ticket classification). All AI-extracted clauses start as `pending_review` and require human approval before affecting risk scores.
5. **Hand-rolled gateway:** The app uses `lib/ai-gateway.ts` with Zod validation and provider fallback. Do NOT introduce `@ai-sdk/*` packages.

## OpenSpec Workflow
- Read `openspec/config.yaml` first — it contains stack constraints and architectural rules.
- Never write code in `app/` or `lib/` until an OpenSpec proposal and `tasks.md` exist.
- After implementation, archive the change to `openspec/changes/archive/`.

## Gotchas
- **No `src/` directory:** All source lives at root level (`app/`, `lib/`, `components/ui/`). Trust the filesystem over docs.
- **OpenSpec config.yaml line 44** mentions Vercel AI SDK but it's not installed — hand-rolled gateway only. Trust code over this stale line.
- **ESLint flat config:** Uses `eslint.config.mjs` (not `.eslintrc.*`). Base config is `eslint-config-next`.
- **Vitest globals enabled:** No need to import `describe`, `it`, `expect` in test files.
- **Playwright E2E credentials:** Hardcoded Supabase credentials in `playwright.config.ts` — no `.env` needed for E2E tests.

## Environment
Copy `.env.example` → `.env.local`. Required keys:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials.
- `SUPABASE_SERVICE_ROLE_KEY` — optional, for server-side API routes that bypass RLS.
- `OMNIROUTE_API_BASE_URL` (default `http://localhost:20128/v1`) + `OMNIROUTE_API_KEY` — runtime AI gateway.

## Testing Standards
- **Vitest:** Node environment, globals enabled. Mock `global.fetch` — never make live network calls during tests.
- **Playwright E2E:** Auto-starts dev server via webServer config in `playwright.config.ts`. CI: 2 retries; local: 0 retries, parallel workers.
