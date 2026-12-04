# AGENTS.md — AI SLA & Margin Leakage Predictor

This file defines the mandatory project context, architectural boundaries, and workflow rules for all AI agents operating in this repository.

## 1. Project Identity & Purpose
- **Project:** AI SLA & Margin Leakage Predictor
- **Type:** Technical Portfolio & Demonstration Application
- **Target Persona:** Operations & Delivery Director LATAM at a Contact Center / CX Systems Integrator (e.g., Genesys Cloud enterprise deployments).
- **Primary Goal:** Demonstrate hybrid AI engineering (deterministic financial calculations + resilient LLM semantic extraction) with **$0 operational cost**.

## 2. Non-Negotiable Architectural Guardrails

### A. Strict AI Environment Separation
- **Development AI (You / OpenCode):** Runs via local models (Ollama / LM Studio).
- **Application Runtime AI:** Must connect **exclusively** to cloud-hosted free-tier models via **OmniRoute** (`OMNIROUTE_BASE_URL`).
- **PROHIBITED:** Never reference `localhost`, `127.0.0.1`, Ollama, LM Studio, or local tunnels (e.g., Cloudflare Tunnel) anywhere in `src/` or runtime environment templates.
- **PROHIBITED:** Never configure paid models or paid fallback tiers in OmniRoute clients.

### B. Deterministic Financial Engine vs. Semantic LLM
- **Financial Math (100% Deterministic):** Engineering burn rate, Estimate at Completion (EAC), gross margin projections, and SLA penalty exposure must be computed exclusively in pure TypeScript functions or SQL queries.
- **LLM Scope:** Use LLMs strictly for extracting SLA clauses from PDF text, classifying scope creep in ticket descriptions/comments, and drafting executive mitigation recommendations.
- **Human-in-the-Loop:** All AI-extracted contractual clauses must be saved with `status: 'pending_review'` and source `page_number` metadata. They must **never** impact financial risk scores until explicitly approved by a user.

### C. Runtime Resilience & Zero-Quota Testing
- All OmniRoute calls must use Vercel AI SDK (`generateObject`) with strict **Zod** validation.
- Handle HTTP `429` (rate limit), `503` (unavailable), and complete free-pool exhaustion (`AI_QUOTA_EXHAUSTED`) gracefully without crashing the UI.
- Automated tests (`Vitest`) must mock the OmniRoute layer and **never** make live network calls to LLM providers.

## 3. Repository Map & Conventions
- `openspec/config.yaml`: Global project configuration and stack constraints.
- `openspec/specs/`: Consolidated living specifications (source of truth).
- `openspec/changes/`: Active feature proposals (`proposal.md`, `design.md`, `specs/`, `tasks.md`).
- `.agents/skills/`: Reusable domain knowledge (`cx-domain-finance`, `data-ingestion`).
- `.opencode/skills/`: Technical execution rules (`llm-resilience`, `ui-exec-dashboard`, `testing`).
- `.opencode/agents/`: Specialized subagents (`@architect`, `@backend-ai`, `@frontend-ui`, `@reviewer`).
- `src/`: Next.js (App Router) application source code in strict TypeScript.

## 4. Spec-Driven Workflow (OpenSpec)
1. **Plan First (`@architect`):** Never write application code in `src/` until an OpenSpec proposal and `tasks.md` exist and are approved.
2. **Load Domain Skills:** Before modifying code, read the relevant `SKILL.md` file(s) matching your task domain.
3. **Incremental Execution:** Implement `tasks.md` phase by phase (`Foundation` -> `Ingestion & AI` -> `Financial Engine` -> `Executive Dashboard`).
4. **Demo Readiness:** Maintain a reproducible synthetic dataset (`seed`) with 4 distinct CX project risk profiles and a working UI reset mechanism.
5. **Audit & Archive (`@reviewer` + `@architect`):** Validate all acceptance scenarios and run `npm test` before archiving completed OpenSpec changes.