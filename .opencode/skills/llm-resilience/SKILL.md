---
name: llm-resilience
description: Runtime AI gateway rules enforcing OmniRoute free-tier-only routing, automatic provider fallback, Zod structured output validation, and strict prohibition of local/paid fallbacks. Activate when implementing any runtime AI call.
---

# Runtime AI Resilience & OmniRoute Policy

## Non-Negotiable Infrastructure Rules
1. **Single Gateway:** All runtime LLM requests must target the configured `OMNIROUTE_BASE_URL` using `@ai-sdk/openai` (OpenAI-compatible client).
2. **Free-Tier Only:** Only use the `OMNIROUTE_FREE_POOL_MODEL` alias (e.g., `auto` configured on OmniRoute exclusively with validated free-tier cloud providers like Gemini Free Tier and Groq Free Tier).
3. **Zero Local Runtime Fallback:** NEVER configure `localhost`, `127.0.0.1`, Ollama, or LM Studio as runtime providers or fallbacks.
4. **Zero Paid Fallback:** Never include paid model IDs or allow automatic billing escalation.

## Structured Outputs & Error Handling
- Always use Vercel AI SDK's `generateObject` paired with strict **Zod** schemas (e.g., for SLA clauses and scope creep classification).
- **Error Classification:**
  - `429` (Rate Limit) / `503` (Unavailable): Rely on OmniRoute's automatic provider rotation first; apply bounded application-level retry (max 2 retries with exponential backoff) only if transient.
  - **Total Pool Exhaustion:** If OmniRoute returns an error indicating all free-tier providers are exhausted or unavailable, catch gracefully and return a structured `AI_QUOTA_EXHAUSTED` state to the UI so the user sees a clean notification and can still inspect deterministic metrics or demo data.
- **Human-in-the-Loop:** Extracted SLA clauses must always be persisted with `status: 'pending_review'` until a user explicitly approves them.