/*
# Create PHQ-9 and GAD-7 response tables

1. Plain-English explanation
- Two new separate questionnaires are added alongside the burnout screening:
  - PHQ-9 — depression screening (9 items, total 0-27).
  - GAD-7 — anxiety screening (7 items, total 0-21).
- Each has its own response table with the same anonymous demographics as the burnout screening
  (gender, specialty, experience, workplaces, regions, attempt type, workload).
- Submission timestamp is recorded automatically (created_at).
- The admin can view statistics for each scale separately and erase them.

2. New Tables
- `phq9_responses` and `gad7_responses` (identical shape):
  - `id` (uuid, primary key)
  - `created_at` (timestamptz, auto)
  - `gender`, `specialty`, `experience_years`, `work_setting`, `region`, `attempt`, `weekly_hours` (text)
  - `answers` (jsonb)
  - `total_score` (int; phq9 0-27, gad7 0-21)

3. Security changes
- RLS enabled on both tables.
- Anonymous + authenticated may INSERT (column-restricted grant).
- SELECT and DELETE allowed only for authenticated admins (policies use is_admin()).
- The tables are not readable by anonymous visitors.

4. Important notes
- Clearing a table removes its history permanently — admin-only, explicit action.
*/

CREATE TABLE IF NOT EXISTS phq9_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  gender text NOT NULL DEFAULT '',
  specialty text NOT NULL,
  experience_years text NOT NULL,
  work_setting text NOT NULL,
  region text NOT NULL,
  attempt text NOT NULL,
  weekly_hours text NOT NULL,
  answers jsonb NOT NULL,
  total_score integer NOT NULL CHECK (total_score BETWEEN 0 AND 27)
);

CREATE TABLE IF NOT EXISTS gad7_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  gender text NOT NULL DEFAULT '',
  specialty text NOT NULL,
  experience_years text NOT NULL,
  work_setting text NOT NULL,
  region text NOT NULL,
  attempt text NOT NULL,
  weekly_hours text NOT NULL,
  answers jsonb NOT NULL,
  total_score integer NOT NULL CHECK (total_score BETWEEN 0 AND 21)
);

ALTER TABLE phq9_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE gad7_responses ENABLE ROW LEVEL SECURITY;

GRANT INSERT (specialty, experience_years, work_setting, region, attempt, gender, weekly_hours, answers, total_score)
  ON phq9_responses, gad7_responses TO anon, authenticated;

GRANT SELECT, DELETE ON phq9_responses, gad7_responses TO authenticated;

DROP POLICY IF EXISTS "anon_insert_phq9" ON phq9_responses;
CREATE POLICY "anon_insert_phq9" ON phq9_responses FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_select_phq9" ON phq9_responses;
CREATE POLICY "admin_select_phq9" ON phq9_responses FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_phq9" ON phq9_responses;
CREATE POLICY "admin_delete_phq9" ON phq9_responses FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "anon_insert_gad7" ON gad7_responses;
CREATE POLICY "anon_insert_gad7" ON gad7_responses FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_select_gad7" ON gad7_responses;
CREATE POLICY "admin_select_gad7" ON gad7_responses FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_gad7" ON gad7_responses;
CREATE POLICY "admin_delete_gad7" ON gad7_responses FOR DELETE
TO authenticated USING (public.is_admin());
