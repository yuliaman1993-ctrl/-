/*
# Add gender to screening responses

1. Plain-English explanation
- The survey now also asks the respondent's gender ("чоловік" / "жінка"), stored as free text.
- Existing rows keep working: the new column is filled with an empty string for them.

2. Modified Tables
- `screening_responses`: new column `gender` (text, not null, defaults to '' for legacy rows).

3. Security changes
- The gender column is added to the column-restricted INSERT grant for `anon` and `authenticated`,
  so anonymous respondents can submit it. No other changes.

4. Important notes
- `work_setting` stays a text column; multiple workplaces are stored as a joined string, so no
  schema change is needed for the multi-select.
*/

ALTER TABLE screening_responses ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT '';

GRANT INSERT (specialty, experience_years, work_setting, weekly_hours, gender, answers, emotional_exhaustion, depersonalization, personal_accomplishment)
  ON screening_responses TO anon, authenticated;
