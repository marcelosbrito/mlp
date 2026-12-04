---
name: data-ingestion
description: Standards for parsing and normalizing Jira/Monday/Timesheet CSV/JSON exports and extracting text from PDF contracts using unpdf. Activate when building file uploaders, parsers, or data validation pipelines.
---

# Data Ingestion & Normalization Standards

## 1. CSV / JSON Operational Data (Hours & Tickets)
- Validate all incoming rows with **Zod** schemas before database insertion.
- Reject malformed files early with descriptive row-level error reports (do not partially corrupt project metrics).
- **Normalization Rules:**
  - **Timestamps:** Convert all dates/timestamps to ISO-8601 UTC.
  - **Hours:** Normalize time entries to decimal hours (e.g., `1h 30m` or `90m` -> `1.5`). Reject negative or implausible values (`> 24h` in a single daily log).
  - **Currencies:** Strip formatting symbols and store explicit currency codes (`USD`, `BRL`, `MXN`, `COP`).
  - **Idempotency:** Use external record IDs (e.g., `ticket_key`, `worklog_id`) to upsert and prevent duplicate imports.

## 2. PDF Contract Extraction (`unpdf`)
- Extract raw text page-by-page using `unpdf` so every extracted clause retains its `page_number` metadata for human auditability.
- Enforce file size limits (e.g., max `10MB`) and MIME-type validation (`application/pdf`).
- Store the raw PDF in Supabase Storage and save extracted page text in the database so re-running AI analysis does not require re-parsing the PDF.