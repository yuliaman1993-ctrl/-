/*
# Restrict screening_responses grants to insert-only for anonymous users

1. Plain-English explanation
- Anonymous visitors must only be able to SUBMIT a questionnaire, not modify or delete submitted data.
- UPDATE and DELETE privileges are removed from the anonymous role. Authenticated admins keep read
  access through the admin SELECT policy; authenticated non-admins still have no SELECT rows.

2. Modified Tables
- `screening_responses`: revoke UPDATE, DELETE (and residual SELECT) from `anon`; revoke residual
  UPDATE, DELETE from `authenticated`.

3. Security changes
- Least-privilege grants: anon keeps INSERT only; authenticated keeps SELECT (admin-gated by RLS)
  and INSERT.

4. Important notes
- The INSERT grant stays column-restricted as in the original migration, so no identifying columns
  can be injected.
*/

REVOKE UPDATE, DELETE, SELECT ON screening_responses FROM anon;
REVOKE UPDATE, DELETE ON screening_responses FROM authenticated;
