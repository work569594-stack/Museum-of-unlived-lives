-- The Museum of Unlived Lives — Initial PostgreSQL & Supabase RLS Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Visitor',
  role TEXT NOT NULL DEFAULT 'visitor' CHECK (role IN ('visitor', 'admin')),
  preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  audio_preferences JSONB NOT NULL DEFAULT '{"enabled":false,"muted":false,"masterVolume":0.75,"musicVolume":0.42,"ambientVolume":0.64,"effectsVolume":0.55}'::jsonb,
  accessibility_preferences JSONB NOT NULL DEFAULT '{"reducedMotion":false,"preferredNavigation":"spatial"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Exhibitions
CREATE TABLE IF NOT EXISTS public.exhibitions (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  room_number TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  premise TEXT NOT NULL,
  opening_passage TEXT NOT NULL,
  narrative JSONB NOT NULL DEFAULT '[]'::jsonb,
  closing_line TEXT NOT NULL,
  reflection_prompt TEXT NOT NULL,
  choice_prompt TEXT NOT NULL,
  choices JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT,
  environment_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  soundscape_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  theme_tag TEXT NOT NULL DEFAULT 'Reflection',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exhibitions_published_sort ON public.exhibitions (published, sort_order);

-- 3. Artifacts
CREATE TABLE IF NOT EXISTS public.artifacts (
  id TEXT PRIMARY KEY,
  exhibition_id TEXT NOT NULL REFERENCES public.exhibitions(id) ON DELETE CASCADE,
  accession_number TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  artifact_type TEXT NOT NULL CHECK (artifact_type IN ('letter','photograph','audio_recording','object','transcript','timeline','clock','telephone')),
  media_url TEXT,
  narrative_content TEXT NOT NULL,
  hidden_note TEXT,
  interaction_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artifacts_exhibition ON public.artifacts (exhibition_id, sort_order);

-- 4. Visitor Sessions (anonymous or authenticated)
CREATE TABLE IF NOT EXISTS public.visitor_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  session_token TEXT UNIQUE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  current_exhibition_id TEXT REFERENCES public.exhibitions(id) ON DELETE SET NULL,
  visitor_mode TEXT NOT NULL DEFAULT 'spatial' CHECK (visitor_mode IN ('spatial', 'directory'))
);

CREATE INDEX IF NOT EXISTS idx_visitor_sessions_user ON public.visitor_sessions (user_id);

-- 5. Visitor Exploration
CREATE TABLE IF NOT EXISTS public.visitor_exploration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  exhibition_id TEXT NOT NULL REFERENCES public.exhibitions(id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  time_spent INTEGER NOT NULL DEFAULT 0 CHECK (time_spent >= 0),
  visitor_choices JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (session_id, exhibition_id)
);

-- 6. Artifact Discoveries
CREATE TABLE IF NOT EXISTS public.artifact_discoveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  artifact_id TEXT NOT NULL REFERENCES public.artifacts(id) ON DELETE CASCADE,
  discovered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  examined_at TIMESTAMPTZ,
  UNIQUE (session_id, artifact_id)
);

-- 7. Personal Reflections (strictly private)
CREATE TABLE IF NOT EXISTS public.personal_reflections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  exhibition_id TEXT REFERENCES public.exhibitions(id) ON DELETE SET NULL,
  entry_type TEXT NOT NULL DEFAULT 'reflection',
  title TEXT NOT NULL DEFAULT 'Private Reflection',
  content TEXT NOT NULL,
  privacy_mode TEXT NOT NULL DEFAULT 'private' CHECK (privacy_mode = 'private'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reflections_owner ON public.personal_reflections (user_id, session_id);

-- 8. Alternative Lives
CREATE TABLE IF NOT EXISTS public.alternative_lives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  input_data JSONB NOT NULL,
  generated_narrative JSONB NOT NULL,
  generation_provider TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Visitor Preferences
CREATE TABLE IF NOT EXISTS public.visitor_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID UNIQUE REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  music_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  master_volume NUMERIC(3,2) NOT NULL DEFAULT 0.75,
  music_volume NUMERIC(3,2) NOT NULL DEFAULT 0.42,
  ambient_volume NUMERIC(3,2) NOT NULL DEFAULT 0.64,
  effects_volume NUMERIC(3,2) NOT NULL DEFAULT 0.55,
  reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_navigation TEXT NOT NULL DEFAULT 'spatial',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Saved Fragments
CREATE TABLE IF NOT EXISTS public.saved_fragments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  exhibition_id TEXT REFERENCES public.exhibitions(id) ON DELETE SET NULL,
  fragment_content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_exploration ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifact_discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alternative_lives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_fragments ENABLE ROW LEVEL SECURITY;

-- Public read access for published exhibitions and artifacts; admin write access
CREATE POLICY "Public can read published exhibitions"
  ON public.exhibitions FOR SELECT
  USING (published = TRUE OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins manage exhibitions"
  ON public.exhibitions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Public can read artifacts of published exhibitions"
  ON public.artifacts FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.exhibitions e WHERE e.id = exhibition_id AND (e.published = TRUE OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))));

CREATE POLICY "Admins manage artifacts"
  ON public.artifacts FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Strictly private user-owned reflections, alternative lives, fragments, and profiles
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users manage own reflections"
  ON public.personal_reflections FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own alternative lives"
  ON public.alternative_lives FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own saved fragments"
  ON public.saved_fragments FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own preferences"
  ON public.visitor_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
