-- Migration: add manual SLA term columns to projects table
-- Allows users to record SLA parameters at registration time,
-- supplementing (not replacing) PDF-based extraction.

ALTER TABLE projects ADD COLUMN IF NOT EXISTS response_time_target TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS resolution_time_target TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS penalty_rate_pct NUMERIC(5,2);
