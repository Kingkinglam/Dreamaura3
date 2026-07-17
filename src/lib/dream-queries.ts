// Dream-related database queries
import { supabase } from '@/lib/supabase'
import type { DreamEntry, DreamEntryInsert, DreamEntryUpdate } from '@/types/schema'
import { useState, useEffect } from 'react'

/**
 * Fetch all dreams for the current authenticated user
 */
export const fetchUserDreams = async (): Promise<DreamEntry[]> => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('User not authenticated')

  const { data, error } = await supabase
    .from('dream_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('date_recorded', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * Hook to fetch and manage user's dreams with loading and error states
 */
export const useUserDreams = () => {
  const [dreams, setDreams] = useState<DreamEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDreams = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchUserDreams()
        setDreams(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
        setDreams([])
      } finally {
        setLoading(false)
      }
    }

    fetchDreams()

    // Optional: Set up real-time subscription for live updates
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const channel = supabase
          .channel('dream-changes')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'dream_entries' },
            (payload) => {
              if (payload.new && (payload.new as DreamEntry).user_id === user.id) {
                fetchDreams()
              }
            }
          )
          .subscribe()

        return () => {
          supabase.removeChannel(channel)
        }
      }
    })()
  }, [])

  return { dreams, loading, error }
}

/**
 * Create a new dream entry
 */
export const createDreamEntry = async (dreamData: DreamEntryInsert): Promise<DreamEntry> => {
  const { data, error } = await supabase
    .from('dream_entries')
    .insert([dreamData])
    .select()
  .single()

  if (error) throw error
  return data
}

/**
 * Update an existing dream entry
 */
export const updateDreamEntry = async (id: string, dreamData: DreamEntryUpdate): Promise<DreamEntry> => {
  const { data, error } = await supabase
    .from('dream_entries')
    .update({ ...dreamData, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
  .single()

  if (error) throw error
  return data
}

/**
 * Delete a dream entry
 */
export const deleteDreamEntry = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('dream_entries')
    .delete()
    .eq('id', id)

  if (error) throw error
}

/**
 * Get a single dream by ID
 */
export const getDreamById = async (id: string): Promise<DreamEntry | null> => {
  const { data, error } = await supabase
    .from('dream_entries')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data || null
}