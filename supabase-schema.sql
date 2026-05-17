-- ============================================================
-- MovieMatch — Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- 1. PROFILES (auto-created when a user signs up)
CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username   TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  couple_id  UUID, -- FK added after couples table
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COUPLES
CREATE TABLE public.couples (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b      UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  invite_code TEXT UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 8),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_couples_invite_code ON public.couples(invite_code);
CREATE INDEX idx_couples_user_a ON public.couples(user_a);
CREATE INDEX idx_couples_user_b ON public.couples(user_b);

-- Add FK from profiles to couples now that couples table exists
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_couple_id_fkey
  FOREIGN KEY (couple_id) REFERENCES public.couples(id) ON DELETE SET NULL;

-- 3. SWIPES
CREATE TABLE public.swipes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  couple_id      UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  tmdb_movie_id  INTEGER NOT NULL,
  liked          BOOLEAN NOT NULL,
  swiped_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, couple_id, tmdb_movie_id)
);

CREATE INDEX idx_swipes_couple_movie ON public.swipes(couple_id, tmdb_movie_id);
CREATE INDEX idx_swipes_user_couple  ON public.swipes(user_id, couple_id);

-- 4. MATCHES (written only by trigger)
CREATE TABLE public.matches (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id      UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  tmdb_movie_id  INTEGER NOT NULL,
  matched_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (couple_id, tmdb_movie_id)
);

CREATE INDEX idx_matches_couple ON public.matches(couple_id);

-- Enable Realtime on matches
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;

-- ============================================================
-- 5. AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- 6. MATCH DETECTION TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.detect_match()
RETURNS TRIGGER AS $$
DECLARE
  v_couple        RECORD;
  v_partner_id    UUID;
  v_partner_liked BOOLEAN;
BEGIN
  IF NEW.liked = FALSE THEN RETURN NEW; END IF;

  SELECT * INTO v_couple FROM public.couples WHERE id = NEW.couple_id;

  IF v_couple.user_a = NEW.user_id THEN
    v_partner_id := v_couple.user_b;
  ELSE
    v_partner_id := v_couple.user_a;
  END IF;

  IF v_partner_id IS NULL THEN RETURN NEW; END IF;

  SELECT liked INTO v_partner_liked FROM public.swipes
    WHERE user_id = v_partner_id
      AND couple_id = NEW.couple_id
      AND tmdb_movie_id = NEW.tmdb_movie_id;

  IF v_partner_liked = TRUE THEN
    INSERT INTO public.matches (couple_id, tmdb_movie_id)
    VALUES (NEW.couple_id, NEW.tmdb_movie_id)
    ON CONFLICT (couple_id, tmdb_movie_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER after_swipe_insert
  AFTER INSERT ON public.swipes
  FOR EACH ROW EXECUTE PROCEDURE public.detect_match();

-- ============================================================
-- 7. ROW LEVEL SECURITY
-- ============================================================

-- PROFILES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_all"  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own"  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own"  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- COUPLES
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
CREATE POLICY "couples_select_members" ON public.couples
  FOR SELECT USING (auth.uid() = user_a OR auth.uid() = user_b OR status = 'pending');
CREATE POLICY "couples_insert_own" ON public.couples
  FOR INSERT WITH CHECK (auth.uid() = user_a);
CREATE POLICY "couples_update_join" ON public.couples
  FOR UPDATE USING (
    auth.uid() = user_a OR auth.uid() = user_b OR (user_b IS NULL AND status = 'pending')
  );

-- SWIPES
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "swipes_own_write" ON public.swipes
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "swipes_partner_read" ON public.swipes
  FOR SELECT USING (
    couple_id IN (SELECT id FROM public.couples WHERE user_a = auth.uid() OR user_b = auth.uid())
  );

-- MATCHES
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "matches_couple_select" ON public.matches
  FOR SELECT USING (
    couple_id IN (SELECT id FROM public.couples WHERE user_a = auth.uid() OR user_b = auth.uid())
  );
