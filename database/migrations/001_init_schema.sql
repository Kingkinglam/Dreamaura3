-- DreamAura Database Schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    username TEXT NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    website TEXT,
    location TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Dream Entries Table
CREATE TABLE IF NOT EXISTS dream_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date_experienced DATE NOT NULL,
    date_recorded TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    lucidity_level INTEGER CHECK (lucidity_level IS NULL OR (lucidity_level >= 1 AND lucidity_level <= 5)),
    emotion_tags TEXT[] DEFAULT '{}',
    symbols TEXT[] DEFAULT '{}',
    sleep_quality INTEGER CHECK (sleep_quality IS NULL OR (sleep_quality >= 1 AND sleep_quality <= 10)),
    duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes >= 0),
    is_lucid BOOLEAN DEFAULT FALSE,
    privacy_level TEXT CHECK (privacy_level IN ('public', 'friends', 'private')) DEFAULT 'private',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Dream Tags Table
CREATE TABLE IF NOT EXISTS dream_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tag_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(user_id, tag_name)
);

-- Dream Comments Table
CREATE TABLE IF NOT EXISTS dream_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dream_id UUID NOT NULL REFERENCES dream_entries(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_id UUID REFERENCES dream_comments(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Dream Reactions Table
CREATE TABLE IF NOT EXISTS dream_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dream_id UUID NOT NULL REFERENCES dream_entries(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reaction_type TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(dream_id, user_id, reaction_type)
);

-- Sleep Logs Table
CREATE TABLE IF NOT EXISTS sleep_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    sleep_date DATE NOT NULL,
    duration_hours DECIMAL(3,1) CHECK (duration_hours >= 0 AND duration_hours <= 24),
    deep_sleep_percentage INTEGER CHECK (deep_sleep_percentage IS NULL OR (deep_sleep_percentage >= 0 AND deep_sleep_percentage <= 100)),
    rem_sleep_percentage INTEGER CHECK (rem_sleep_percentage IS NULL OR (rem_sleep_percentage >= 0 AND rem_sleep_percentage <= 100)),
    awake_count INTEGER CHECK (awake_count IS NULL OR awake_count >= 0),
    quality_rating INTEGER CHECK (quality_rating IS NULL OR (quality_rating >= 1 AND quality_rating <= 5)),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(user_id, sleep_date)
);

-- Project Memories Table
CREATE TABLE IF NOT EXISTS project_memories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT CHECK (status IN ('idea', 'planning', 'in_progress', 'completed', 'archived')) DEFAULT 'idea',
    tags TEXT[] DEFAULT '{}',
    related_dreams UUID[] DEFAULT '{}',
    progress_notes TEXT,
    resources TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- User Preferences Table (for privacy settings, successor nominations, etc.)
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    -- Privacy settings for different modules
    dream_journal_privacy TEXT CHECK (dream_journal_privacy IN ('Private', 'AI Only', 'Matched Only', 'Public')) DEFAULT 'Private',
    memory_bank_privacy TEXT CHECK (memory_bank_privacy IN ('Private', 'AI Only', 'Matched Only', 'Public')) DEFAULT 'Private',
    insights_analysis_privacy TEXT CHECK (insights_analysis_privacy IN ('Private', 'AI Only', 'Matched Only', 'Public')) DEFAULT 'Private',
    dream_sharing_privacy TEXT CHECK (dream_sharing_privacy IN ('Private', 'AI Only', 'Matched Only', 'Public')) DEFAULT 'Private',
    legacy_agent_access TEXT CHECK (legacy_agent_access IN ('Private', 'AI Only', 'Matched Only', 'Public')) DEFAULT 'Private',
    -- Successor nomination
    successor_id UUID REFERENCES auth.users(id),
    successor_name TEXT,
    successor_email TEXT,
    successor_notified BOOLEAN DEFAULT FALSE,
    -- Legacy Agent permissions
    can_access_dreams BOOLEAN DEFAULT TRUE,
    can_access_memories BOOLEAN DEFAULT TRUE,
    can_access_insights BOOLEAN DEFAULT TRUE,
    can_access_stats BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(user_id)
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for user_profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Create policies for dream_entries
DROP POLICY IF EXISTS "Users can view their own dreams" ON dream_entries;
CREATE POLICY "Users can view their own dreams" ON dream_entries
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view public dreams" ON dream_entries;
CREATE POLICY "Users can view public dreams" ON dream_entries
    FOR SELECT USING (privacy_level = 'public');

DROP POLICY IF EXISTS "Users can insert their own dreams" ON dream_entries;
CREATE POLICY "Users can insert their own dreams" ON dream_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own dreams" ON dream_entries;
CREATE POLICY "Users can update their own dreams" ON dream_entries
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own dreams" ON dream_entries;
CREATE POLICY "Users can delete their own dreams" ON dream_entries
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for dream_tags
DROP POLICY IF EXISTS "Users can manage their own dream tags" ON dream_tags;
CREATE POLICY "Users can manage their own dream tags" ON dream_tags
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for dream_comments
DROP POLICY IF EXISTS "Users can manage their own dream comments" ON dream_comments;
CREATE POLICY "Users can manage their own dream comments" ON dream_comments
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for dream_reactions
DROP POLICY IF EXISTS "Users can manage their own dream reactions" ON dream_reactions;
CREATE POLICY "Users can manage their own dream reactions" ON dream_reactions
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for sleep_logs
DROP POLICY IF EXISTS "Users can manage their own sleep logs" ON sleep_logs;
CREATE POLICY "Users can manage their own sleep logs" ON sleep_logs
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for project_memories
DROP POLICY IF EXISTS "Users can manage their own project memories" ON project_memories;
CREATE POLICY "Users can manage their own project memories" ON project_memories
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for user_preferences
DROP POLICY IF EXISTS "Users can manage their own preferences" ON user_preferences;
CREATE POLICY "Users can manage their own preferences" ON user_preferences
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_dream_entries_user_id ON dream_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_dream_entries_created_at ON dream_entries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dream_entries_privacy ON dream_entries(privacy_level);
CREATE INDEX IF NOT EXISTS idx_dream_emotion_tags ON dream_entries USING GIN (emotion_tags);
CREATE INDEX IF NOT EXISTS idx_dream_symbols ON dream_entries USING GIN (symbols);
CREATE INDEX IF NOT EXISTS idx_project_memories_user_id ON project_memories(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- Create a function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timez('utc', now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
DO $$
DECLARE
    tables TEXT[] := ARRAY['user_profiles', 'dream_entries', 'dream_tags', 'dream_comments', 'dream_reactions', 'sleep_logs', 'project_memories', 'user_preferences'];
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY tables LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS update_%s_updated_at ON %s;
             CREATE TRIGGER update_%s_updated_at
             BEFORE UPDATE ON %s
             FOR EACH ROW
             EXECUTE FUNCTION update_updated_at_column();',
            table_name, table_name, table_name, table_name
        );
    END LOOP;
END $$;

-- Comment the migration
COMMENT ON DATABASE current_database IS 'DreamAura application database schema';
COMMENT ON TABLE user_profiles IS 'User profile information linked to auth.users';
COMMENT ON TABLE dream_entries IS 'User dream journal entries';
COMMENT ON TABLE dream_tags IS 'User-defined tags for dreams';
COMMENT ON TABLE dream_comments IS 'Comments on dreams';
COMMENT ON TABLE dream_reactions IS 'Reactions/likes on dreams';
COMMENT ON TABLE sleep_logs IS 'Sleep tracking data';
COMMENT ON TABLE project_memories IS 'User projects and goals';
COMMENT ON TABLE user_preferences IS 'User privacy settings and preferences';