-- OSSCCU Supabase RLS Hardening & Stock Avatar Cleanup (Idempotent)
-- Paste and execute this script in the Supabase SQL Editor.
--
-- Note: Server-side Next.js API routes connect via Drizzle (postgres role),
-- which bypasses RLS and enforces authorization via Bearer JWT checks.
-- These policies harden direct Supabase Data API (PostgREST) access using
-- the public anon/authenticated keys with strict least privilege.

-- -------------------------------------------------------------
-- 1. Enable RLS on all public application tables
-- -------------------------------------------------------------
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------
-- 2. Projects RLS Policies
-- -------------------------------------------------------------
DROP POLICY IF EXISTS "Allow public read access for approved projects" ON public.projects;
DROP POLICY IF EXISTS "Allow users to view own projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public submissions" ON public.projects;
DROP POLICY IF EXISTS "Allow owners to update own pending projects" ON public.projects;
DROP POLICY IF EXISTS "Allow full access for service role or admin" ON public.projects;
DROP POLICY IF EXISTS "Public read approved projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users read own projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users insert own pending projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users update own pending projects" ON public.projects;

-- Anyone can browse approved projects
CREATE POLICY "Public read approved projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

-- Authenticated users can view their own pending/rejected projects
CREATE POLICY "Authenticated users read own projects"
  ON public.projects FOR SELECT
  TO authenticated
  USING ((select auth.uid())::text = user_id);

-- Authenticated users can submit new pending projects owned by themselves
CREATE POLICY "Authenticated users insert own pending projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (
    status = 'pending'
    AND (select auth.uid())::text = user_id
    AND COALESCE(featured, false) = false
  );

-- Authenticated users can update only their own pending projects (no self-approval/featuring)
CREATE POLICY "Authenticated users update own pending projects"
  ON public.projects FOR UPDATE
  TO authenticated
  USING ((select auth.uid())::text = user_id AND status = 'pending')
  WITH CHECK (
    (select auth.uid())::text = user_id
    AND status = 'pending'
    AND COALESCE(featured, false) = false
  );

-- -------------------------------------------------------------
-- 3. Events RLS Policies (public read only; admin writes via server API)
-- -------------------------------------------------------------
DROP POLICY IF EXISTS "Public read events" ON public.events;

CREATE POLICY "Public read events"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (true);

-- -------------------------------------------------------------
-- 4. Committee Members RLS Policies (public read only; admin writes via server API)
-- -------------------------------------------------------------
DROP POLICY IF EXISTS "Public read committee members" ON public.committee_members;

CREATE POLICY "Public read committee members"
  ON public.committee_members FOR SELECT
  TO anon, authenticated
  USING (true);

-- -------------------------------------------------------------
-- 5. Users RLS Policies (owner-only read; zero anon PII exposure)
--    All profile updates/role changes flow through authenticated server API routes.
-- -------------------------------------------------------------
DROP POLICY IF EXISTS "Allow public read on users" ON public.users;
DROP POLICY IF EXISTS "Allow authenticated user upsert own profile" ON public.users;
DROP POLICY IF EXISTS "Authenticated users read own user row" ON public.users;

CREATE POLICY "Authenticated users read own user row"
  ON public.users FOR SELECT
  TO authenticated
  USING ((select auth.uid())::text = id);

-- -------------------------------------------------------------
-- 6. Site Metrics RLS Policies (read-only visitor counter; increments via server API)
-- -------------------------------------------------------------
DROP POLICY IF EXISTS "Allow public read of site metrics" ON public.site_metrics;
DROP POLICY IF EXISTS "Allow public update of site metrics" ON public.site_metrics;
DROP POLICY IF EXISTS "Public read total visitors metric" ON public.site_metrics;

CREATE POLICY "Public read total visitors metric"
  ON public.site_metrics FOR SELECT
  TO anon, authenticated
  USING (key = 'total_visitors');

-- -------------------------------------------------------------
-- 7. Supabase Storage Policies for 'avatars' bucket (supports upsert: true)
-- -------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Avatars" ON storage.objects;
DROP POLICY IF EXISTS "User Upload Avatar" ON storage.objects;
DROP POLICY IF EXISTS "User Update Avatar" ON storage.objects;
DROP POLICY IF EXISTS "User Delete Avatar" ON storage.objects;

CREATE POLICY "Public Read Avatars"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'avatars');

CREATE POLICY "User Upload Avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (select auth.uid())::text = (storage.foldername(name))[1]
  );

CREATE POLICY "User Update Avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (select auth.uid())::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (select auth.uid())::text = (storage.foldername(name))[1]
  );

CREATE POLICY "User Delete Avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (select auth.uid())::text = (storage.foldername(name))[1]
  );

-- -------------------------------------------------------------
-- 8. Remove remaining stock Unsplash placeholder photos on committee rows
-- -------------------------------------------------------------
UPDATE public.committee_members
SET image = NULL
WHERE image LIKE '%unsplash.com%';
