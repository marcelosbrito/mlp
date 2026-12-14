-- Migration: fix table access across all public-schema tables
-- Fixes "permission denied for table <X>" (error 42501) on INSERT/SELECT/UPDATE/DELETE
-- Root cause: tables created without explicit GRANT to anon/authenticated roles;
-- RLS enabled on some but not all, and policies missing on several.

DO $$
DECLARE
  tbl RECORD;
BEGIN
  FOR tbl IN (
    SELECT tablename 
    FROM pg_tables 
    WHERE schemaname = 'public' 
      AND tablename NOT IN ('schema_migrations', '_prisma_migrations', 'seed_marker')
    ORDER BY tablename
  )
  LOOP
    -- 1. Grant DML privileges to anon and authenticated roles
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO anon;', tbl.tablename);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', tbl.tablename);

    -- 2. Enable RLS if not already enabled
    IF NOT EXISTS (
      SELECT 1 FROM pg_catalog.pg_tables 
      WHERE tablename = tbl.tablename AND rowsecurity = true
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
    END IF;

    -- 3. Create permissive RLS policies where missing (projects table only — others already have them)
    IF tbl.tablename = 'projects' THEN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can view projects'
      ) THEN
        CREATE POLICY "Users can view projects"
          ON projects FOR SELECT TO authenticated USING (true);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can insert projects'
      ) THEN
        CREATE POLICY "Users can insert projects"
          ON projects FOR INSERT TO authenticated WITH CHECK (true);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can update projects'
      ) THEN
        CREATE POLICY "Users can update projects"
          ON projects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can delete projects'
      ) THEN
        CREATE POLICY "Users can delete projects"
          ON projects FOR DELETE TO authenticated USING (true);
      END IF;
    END IF;

    RAISE NOTICE 'Processed table: %', tbl.tablename;
  END LOOP;
END $$;
