'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { DreamEntry, DreamEntryInsert } from '@/types/schema';

// Custom hook for dream-related operations
export const useDream = () => {
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Fetch current user ID
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        fetchDreams();
      }
    };

    getUser();
  }, []);

  // Fetch dreams for current user
  const fetchDreams = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('dream_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date_recorded', { ascending: false });

      if (error) throw error;
      setDreams(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setDreams([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Add a new dream
  const addDream = useCallback(async (dreamData: DreamEntryInsert) => {
    if (!userId) throw new Error('User not authenticated');

    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('dream_entries')
        .insert([{ ...dreamData, user_id: userId }])
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setDreams(prev => [data!, ...prev]);

      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Update an existing dream
  const updateDream = useCallback(async (id: string, updates: Partial<DreamEntry>) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('dream_entries')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setDreams(prev =>
        prev.map(dream => (dream.id === id ? { ...dream, ...data } : dream))
      );

      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete a dream
  const deleteDream = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase
        .from('dream_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setDreams(prev => prev.filter(dream => dream.id !== id));

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    dreams,
    loading,
    error,
    refetch: fetchDreams,
    addDream,
    updateDream,
    deleteDream,
  };
};

// Hook for authentication status
export const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
};