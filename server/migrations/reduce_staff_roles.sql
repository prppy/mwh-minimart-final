-- =============================================================================
-- Reduce the staff roles to officer and admin.
--
-- HOW TO RUN: paste into the Supabase SQL editor AFTER deploying the matching
-- server code (which already treats these accounts as admins). Safe to run more
-- than once. The old enum values stay in the type because Postgres cannot drop
-- them without rebuilding it.
-- =============================================================================

UPDATE "public"."MWH_User"
SET "User_Role" = 'admin'
WHERE "User_Role" IN ('developer', 'superadmin');

-- Only admins can create staff accounts. If nobody is an admin yet, promote one:
--   UPDATE "public"."MWH_User" SET "User_Role" = 'admin'
--   WHERE "User_ID" = (SELECT "User_ID" FROM "public"."MWH_Officer"
--                      WHERE "Officer_Email" = 'someone@example.com');
