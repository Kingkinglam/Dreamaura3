// Supabase client configuration
import { createClient } from '@supabase/supabase-js'

// Use environment variables with fallback for build time
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xyzcompany.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
  
// ADD THESE LINES FOR DEBUGGING
console.log('🔥 Supabase URL being used:', supabaseUrl)
console.log('🔥 Supabase Key present:', !!supabaseAnonKey)
console.log('🔥 Supabase Key prefix:', supabaseAnonKey?.substring(0, 20))
// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper function to get current user session
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw error
  return user
}

// Helper function to sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Type definitions for our database (imported from schema)
export type { Database } from '@/types/schema'