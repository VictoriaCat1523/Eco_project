-- The application currently stores profiles locally; no public writes are required.
REVOKE ALL ON TABLE public.trio_profile, public.trio_actions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.trio_counter, public.trio_facts, public.trio_leaderboard FROM anon, authenticated;
DROP POLICY IF EXISTS "trio_profile_shared_access" ON public.trio_profile;
DROP POLICY IF EXISTS "trio_actions_shared_access" ON public.trio_actions;
DROP POLICY IF EXISTS "trio_counter_shared_access" ON public.trio_counter;
CREATE POLICY "trio_counter_public_read" ON public.trio_counter FOR SELECT TO anon, authenticated USING (true);
