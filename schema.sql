-- OSSCCU Database Schema & Supabase Configuration
-- Execute in Supabase SQL Editor or PostgreSQL database

-- -------------------------------------------------------------
-- 1. Projects Table
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT NOT NULL,
  demo_url TEXT,
  cover_image TEXT,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  author_github TEXT,
  author_avatar TEXT,
  featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending',
  moderator_feedback TEXT,
  user_id TEXT,
  user_email TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) policies for projects (least privilege for Data API)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access for approved projects" ON public.projects;
DROP POLICY IF EXISTS "Allow users to view own projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public submissions" ON public.projects;
DROP POLICY IF EXISTS "Allow owners to update own pending projects" ON public.projects;
DROP POLICY IF EXISTS "Allow full access for service role or admin" ON public.projects;
DROP POLICY IF EXISTS "Public read approved projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users read own projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users insert own pending projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users update own pending projects" ON public.projects;

CREATE POLICY "Public read approved projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY "Authenticated users read own projects"
  ON public.projects FOR SELECT
  TO authenticated
  USING ((select auth.uid())::text = user_id);

CREATE POLICY "Authenticated users insert own pending projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (
    status = 'pending'
    AND (select auth.uid())::text = user_id
    AND COALESCE(featured, false) = false
  );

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
-- 2. Events Table
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT,
  venue TEXT,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'upcoming',
  registration_url TEXT,
  banner_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (true);

-- -------------------------------------------------------------
-- 3. Users Table Schema & Extended Profiles
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  student_id TEXT UNIQUE,
  batch TEXT DEFAULT 'City University Student',
  department TEXT DEFAULT 'Dept. of Computer Science & Engineering',
  avatar_url TEXT,
  role TEXT DEFAULT 'member',
  executive_role TEXT,
  github_handle TEXT UNIQUE,
  gitlab_handle TEXT,
  linkedin_url TEXT,
  codeforces_handle TEXT,
  leetcode_handle TEXT,
  hackerrank_handle TEXT,
  codechef_handle TEXT,
  portfolio_url TEXT,
  pinned_project_ids TEXT[] DEFAULT '{}',
  bookmarked_project_ids TEXT[] DEFAULT '{}',
  deletion_requested BOOLEAN DEFAULT false,
  deletion_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on users" ON public.users;
DROP POLICY IF EXISTS "Allow authenticated user upsert own profile" ON public.users;
DROP POLICY IF EXISTS "Authenticated users read own user row" ON public.users;

CREATE POLICY "Authenticated users read own user row"
  ON public.users FOR SELECT
  TO authenticated
  USING ((select auth.uid())::text = id);

-- -------------------------------------------------------------
-- 4. SQL Trigger: Synchronize Supabase auth.users to public.users
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, student_id, batch, department, avatar_url, github_handle, role)
  VALUES (
    NEW.id::text,
    lower(trim(NEW.email)),
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
      NULLIF(regexp_replace(split_part(NEW.email, '@', 1), '[0-9]', '', 'g'), ''),
      'Member'
    ),
    NULLIF(trim(NEW.raw_user_meta_data->>'student_id'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'batch'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'department'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'user_name'), ''),
    'member'
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      name = EXCLUDED.name,
      student_id = COALESCE(EXCLUDED.student_id, public.users.student_id),
      batch = COALESCE(EXCLUDED.batch, public.users.batch),
      department = COALESCE(EXCLUDED.department, public.users.department),
      avatar_url = COALESCE(EXCLUDED.avatar_url, public.users.avatar_url),
      github_handle = COALESCE(EXCLUDED.github_handle, public.users.github_handle);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -------------------------------------------------------------
-- 5. Supabase Storage for Profile Photos (avatars bucket)
-- -------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- -------------------------------------------------------------
-- 6. Persistent Site Metrics (Visitor Counter)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_metrics (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  key TEXT UNIQUE NOT NULL,
  value INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.site_metrics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of site metrics" ON public.site_metrics;
DROP POLICY IF EXISTS "Allow public update of site metrics" ON public.site_metrics;
DROP POLICY IF EXISTS "Public read total visitors metric" ON public.site_metrics;

CREATE POLICY "Public read total visitors metric"
  ON public.site_metrics FOR SELECT
  TO anon, authenticated
  USING (key = 'total_visitors');

INSERT INTO public.site_metrics (key, value)
VALUES ('total_visitors', 1200)
ON CONFLICT (key) DO NOTHING;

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
-- 7. Committee Members Table (Convenor Committee & Assistant Organizing Secretaries)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.committee_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  "group" TEXT NOT NULL CHECK ("group" IN ('core', 'assistant')),
  batch TEXT NOT NULL,
  department TEXT NOT NULL,
  focus TEXT,
  image TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read committee members" ON public.committee_members;
CREATE POLICY "Public read committee members"
  ON public.committee_members FOR SELECT
  TO anon, authenticated
  USING (true);

INSERT INTO public.committee_members (id, name, role, "group", batch, department, focus, image, github_url, linkedin_url, sort_order)
VALUES
  ('core-1', 'Md Shoriful Islam Ashiq', 'Convenor', 'core', '60', 'Computer Science and Engineering', 'MERN, Systems & Community Strategy', 'https://avatars.githubusercontent.com/u/22385106?v=4', 'https://github.com/mdsiaofficial', 'https://linkedin.com/in/mdsiaofficial', 1),
  ('core-2', 'Md. Anisur Rahman Anik', 'Joint Convenor', 'core', '61', 'Computer Science and Engineering', 'Operations, Sprints & Mentorship', NULL, NULL, NULL, 2),
  ('core-3', 'MD. Tahsin Ferdous', 'Member Secretary', 'core', '61', 'Computer Science and Engineering', 'Documentation, Governance & Workflows', NULL, NULL, NULL, 3),
  ('core-4', 'Foysal Ahammed Sami', 'Joint Member Secretary', 'core', '62', 'Computer Science and Engineering', 'Technical Events & Workshops', NULL, NULL, NULL, 4),
  ('core-5', 'Rahul Roy Nipon', 'Organizing Secretary', 'core', '63', 'Computer Science and Engineering', 'Community Outreach & Workshop Logistics', NULL, NULL, NULL, 5),
  ('asst-60', 'Roudra Mondal', 'Assistant Organizing Secretary', 'assistant', '60', 'Computer Science and Engineering', 'Batch 60 Representative', NULL, NULL, NULL, 10),
  ('asst-61', 'Mohammad Easin Arafat Emon', 'Assistant Organizing Secretary', 'assistant', '61', 'Computer Science and Engineering', 'Batch 61 Representative', NULL, NULL, NULL, 11),
  ('asst-62', 'Md. Atif Hassan Saumik', 'Assistant Organizing Secretary', 'assistant', '62', 'Computer Science and Engineering', 'Batch 62 Representative', NULL, NULL, NULL, 12),
  ('asst-63', 'Md. Masum Hossain', 'Assistant Organizing Secretary', 'assistant', '63', 'Computer Science and Engineering', 'Batch 63 Representative', NULL, NULL, NULL, 13),
  ('asst-64', 'Sizan Molla', 'Assistant Organizing Secretary', 'assistant', '64', 'Computer Science and Engineering', 'Batch 64 Representative', NULL, NULL, NULL, 14),
  ('asst-65', 'Ebne Talha Bin Faruk', 'Assistant Organizing Secretary', 'assistant', '65', 'Computer Science and Engineering', 'Batch 65 Representative', NULL, NULL, NULL, 15),
  ('asst-66', 'MD Maruf', 'Assistant Organizing Secretary', 'assistant', '66', 'Computer Science and Engineering', 'Batch 66 Representative', NULL, NULL, NULL, 16),
  ('asst-67', 'Rifat Shahariar', 'Assistant Organizing Secretary', 'assistant', '67', 'Computer Science and Engineering', 'Batch 67 Representative', NULL, NULL, NULL, 17),
  ('asst-68', 'Md Mehedi Hasan Khan', 'Assistant Organizing Secretary', 'assistant', '68', 'Computer Science and Engineering', 'Batch 68 Representative', NULL, NULL, NULL, 18)
ON CONFLICT (id) DO NOTHING;
