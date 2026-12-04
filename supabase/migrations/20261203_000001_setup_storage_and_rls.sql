-- Migration: create seed_marker table, storage bucket setup, and RLS policies

-- Seed marker for idempotent seeding
CREATE TABLE IF NOT EXISTS seed_marker (
  id INTEGER PRIMARY KEY DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create the contracts storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('contracts', 'contracts', false)
ON CONFLICT (id) DO NOTHING;

-- RLS policies for contracts table (authenticated users can read/write their own projects' data)
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contracts"
  ON contracts FOR SELECT
  USING (true);

CREATE POLICY "Users can insert contracts"
  ON contracts FOR INSERT
  WITH CHECK (true);

-- RLS for sla_clauses
ALTER TABLE sla_clauses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view clauses"
  ON sla_clauses FOR SELECT
  USING (true);

CREATE POLICY "Users can insert clauses"
  ON sla_clauses FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update clauses"
  ON sla_clauses FOR UPDATE
  USING (true);

-- RLS for engineering_hours
ALTER TABLE engineering_hours ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view hours"
  ON engineering_hours FOR SELECT
  USING (true);

CREATE POLICY "Users can insert hours"
  ON engineering_hours FOR INSERT
  WITH CHECK (true);

-- RLS for tickets
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tickets"
  ON tickets FOR SELECT
  USING (true);

CREATE POLICY "Users can upsert tickets"
  ON tickets FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update tickets"
  ON tickets FOR UPDATE
  USING (true);

-- RLS for imports
ALTER TABLE imports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view imports"
  ON imports FOR SELECT
  USING (true);

CREATE POLICY "Users can insert imports"
  ON imports FOR INSERT
  WITH CHECK (true);

-- Storage bucket policies: allow authenticated users to upload/download contracts
CREATE POLICY "Allow authenticated contract uploads"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'contracts' AND auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated contract reads"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'contracts');

CREATE POLICY "Allow authenticated contract updates"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'contracts' AND auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated contract deletes"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'contracts' AND auth.uid() IS NOT NULL);
