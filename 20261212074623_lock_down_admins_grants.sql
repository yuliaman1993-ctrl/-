/*
# Lock down admins table grants

1. Plain-English explanation
- The `admins` table lists which accounts may see submitted questionnaires and statistics.
- It was unintentionally readable/writable by the public Data API roles. No client ever reads or
  writes it directly — access goes only through the SECURITY DEFINER helpers `is_admin()` and
  `claim_admin_role()`. This migration removes those direct privileges.

2. Modified Tables
- `admins`: all privileges revoked from `anon`, `authenticated` and `PUBLIC`.

3. Security changes
- Direct grants on `admins` removed; RLS (already enabled, with no policies) now fully blocks
  client access. Helper functions keep working because they run as the definer.

4. Important notes
- No data is changed; this only tightens privileges.
*/

REVOKE ALL ON admins FROM anon, authenticated, PUBLIC;
