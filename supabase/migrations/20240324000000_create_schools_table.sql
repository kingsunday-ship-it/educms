-- Extend the existing public.schools table so registered schools persist and are
-- retrievable from any device (fixes "Invalid credentials" on shared links).
-- The connected DB already ships a schools table (uuid id, school_code, logo_url);
-- we only add the columns the portal needs and open anon read/write policies.

ALTER TABLE public.schools
  ADD COLUMN IF NOT EXISTS contact text DEFAULT '',
  ADD COLUMN IF NOT EXISTS address text DEFAULT '',
  ADD COLUMN IF NOT EXISTS email text DEFAULT '',
  ADD COLUMN IF NOT EXISTS motto text DEFAULT '',
  ADD COLUMN IF NOT EXISTS headteacher text DEFAULT '';

ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read schools" ON public.schools;
CREATE POLICY "Allow public read schools" ON public.schools
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow public insert schools" ON public.schools;
CREATE POLICY "Allow public insert schools" ON public.schools
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update schools" ON public.schools;
CREATE POLICY "Allow public update schools" ON public.schools
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS schools_code_idx ON public.schools (lower(school_code));
CREATE INDEX IF NOT EXISTS schools_name_idx ON public.schools (lower(name));
CREATE INDEX IF NOT EXISTS schools_email_idx ON public.schools (lower(email));
