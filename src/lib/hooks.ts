// Custom hooks for dream-related functionality
'use client';

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import {
  fetchUserDreams,
  createDreamEntry,
  updateDreamEntry,
  deleteDreamEntry,
  getDreamById
} from './dream-queries'
import type { DreamEntry, DreamEntryInsert, DreamEntryUpdate } from '@/types/schema'

/**
 * Hook to manage user's dreams
 */
export const useDreams = () => {
  const [dreams, setDreams] = useState<DreamEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<Error | null>(null)

  // Fetch all dreams for the current user
  const loadDreams = useCallback(async () => {
    try {
      setLoading(true)
      const userDreams = await fetchUserDreams()
      setDreams(userDreams)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load dreams'))
    } finally {
      setLoading(false)
    }
  }, [])

  // Create a new dream
  const addDream = async (dreamData: DreamEntryInsert) => {
    try {
      const newDream = await createDreamEntry(dreamData)
      setDreams(prev => [newDream, ...prev])
      return newDream
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create dream')
    }
  }

  // Update an existing dream
  const updateDream = async (dreamId: string, dreamData: DreamEntryUpdate) => {
    try {
      const updatedDream = await updateDreamEntry(dreamId, dreamData)
      setDreams(prev => prev.map(dream => dream.id === dreamId ? updatedDream : dream))
      return updatedDream
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update dream')
    }
  }

  // Delete a dream
  const removeDream = async (dreamId: string) => {
    try {
      await deleteDreamEntry(dreamId)
      setDreams(prev => prev.filter(dream => dream.id !== dreamId))
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to delete dream')
    }
  }

  // Fetch a single dream
  const fetchDream = async (dreamId: string) => {
    try {
      return await getDreamById(dreamId)
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch dream')
    }
  }

  // Load dreams on initial mount
  useEffect(() => {
    loadDreams()
  }, [loadDreams])

  return {
    dreams,
    loading,
    error,
    refetch: loadDreams,
    addDream,
    updateDream,
    removeDream,
    fetchDream
  }
}

/**
 * Hook to check authentication status
 */
export const useAuth = () => {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user ?? null)
      } catch (err) {
        console.error('Error getting session:', err)
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return { user, loading }
}