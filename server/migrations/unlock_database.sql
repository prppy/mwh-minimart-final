-- =============================================================================
-- Reverse lock_database.sql.
--
-- WARNING: on Supabase this lets anyone with the public key read and change
-- every table again. Use it only if the lock stops the server from working,
-- and lock the database again as soon as that is fixed.
-- =============================================================================

DO $$
DECLARE
  item record;
BEGIN
  FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', item.tablename);
  END LOOP;

  FOR item IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
    EXECUTE format('GRANT ALL ON ALL TABLES IN SCHEMA public TO %I', item.rolname);
    EXECUTE format('GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO %I', item.rolname);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO %I', item.rolname);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO %I', item.rolname);
  END LOOP;
END $$;
