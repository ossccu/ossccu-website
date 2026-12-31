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

-- Row Level Security (RLS) policies for projects
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access for approved projects"
  ON projects FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Allow users to view own projects"
  ON projects FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Allow public submissions"
  ON projects FOR INSERT
  WITH CHECK (status = 'pending');

CREATE POLICY "Allow owners to update own pending projects"
  ON projects FOR UPDATE
  USING (auth.uid()::text = user_id AND status = 'pending');

CREATE POLICY "Allow full access for service role or admin"
  ON projects FOR ALL
  USING (true);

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

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on users"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Allow authenticated user upsert own profile"
  ON public.users FOR ALL
  USING (true);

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
CREATE POLICY "Allow public read of site metrics" ON public.site_metrics FOR SELECT USING (true);
CREATE POLICY "Allow public update of site metrics" ON public.site_metrics FOR ALL USING (true);

INSERT INTO public.site_metrics (key, value)
VALUES ('total_visitors', 1200)
ON CONFLICT (key) DO NOTHING;


CREATE POLICY "Public Read Avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "User Upload Avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND 
    auth.uid()::text = (storage.foldername(name))[1]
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

INSERT INTO public.committee_members (id, name, role, "group", batch, department, focus, image, github_url, linkedin_url, sort_order)
VALUES
  ('core-1', 'Md Shoriful Islam Ashiq', 'Convenor', 'core', '60', 'Computer Science and Engineering', 'MERN, Systems & Community Strategy', 'https://avatars.githubusercontent.com/u/22385106?v=4', 'https://github.com/mdsiaofficial', 'https://linkedin.com/in/mdsiaofficial', 1),
  ('core-2', 'Md. Anisur Rahman Anik', 'Joint Convenor', 'core', '61', 'Computer Science and Engineering', 'Operations, Sprints & Mentorship', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', NULL, NULL, 2),
  ('core-3', 'MD. Tahsin Ferdous', 'Member Secretary', 'core', '61', 'Computer Science and Engineering', 'Documentation, Governance & Workflows', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', NULL, NULL, 3),
  ('core-4', 'Foysal Ahammed Sami', 'Joint Member Secretary', 'core', '62', 'Computer Science and Engineering', 'Technical Events & Workshops', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', NULL, NULL, 4),
  ('core-5', 'Rahul Roy Nipon', 'Organizing Secretary', 'core', '63', 'Computer Science and Engineering', 'Community Outreach & Workshop Logistics', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80', NULL, NULL, 5),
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
