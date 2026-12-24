-- Migration: fix RLS policies for all tables (allow public read/write)
-- Fixes "permission denied" errors on contracts, sla_clauses, engineering_hours, tickets

DO $$
BEGIN
  -- Contracts table
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'contracts' AND policyname = 'Allow public read contracts') THEN
    CREATE POLICY "Allow public read contracts" ON contracts FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'contracts' AND policyname = 'Allow public write contracts') THEN
    CREATE POLICY "Allow public write contracts" ON contracts FOR INSERT WITH CHECK (true);
  END IF;

  -- SLA clauses table
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'sla_clauses' AND policyname = 'Allow public read sla_clauses') THEN
    CREATE POLICY "Allow public read sla_clauses" ON sla_clauses FOR SELECT USING (true);
  END IF;

  -- Engineering hours table
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'engineering_hours' AND policyname = 'Allow public read engineering_hours') THEN
    CREATE POLICY "Allow public read engineering_hours" ON engineering_hours FOR SELECT USING (true);
  END IF;

  -- Tickets table
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tickets' AND policyname = 'Allow public read tickets') THEN
    CREATE POLICY "Allow public read tickets" ON tickets FOR SELECT USING (true);
  END IF;
END $$;
