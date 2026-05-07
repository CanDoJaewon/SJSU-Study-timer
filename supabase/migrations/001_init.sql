-- ============================================================
-- SJSU Study Timer - Supabase Migration
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  nickname TEXT NOT NULL UNIQUE,
  major TEXT NOT NULL,
  year TEXT NOT NULL CHECK (year IN ('Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate')),
  avatar_url TEXT,
  total_study_seconds BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- STUDY SESSIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL DEFAULT 'General',
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  focus_rating INTEGER CHECK (focus_rating BETWEEN 1 AND 5),
  notes TEXT,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for study_sessions
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own sessions" ON study_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions" ON study_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own sessions" ON study_sessions
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- LEADERBOARD VIEW (Weekly)
-- ============================================================
CREATE OR REPLACE VIEW leaderboard_weekly AS
SELECT
  p.id,
  p.nickname,
  p.major,
  p.year,
  p.avatar_url,
  COALESCE(SUM(s.duration_seconds), 0)::BIGINT AS total_seconds,
  COUNT(s.id)::INTEGER AS session_count,
  COALESCE(AVG(s.focus_rating), 0)::NUMERIC(3,1) AS avg_focus,
  ROW_NUMBER() OVER (ORDER BY COALESCE(SUM(s.duration_seconds), 0) DESC) AS rank
FROM profiles p
LEFT JOIN study_sessions s ON s.user_id = p.id
  AND s.started_at >= DATE_TRUNC('week', NOW())
  AND s.started_at < DATE_TRUNC('week', NOW()) + INTERVAL '1 week'
GROUP BY p.id, p.nickname, p.major, p.year, p.avatar_url
ORDER BY total_seconds DESC;

-- ============================================================
-- LEADERBOARD VIEW (Monthly)
-- ============================================================
CREATE OR REPLACE VIEW leaderboard_monthly AS
SELECT
  p.id,
  p.nickname,
  p.major,
  p.year,
  p.avatar_url,
  COALESCE(SUM(s.duration_seconds), 0)::BIGINT AS total_seconds,
  COUNT(s.id)::INTEGER AS session_count,
  COALESCE(AVG(s.focus_rating), 0)::NUMERIC(3,1) AS avg_focus,
  ROW_NUMBER() OVER (ORDER BY COALESCE(SUM(s.duration_seconds), 0) DESC) AS rank
FROM profiles p
LEFT JOIN study_sessions s ON s.user_id = p.id
  AND s.started_at >= DATE_TRUNC('month', NOW())
  AND s.started_at < DATE_TRUNC('month', NOW()) + INTERVAL '1 month'
GROUP BY p.id, p.nickname, p.major, p.year, p.avatar_url
ORDER BY total_seconds DESC;

-- Grant view access
GRANT SELECT ON leaderboard_weekly TO anon, authenticated;
GRANT SELECT ON leaderboard_monthly TO anon, authenticated;

-- ============================================================
-- TRIGGER: Update profile total_study_seconds
-- ============================================================
CREATE OR REPLACE FUNCTION update_profile_total()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET total_study_seconds = (
    SELECT COALESCE(SUM(duration_seconds), 0)
    FROM study_sessions
    WHERE user_id = NEW.user_id
  ),
  updated_at = NOW()
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_session_insert
  AFTER INSERT ON study_sessions
  FOR EACH ROW EXECUTE FUNCTION update_profile_total();
