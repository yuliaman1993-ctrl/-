/*
# Add attempt_number field and allow admin to delete responses

1. Plain-English explanation
- The survey now asks whether the respondent is filling the questionnaire for the first time or
  repeatedly ("Вперше" / "Повторно").
- The administrator (owner) can now erase collected statistics from the dashboard: DELETE is allowed
  for authenticated admins only. Anonymous visitors still cannot modify or delete anything.

2. Modified Tables
- `screening_responses`: new column `attempt` (text, not null, defaults to '' for legacy rows).

3. Security changes
- New RLS policy: authenticated admins (via `is_admin()`) may DELETE rows; anon keeps insert-only.
- DELETE privilege granted to `authenticated` only (not anon).

4. Important notes
- Deleting responses is permanent and removes the aggregated history; it is an explicit admin action.
*/

ALTER TABLE screening_responses ADD COLUMN IF NOT EXISTS attempt text NOT NULL DEFAULT '';

GRANT INSERT (specialty, experience_years, work_setting, weekly_hours, gender, region, attempt, answers, emotional_exhaustion, depersonalization, personal_accomplishment)
  ON screening_responses TO anon, authenticated;

GRANT DELETE ON screening_responses TO authenticated;

DROP POLICY IF EXISTS "admin_delete_screening_responses" ON screening_responses;
CREATE POLICY "admin_delete_screening_responses"
ON screening_responses FOR DELETE
TO authenticated
USING (public.is_admin());
