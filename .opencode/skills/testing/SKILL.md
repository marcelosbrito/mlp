---
name: testing
description: Testing standards for deterministic financial math, data ingestion, and mocked OmniRoute resilience scenarios using Vitest and Playwright. Activate when writing or reviewing tests.
---

# Testing & Verification Standards

## 1. Zero Quota Consumption in Automated Tests
- Automated test suites (`vitest run`) must **NEVER** make live network calls to OmniRoute or cloud LLM providers.
- Mock the AI service layer to test structured output parsing, schema validation failures, and provider outage scenarios.

## 2. Mandatory Test Coverage
- **Financial Engine (`cx-domain-finance`):**
  - Test healthy, warning, and critical margin leakage thresholds.
  - Test edge cases: `0%` completion, `>100%` hour overrun, zero contract value division guards, and multi-clause SLA penalty aggregation.
- **OmniRoute Resilience (`llm-resilience`):**
  - Simulate HTTP `429` rate limit and `503` service unavailable responses.
  - Simulate total free-tier exhaustion (`AI_QUOTA_EXHAUSTED`) and verify the UI/API degrades gracefully without crashing.
- **Data Ingestion (`data-ingestion`):**
  - Test malformed CSV rows, duplicate ticket IDs, and time format normalization.