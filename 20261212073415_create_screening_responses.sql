/*
# Create screening_responses table (anonymous burnout screening)

1. Plain-English explanation
- The app is an anonymous professional burnout (Maslach Burnout Inventory, 22 items) screening form for physicians.
- Each completed questionnaire is stored as one row. No personal identifiers are collected.
- Subscale scores are computed by the app at submit time and stored for easy aggregation:
  - emotional_exhaustion (0-54), depersonalization (0-30), personal_accomplishment (0-48; higher = better).

2. New Tables
- `screening_responses`
  - `id` (uuid, primary key, auto-generated)
  - `created_at` (timestamptz, defaults to now)
  - `specialty` (text, medical specialty chosen by respondent)
  - `experience_years` (text, experience range)
  - `work_setting` (text, hospital / outpatient / other)
  - `weekly_hours` (text, workload range)
  - `answers` (jsonb, map of item number -> 0..6 raw answer)
  - `emotional_exhaustion` (int, 0-54)
  - `depersonalization` (int, 0-30)
  - `personal_accomplishment` (int, 0-48)

3. Security
- RLS enabled on `screening_responses`.
- The app has NO sign-in: everyone answers anonymously and the aggregated statistics are public by design.
- Policies target `anon, authenticated`: everyone may INSERT a response and SELECT responses (used only for aggregated statistics, no identifying data is stored).
- Column-restricted UPDATE/DELETE are not granted; only INSERT and SELECT grants are given, so the Data API cannot modify or remove submitted data.
*/

CREATE TABLE IF NOT EXISTS screening_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  specialty text NOT NULL,
  experience_years text NOT NULL,
  work_setting text NOT NULL,
  weekly_hours text NOT NULL,
  answers jsonb NOT NULL,
  emotional_exhaustion integer NOT NULL CHECK (emotional_exhaustion BETWEEN 0 AND 54),
  depersonalization integer NOT NULL CHECK (depersonalization BETWEEN 0 AND 30),
  personal_accomplishment integer NOT NULL CHECK (personal_accomplishment BETWEEN 0 AND 48)
);

ALTER TABLE screening_responses ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT (specialty, experience_years, work_setting, weekly_hours, answers, emotional_exhaustion, depersonalization, personal_accomplishment)
  ON screening_responses TO anon, authenticated;

DROP POLICY IF EXISTS "anon_insert_screening_responses" ON screening_responses;
CREATE POLICY "anon_insert_screening_responses"
ON screening_responses FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_screening_responses" ON screening_responses;
CREATE POLICY "anon_select_screening_responses"
ON screening_responses FOR SELECT
TO anon, authenticated
USING (true);
