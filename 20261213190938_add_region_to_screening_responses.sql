/*
# Add region (oblast) to screening responses

1. Plain-English explanation
- The survey now asks which region(s) of Ukraine the respondent lives/works in; several can be selected.
- Stored as a text column with regions comma-joined by the app.

2. Modified Tables
- `screening_responses`: new column `region` (text, not null, defaults to '' for legacy rows).

3. Security changes
- The region column is added to the column-restricted INSERT grant for `anon` and `authenticated`.

4. Important notes
- No other schema changes.
*/

ALTER TABLE screening_responses ADD COLUMN IF NOT EXISTS region text NOT NULL DEFAULT '';

GRANT INSERT (specialty, experience_years, work_setting, weekly_hours, gender, region, answers, emotional_exhaustion, depersonalization, personal_accomplishment)
  ON screening_responses TO anon, authenticated;
