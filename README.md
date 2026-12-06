# AI SLA & Margin Leakage Predictor

> **Operational & Financial Risk Intelligence for Enterprise Contact Center (CX) Systems Integrators.**  
> Combining deterministic financial modeling with resilient, free-tier cloud AI document & ticket analysis.

![Next.js](https://img.shields.io/badge/Next.js-App_Router-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Storage-3ECF8E?logo=supabase)
![OmniRoute](https://img.shields.io/badge/AI_Gateway-OmniRoute_Free--Tier-purple)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest_%26_Playwright-6E9F18?logo=vitest)

---

## Overview

Operations and Delivery Directors at Contact Center / Customer Experience (CX) systems integrators manage dozens of concurrent enterprise deployments (e.g., Genesys Cloud migrations) across complex SLAs, third-party telecom dependencies, and tight engineering margins.

Operational signals are typically fragmented across project trackers (Jira/Monday), time-logging systems (Toggl/Clockify), support desks (Zendesk), and static PDF contracts—causing **scope creep**, **margin leakage**, and **SLA penalty exposure** to go unnoticed until monthly financial reviews.

**AI SLA & Margin Leakage Predictor** bridges this gap with a hybrid architecture:

1. **100% Deterministic Financial Engine:** Computes engineering burn rate, Estimate at Completion (EAC), gross margin projections, and SLA penalty exposure using pure TypeScript/SQL—eliminating LLM math hallucinations.
2. **Semantic AI Document & Ticket Analysis:** Uses LLMs via **OmniRoute** to extract SLA penalty clauses from PDF contracts and detect hidden scope creep in support tickets.
3. **Human-in-the-Loop Governance:** AI-extracted contractual rules remain in a `pending_review` state with source PDF page references until explicitly approved by a human operator.

---

## Architecture & Zero-Cost AI Design

This project enforces a strict separation between **Development AI** and **Runtime AI** to guarantee **\$0 operational cost** while remaining publicly deployable without depending on local hardware:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        DEVELOPMENT ENVIRONMENT                       │
│  OpenCode + OpenSpec ──▶ Local LLMs (Ollama / LM Studio)             │
│  (Spec-Driven Development, Code Generation, Architecture & Reviews)  │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                         RUNTIME APPLICATION                          │
│                                                                      │
│  Next.js (App Router) ──▶ Deterministic Finance Engine (TypeScript)  │
│         │                                                            │
│         ├──▶ Supabase (PostgreSQL + Auth + PDF Storage)              │
│         │                                                            │
│         └──▶ OmniRoute Gateway (Cloud Free-Tier Pool Only)           │
│                   ├──▶ Primary: Google Gemini API (Free Tier)        │
│                   ├──▶ Fallback 1: Groq API (Free Tier)              │
│                   └──▶ Fallback 2: OpenRouter (Free Models)          │
│                        (Strict block on paid models & localhost)     │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Key Engineering Decisions

* **Zero Runtime Local Dependency:** The application never connects to `localhost` inference servers or tunnels, allowing seamless cloud hosting on Vercel.
* **Automatic Free-Tier Failover:** If a provider hits rate limits (`429`), service outages (`503`), or daily free quota exhaustion during a live demo, OmniRoute automatically rotates to the next eligible free-tier provider.
* **Graceful Degradation:** If all free providers are exhausted simultaneously, the UI catches `AI_QUOTA_EXHAUSTED` cleanly while preserving full access to deterministic financial analytics and synthetic demo scenarios.

---

## Tech Stack

* **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
* **UI & Data Visualization:** shadcn/ui, Recharts
* **Database, Auth & Storage:** Supabase (PostgreSQL, Auth, Storage)
* **AI Orchestration:** OmniRoute + Vercel AI SDK (`@ai-sdk/openai`) + Zod (Structured Outputs)
* **Document Parsing:** `unpdf` (page-aware PDF text extraction)
* **Testing:** Vitest (unit & mocked resilience tests) + Playwright (E2E)

---

## Getting Started

### Prerequisites

* **Node.js 24** (see `.nvmrc` — use `nvm install && nvm use`)
* A Supabase project (free tier)
* Visual Studio Build Tools (Windows only — required for `better-sqlite3` native compilation)
  * Workload: "Desktop development with C++"
  * Or run: `winget install Microsoft.VisualStudioBuildTools`

### 1. Clone & Install

```bash
git clone https://github.com/marcelosbrito/mlp.git
cd mlp
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env.local` and configure your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OmniRoute (Runtime Cloud Free-Tier Gateway)
OMNIROUTE_API_BASE_URL=http://localhost:20128/v1
OMNIROUTE_API_KEY=your_omniroute_api_key
```

### 3. Start OmniRoute Gateway

OmniRoute runs as a standalone service on port **20128** (separate from the Next.js app):

```bash
# In one terminal — start OmniRoute
npm run omniroute:start

# Then in another terminal — start the Next.js app
npm run dev
```

> **Note:** On first run, OmniRoute auto-generates `JWT_SECRET` and `API_KEY_SECRET`. Create your API key from the [OmniRoute Dashboard](http://localhost:20128) → Settings → API Keys. The dashboard is also accessible at `http://localhost:20128`.

### 3. Database Setup & Demo Seed

Run migrations and populate the database with 4 realistic CX integrator scenarios (Healthy Project, Hidden Scope Creep, Senior Hour Margin Erosion, and Critical SLA Exposure):

```bash
npm run db:migrate
npm run db:seed
```

### 4. Run Next.js App

```bash
npm run dev
```

Open `http://localhost:3000` to explore the Executive Dashboard. Use the **"Reset Demo Data"** button in the header at any time to restore the initial demonstration state.

---

## Testing & Verification

Automated tests run completely offline with mocked OmniRoute responses so test execution never consumes free-tier API quotas:

```bash
# Run deterministic financial math & mocked AI fallback unit tests
npm run test

# Run Playwright end-to-end tests
npm run test:e2e
```

---

## Project Structure (Spec-Driven Development)

This repository was architected using OpenSpec and OpenCode with specialized agents and domain skills:

```text
├── openspec/               # Living specifications, ADRs, and incremental feature proposals
├── .agents/skills/         # Domain rules (cx-domain-finance, data-ingestion)
├── .opencode/              # Specialized agents (@architect, @backend-ai, @frontend-ui, @reviewer)
├── AGENTS.md               # Global instructions & architectural guardrails for AI coding agents
├── src/
│   ├── app/                # Next.js App Router pages & server actions
│   ├── components/         # Executive dashboard UI, risk badges, and Recharts visualizations
│   ├── features/           # Domain modules (finance-engine, contract-parser, scope-analyzer)
│   └── lib/                # OmniRoute client, Zod schemas, and Supabase helpers
└── tests/                  # Vitest unit/resilience suites & Playwright E2E specs
```

---

## License

**MIT**
