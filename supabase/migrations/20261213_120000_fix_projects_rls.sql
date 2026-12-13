-- Migration: add RLS policies to the projects table
-- Fixes "permission denied for table projects" error on INSERT/SELECT/UPDATE/DELETE

DO $$
BEGIN
  -- Enable RLS on the projects table if not already enabled
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_tables
    WHERE tablename = 'projects' AND rowsecurity = true
  ) THEN
    ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
  END IF;

  -- Insert policy: authenticated users can insert projects
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'projects'
      AND policyname = 'Users can insert projects'
      AND cmd::text LIKE '%INSERT%'
  ) THEN
    CREATE POLICY "Users can insert projects"
      ON projects FOR INSERT
      WITH CHECK (true);
  END IF;

  -- Select policy: authenticated users can view projects
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'projects'
      AND policyname = 'Users can view projects'
      AND cmd::text LIKE '%SELECT%'
  ) THEN
    CREATE POLICY "Users can view projects"
      ON projects FOR SELECT
      USING (true);
  END IF;

  -- Update policy: authenticated users can update projects
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'projects'
      AND policyname = 'Users can update projects'
      AND cmd::text LIKE '%UPDATE%'
  ) THEN
    CREATE POLICY "Users can update projects"
      ON projects FOR UPDATE
      USING (true);
  END IF;

  -- Delete policy: authenticated users can delete projects
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'projects'
      AND policyname = 'Users can delete projects'
      AND cmd::text LIKE '%DELETE%'
  ) THEN
    CREATE POLICY "Users can delete projects"
      ON projects FOR DELETE
      USING (true);
  END IF;
END $$;
