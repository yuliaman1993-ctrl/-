/*
# Restrict response reads to admin + add admin accounts

1. Plain-English explanation
- The public survey stays fully anonymous: anyone can still SUBMIT a questionnaire without signing in.
- From now on, reading submitted questionnaires and the statistics built from them requires signing in
  as an administrator. A new `admins` table holds the allowed account(s).
- The first person to create an account in the app automatically becomes the administrator
  (one-time claim). Any later account can sign in but sees no data.

2. New Tables
- `admins`
  - `user_id` (uuid, primary key, references auth.users)
  - `email` (text, contact email of the admin)
  - `created_at` (timestamptz, defaults to now)

3. Modified Tables
- `screening_responses`: SELECT policy removed for anonymous users; new policy allows reads only
  for authenticated users who exist in `admins`. INSERT for anonymous users is unchanged.

4. Security changes
- RLS enabled on `admins`; no direct client access — access only through SECURITY DEFINER helpers.
- `is_admin()` helper (SECURITY DEFINER): used by the read policy on `screening_responses`.
- `claim_admin_role()` helper (SECURITY DEFINER): lets the FIRST authenticated account claim the
  admin role; returns false for everyone afterwards. EXECUTE revoked from PUBLIC/anon, granted to authenticated.
- Grants: SELECT on `screening_responses` revoked from `anon` and granted to `authenticated`
  (admins only in practice, enforced by the policy). INSERT grants unchanged.

5. Important notes
- Anonymous submissions keep working exactly as before (INSERT policy `TO anon, authenticated`).
*/

CREATE TABLE IF NOT EXISTS admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.claim_admin_role()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM admins) THEN
    RETURN EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid());
  END IF;
  INSERT INTO admins (user_id, email)
  VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()))
  ON CONFLICT (user_id) DO NOTHING;
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.claim_admin_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_admin_role() TO authenticated;

DROP POLICY IF EXISTS "anon_select_screening_responses" ON screening_responses;

CREATE POLICY "admin_select_screening_responses"
ON screening_responses FOR SELECT
TO authenticated
USING (public.is_admin());

REVOKE SELECT ON screening_responses FROM anon;
GRANT SELECT ON screening_responses TO authenticated;
