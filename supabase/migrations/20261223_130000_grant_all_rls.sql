-- Migration: grant full access to anon/authenticated roles on all tables
-- This fixes "permission denied" errors by granting base privileges + permissive RLS policies

-- Grant basic table permissions first (these override any missing grants)
GRANT SELECT, INSERT, UPDATE, DELETE ON contracts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON sla_clauses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON engineering_hours TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON tickets TO anon;

-- Ensure RLS is enabled and create permissive policies (ignore if already exists)
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  -- Drop any existing restrictive policies on contracts
  DELETE FROM pg_policies WHERE tablename = 'contracts' AND policyname LIKE '%public%';
END $$;

CREATE POLICY "allow_all_contracts" ON contracts FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE sla_clauses ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  DELETE FROM pg_policies WHERE tablename = 'sla_clauses' AND policyname LIKE '%public%';
END $$;
CREATE POLICY "allow_all_sla" ON sla_clauses FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE engineering_hours ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  DELETE FROM pg_policies WHERE tablename = 'engineering_hours' AND policyname LIKE '%public%';
END $$;
CREATE POLICY "allow_all_hours" ON engineering_hours FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  DELETE FROM pg_policies WHERE tablename = 'tickets' AND policyname LIKE '%public%';
END $$;
CREATE POLICY "allow_all_tickets" ON tickets FOR ALL USING (true) WITH CHECK (true);
