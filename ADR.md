# AI SLA & Margin Leakage Predictor
## Architecture, Agents, Skills & Development Workflow

**Status:** Proposed  
**Date:** November 2026  
**Project Type:** Portfolio / Technical Demonstration  
**Development Environment:** OpenCode + OpenSpec + Local LLMs (Ollama / LM Studio)  
**Runtime AI Infrastructure:** OmniRoute + Cloud Free-Tier Providers  

---

## 1. ADR (Architecture Decision Record)

### ADR-001: Architecture of AI SLA & Margin Leakage Predictor

#### Context
Directors of Operations and Delivery at Contact Center / Customer Experience (CX) systems integrators manage multiple concurrent enterprise deployments (such as Genesys Cloud migrations). These engagements involve complex contracts, engineering hours, delivery milestones, telecom dependencies, and strict SLA penalty clauses. Because operational data is fragmented across project management tools (Jira/Monday), time-tracking systems (Toggl/Clockify), support ticketing (Zendesk), and PDF contracts, early signs of scope creep and margin leakage often go unnoticed until monthly financial reviews.

The objective is to build a realistic portfolio application that demonstrates AI-assisted semantic document analysis combined with deterministic financial calculations, operating at **zero cost** during both development and public demonstrations.

#### Architectural Decisions

1. **Strict Separation Between Development AI and Runtime AI:**
   * **Development:** OpenCode will exclusively use locally hosted models (via Ollama or LM Studio) for code generation, testing, architectural planning, and documentation.
   * **Runtime (Application Execution):** The application will exclusively connect to cloud-hosted models via **OmniRoute**. No connections to `localhost` (Ollama/LM Studio) or local tunnels (e.g., Cloudflare Tunnel) will exist in the application codebase.

2. **OmniRoute as Single Gateway & Free-Tier-Only Policy:**
   * All backend AI requests will route through OmniRoute configured in `auto` mode (or an explicitly curated pool) containing only validated recurring free-tier providers (e.g., Google Gemini API Free Tier, Groq API Free Tier, OpenRouter Free Models).
   * **Automatic Fallback:** Upon encountering HTTP `429` (Rate Limit), `503` (Service Unavailable), or daily quota exhaustion during an interview or live demo, OmniRoute will automatically rotate to the next eligible free-tier provider.
   * **Cost Prevention:** Paid-only models are strictly excluded from the routing pool. If all free-tier providers are exhausted simultaneously, the application will return a controlled, user-friendly error (or fall back to pre-calculated demonstration insights), never incurring charges and never attempting to connect to local models.

3. **Hybrid Processing Engine (Deterministic + LLM):**
   * **Financial Calculations (100% Deterministic):** Engineering burn rate, projected gross margin, and SLA penalty exposure are calculated exclusively via TypeScript functions and database queries.
   * **Semantic Analysis (LLM):** Extraction of SLA and penalty clauses from PDF contracts, scope creep classification in ticket comments, and generation of executive mitigation plans. AI-extracted clauses require explicit human confirmation in the UI before becoming active business rules.

4. **Data Ingestion & Demonstration Mode:**
   * The MVP will support PDF contract uploads, CSV/JSON imports (Jira/Timesheet/Zendesk formats), and a comprehensive synthetic dataset (`seed.ts`) so recruiters or evaluators can explore the platform immediately without uploading private files.

#### Consequences
* **Positive:** Zero development and operational AI costs; high resilience during live demos via automatic free-tier provider rotation in OmniRoute; publicly hostable portfolio deployment that does not depend on the developer's local machine being online; clear separation between financial math and LLM inference.
* **Negative:** Free-tier providers impose variable rate limits (RPM/TPM) and differing support for Structured Outputs, requiring strict schema validation via Zod and provider cooldown handling at the gateway level.

---

## 2. Recommended Technology Stack

* **Frontend & Full-Stack Framework:** **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Recharts** (executive dashboards and burn-up charts).
* **Database, Auth & Storage:** **Supabase** (PostgreSQL for relational data, Auth for demo login, and Storage for uploaded PDF contracts).
* **Runtime AI Orchestration:**
  * **OmniRoute:** Centralized AI gateway running as an independent service (local during dev or hosted on a free container/PaaS for public demos), routing exclusively to free-tier cloud models.
  * **Vercel AI SDK (`@ai-sdk/openai`):** Pointing to OmniRoute's OpenAI-compatible endpoint, leveraging `generateObject` + **Zod** to enforce structured outputs.
* **PDF Extraction:** `unpdf` (fast serverless/Node text extraction preserving page references).
* **Testing:** **Vitest** (deterministic unit tests for the financial engine + mocked tests for OmniRoute quota exhaustion and fallback) and **Playwright** (core E2E flows).
* **Deployment:** **Vercel** (Next.js App) + **Supabase** (Database/Storage) + **OmniRoute** (HTTPS-accessible instance for live public demos).

---

## 3. Agents and Skills Configuration (OpenCode + OpenSpec)

To prevent hallucinations in financial calculations and keep OpenCode's local models focused on lean, well-scoped contexts, structure the repository as follows:

```text
├── openspec/
│   ├── config.yaml              # Global context, architectural constraints, and stack
│   ├── specs/                   # Consolidated specifications (source of truth)
│   └── changes/                 # Active feature proposals (e.g., mvp-core-predictor)
├── .agents/
│   └── skills/
│       ├── cx-domain-finance/   # Deterministic formulas for margin, burn rate, and SLA
│       └── data-ingestion/      # CSV/JSON normalization and PDF text extraction
├── .opencode/
│   ├── agents/
│   │   ├── architect.md         # Creates and reviews OpenSpec proposals (no app code)
│   │   ├── backend-ai.md        # Implements DB, financial engine, parsers, and OmniRoute
│   │   ├── frontend-ui.md       # Implements executive dashboard and upload workflows
│   │   └── reviewer.md          # Read-only audit against OpenSpec acceptance criteria
│   └── skills/
│       ├── llm-resilience/      # OmniRoute free-tier policy, Zod validation, and 429/503 handling
│       ├── ui-exec-dashboard/   # Executive UI design system (KPIs, risk traffic lights, Recharts)
│       └── testing/             # Deterministic unit tests and AI mocks (zero quota usage)
└── src/