// DreamAura Database Schema Types
// This file contains TypeScript interfaces and types for the Supabase database schema

// Database type for Supabase
export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: UserProfile
        Insert: UserProfileInsert
        Update: UserProfileUpdate
      }
      dream_entries: {
        Row: DreamEntry
        Insert: DreamEntryInsert
        Update: DreamEntryUpdate
      }
      dream_tags: {
        Row: DreamTag
        Insert: DreamTagInsert
        Update: DreamTagUpdate
      }
      dream_comments: {
        Row: DreamComment
        Insert: DreamCommentInsert
        Update: DreamCommentUpdate
      }
      dream_reactions: {
        Row: DreamReaction
        Insert: DreamReactionInsert
        Update: DreamReactionUpdate
      }
      sleep_logs: {
        Row: SleepLog
        Insert: SleepLogInsert
        Update: SleepLogUpdate
      }
      project_memories: {
        Row: ProjectMemory
        Insert: ProjectMemoryInsert
        Update: ProjectMemoryUpdate
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// User Profile
export interface UserProfile {
  id: string; // References auth.users.id
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  website: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileInsert {
  id: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
}

export interface UserProfileUpdate {
  username?: string;
  full_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  updated_at?: string;
}

// Dream Entry
export interface DreamEntry {
  id: string;
  user_id: string; // References auth.users.id
  title: string;
  content: string;
  date_experienced: string; // Date when dream occurred (ISO string)
  date_recorded: string; // When logged (ISO string)
  lucidity_level: number | null; // 1-5 scale (1=not lucid, 5=fully lucid)
  emotion_tags: string[]; // Array of emotion tags (e.g., ['joy', 'fear', 'confusion'])
  symbols: string[]; // Array of dream symbols/themes
  sleep_quality: number | null; // 1-10 scale
  duration_minutes: number | null; // Estimated dream duration
  is_lucid: boolean;
  privacy_level: 'public' | 'friends' | 'private';
  created_at: string;
  updated_at: string;
}

export interface DreamEntryInsert {
  user_id: string;
  title: string;
  content: string;
  date_experienced: string;
  date_recorded?: string;
  lucidity_level?: number | null;
  emotion_tags?: string[];
  symbols?: string[];
  sleep_quality?: number | null;
  duration_minutes?: number | null;
  is_lucid?: boolean;
  privacy_level?: 'public' | 'friends' | 'private';
}

export interface DreamEntryUpdate {
  title?: string;
  content?: string;
  date_experienced?: string;
  date_recorded?: string;
  lucidity_level?: number | null;
  emotion_tags?: string[];
  symbols?: string[];
  sleep_quality?: number | null;
  duration_minutes?: number | null;
  is_lucid?: boolean;
  privacy_level?: 'public' | 'friends' | 'private';
  updated_at?: string;
}

// Dream Tags/Categories
export interface DreamTag {
  id: string;
  name: string;
  description: string | null;
  color: string; // Hex color code
  created_by: string; // References auth.users.id
  created_at: string;
  usage_count: number; // Number of dreams using this tag
}

// Project Memory
export interface ProjectMemory {
  id: string;
  user_id: string; // References auth.users.id
  title: string;
  content: string;
  category: string; // e.g., 'goals', 'values', 'life_lessons', 'wishes'
  tags: string[]; // Array of tags for categorization
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectMemoryInsert {
  user_id: string;
  title: string;
  content: string;
  category: string;
  tags?: string[];
  is_public?: boolean;
}

export interface ProjectMemoryUpdate {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  is_public?: boolean;
  updated_at?: string;
}

export interface DreamTagInsert {
  name: string;
  description?: string | null;
  color: string; // Hex color code
  created_by: string; // References auth.users.id
}

export interface DreamTagUpdate {
  name?: string;
  description?: string | null;
  color?: string;
  usage_count?: number;
}

// Dream Comments (for social features)
export interface DreamComment {
  id: string;
  dream_id: string; // References dream_entries.id
  user_id: string; // References auth.users.id
  content: string;
  parent_id: string | null; // For nested comments/replies
  created_at: string;
  updated_at: string;
}

export interface DreamCommentInsert {
  dream_id: string; // References dream_entries.id
  user_id: string; // References auth.users.id
  content: string;
  parent_id?: string | null; // For nested comments/replies
}

export interface DreamCommentUpdate {
  content?: string;
  updated_at?: string;
}

// Dream Likes/Reactions
export interface DreamReaction {
  id: string;
  dream_id: string; // References dream_entries.id
  user_id: string; // References auth.users.id
  reaction_type: string; // e.g., 'heart', 'mind-blown', 'relatable'
  created_at: string;
}

export interface DreamReactionInsert {
  dream_id: string; // References dream_entries.id
  user_id: string; // References auth.users.id
  reaction_type: string; // e.g., 'heart', 'mind-blown', 'relatable'
}

export interface DreamReactionUpdate {
  reaction_type?: string;
}

// Sleep Tracking
export interface SleepLog {
  id: string;
  user_id: string; // References auth.users.id
  sleep_start: string; // ISO string
  sleep_end: string; // ISO string
  duration_hours: number;
  sleep_quality: number | null; // 1-10 scale
  deep_sleep_percentage: number | null;
  rem_sleep_percentage: number | null;
  awake_count: number | null;
  created_at: string;
  updated_at: string;
}

export interface SleepLogInsert {
  user_id: string; // References auth.users.id
  sleep_start: string; // ISO string
  sleep_end: string; // ISO string
  duration_hours: number;
  sleep_quality?: number | null; // 1-10 scale
  deep_sleep_percentage?: number | null;
  rem_sleep_percentage?: number | null;
  awake_count?: number | null;
}

export interface SleepLogUpdate {
  sleep_start?: string;
  sleep_end?: string;
  duration_hours?: number;
  sleep_quality?: number | null;
  deep_sleep_percentage?: number | null;
  rem_sleep_percentage?: number | null;
  awake_count?: number | null;
  updated_at?: string;
}

// Project Memories
export interface ProjectMemory {
  id: string;
  user_id: string; // References auth.users.id
  title: string;
  description: string;
  status: 'idea' | 'planning' | 'in_progress' | 'completed' | 'archived';
  tags: string[]; // Array of tags related to the project
  related_dreams: string[]; // Array of dream IDs that inspired this project
  progress_notes: string; // Notes on progress made
  resources: string; // Links or references to resources
  created_at: string;
  updated_at: string;
}

export interface ProjectMemoryInsert {
  user_id: string; // References auth.users.id
  title: string;
  description: string;
  status?: 'idea' | 'planning' | 'in_progress' | 'completed' | 'archived';
  tags?: string[];
  related_dreams?: string[];
  progress_notes?: string;
  resources?: string;
}

export interface ProjectMemoryUpdate {
  title?: string;
  description?: string;
  status?: 'idea' | 'planning' | 'in_progress' | 'completed' | 'archived';
  tags?: string[];
  related_dreams?: string[];
  progress_notes?: string;
  resources?: string;
  updated_at?: string;
}