# Database Setup Guide for DreamAura

## Prerequisites
1. A Supabase account (free tier available at https://supabase.com)
2. Node.js 18+ and npm installed

## Step-by-Step Setup

### 1. Create Supabase Project
1. Go to https://supabase.com and sign in/create account
2. Click "New Project"
3. Enter project details and create
4. Wait for provisioning (takes 1-2 minutes)

### 2. Get API Credentials
1. In your Supabase dashboard, go to Settings → API
2. Copy the:
   - Project URL
   - anon public key
3. Update `.env.local` with these values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

### 3. Set Up Database Schema
1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Copy and paste the contents of `database/migrations/001_init_schema.sql`
4. Click "Run" to execute the migration

### 4. Enable Row Level Security (RLS)
The migration script includes RLS policies, but you may need to enable them manually:
1. Go to Tables → [each table]
2. Click "Enable RLS" if not already enabled
3. Verify policies are applied

### 5. Set Up Authentication Providers (Optional)
For social login (Google, GitHub, etc.):
1. Go to Authentication → Providers
2. Enable desired providers
3. Configure OAuth credentials (for Google, you need Google Cloud credentials)

### 6. Install Dependencies & Run
```bash
npm install
npm run dev
```

## Database Schema Overview

The application uses the following tables:

- **user_profiles**: Extended user profile data
- **dream_entries**: Dream journal entries
- **dream_tags**: User-defined tags for dreams
- **dream_comments**: Comments on dreams (social features)
- **dream_reactions**: Likes/reactions on dreams
- **sleep_logs**: Sleep tracking data
- **project_memories**: Life goals, projects, and aspirations
- **user_preferences**: Privacy settings and feature toggles

## Development vs Production

- **Development**: Uses `.env.local` (never commit this file)
- **Production**: Set environment variables in your hosting platform (Vercel, Netlify, etc.)
- **Testing**: Consider using a separate Supabase project for testing

## Troubleshooting

### Common Issues:
1. "Invalid supabaseUrl" - Check your URL format in .env.local
2. "Unauthorized" - Check your anon key has correct permissions
3. "Table doesn't exist" - Run the migration SQL
4. "Policy prevents operation" - Check RLS policies in Supabase dashboard

### Getting Help:
- Supabase Docs: https://supabase.com/docs
- Join Discord: https://supabase.com/discord
- Email support: support@supabase.com