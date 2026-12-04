-- Migration: create core tables for AI SLA & Margin Leakage Predictor
-- Idempotent-safe DDL: uses IF NOT EXISTS so re-runs are harmless.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'sla_clause_status' AND typtype = 'e') THEN
    CREATE TYPE sla_clause_status AS ENUM ('extracted', 'confirmed', 'rejected');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  contract_reference TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  budget_cents BIGINT NOT NULL DEFAULT 0,
  committed_hours NUMERIC(8,2) NOT NULL DEFAULT 0,
  hourly_rate_cents BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sla_clauses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  clause_text TEXT NOT NULL,
  response_time_target TEXT,
  resolution_time_target TEXT,
  penalty_rate_pct NUMERIC(5,2),
  status sla_clause_status NOT NULL DEFAULT 'extracted',
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS engineering_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  work_date DATE NOT NULL,
  engineer TEXT NOT NULL,
  hours NUMERIC(6,2) NOT NULL CHECK (hours > 0),
  source_file TEXT,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT NOT NULL UNIQUE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type TEXT,
  priority TEXT,
  status TEXT,
  created_at TIMESTAMPTZ NOT NULL,
  resolved_at TIMESTAMPTZ,
  source_file TEXT,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT,
  row_count INTEGER NOT NULL DEFAULT 0,
  error_report JSONB,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contracts_project_id ON contracts(project_id);
CREATE INDEX IF NOT EXISTS idx_sla_clauses_project_id ON sla_clauses(project_id);
CREATE INDEX IF NOT EXISTS idx_engineering_hours_project_date ON engineering_hours(project_id, work_date);
CREATE INDEX IF NOT EXISTS idx_tickets_project_id ON tickets(project_id);
CREATE INDEX IF NOT EXISTS idx_imports_project_id ON imports(project_id);
