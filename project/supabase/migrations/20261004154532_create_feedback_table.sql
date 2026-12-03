/*
# Create feedback table (single-tenant, no auth)

1. New Tables
- `feedback`
  - `id` (uuid, primary key)
  - `name` (text, not null) — the name of the person giving feedback
  - `rating` (integer, not null, 1–5) — star rating from 1 to 5
  - `comments` (text, nullable) — optional comments
  - `created_at` (timestamptz, defaults to now())

2. Security
- Enable RLS on `feedback`.
- Allow anon + authenticated CRUD because this is a public feedback form with no sign-in.
*/

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comments text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_feedback" ON feedback;
CREATE POLICY "anon_update_feedback" ON feedback FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_feedback" ON feedback;
CREATE POLICY "anon_delete_feedback" ON feedback FOR DELETE
TO anon, authenticated USING (true);
