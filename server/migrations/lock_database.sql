-- =============================================================================
-- Let only the server reach the tables (ACCESS-12).
--
-- Supabase gives every table a public web address, and anyone with the
-- project's public key can use it. This closes that door in two ways:
--   1. Row level security is on for every table, with no exceptions defined.
--   2. Supabase's public roles lose every permission, on new tables too.
--
-- HOW TO RUN: paste into the Supabase SQL editor, or run with psql on any other
-- Postgres server. Run it as the user in the server's DATABASE_URL: that user
-- owns the tables, so the server keeps working. Safe to run more than once.
-- Without Supabase's roles (an internal Postgres server) step 2 is skipped.
--
-- Run it again after adding a table. To reverse it: unlock_database.sql.
-- =============================================================================

DO $$
DECLARE
  item record;
BEGIN
  FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', item.tablename);
  END LOOP;

  FOR item IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
    EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', item.rolname);
    EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', item.rolname);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', item.rolname);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', item.rolname);
  END LOOP;
END $$;

-- Every table should show locked = true
SELECT tablename, rowsecurity AS locked
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
