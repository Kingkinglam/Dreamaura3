// app/matching/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/supabase';
import type { DreamEntry } from '@/types/schema';
import { findCompatibleSuccessors } from '@/lib/ai/matcher';

export default function MatchingPage() {
  const [matches, setMatches] = useState<Array<{
    id: string;
    name: string;
    similarity: number;
    resonanceReport: {
      whyMatched: string[];
      alignmentAreas: string[];
      suggestedProject: string;
    }
  }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMatches = async () => {
      try {
        // Get current user
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          setError('Please log in to see your matches');
          setLoading(false);
          return;
        }

        // In a real app, we'd fetch the user's dream entries from the database
        // For demo, we'll use mock data
        const mockUserDreams: DreamEntry[] = [
          {
            id: 'dream-demo-1',
            user_id: currentUser.id,
            title: 'Exploring ancient ruins',
            content: 'Discovering a hidden temple with glowing hieroglyphs',
            date_experienced: '2024-01-10',
            date_recorded: '2024-01-11T07:30:00Z',
            lucidity_level: 3,
            emotion_tags: ['wonder', 'curiosity', 'excitement'],
            symbols: ['ruins', 'temple', 'hieroglyphs', 'light'],
            sleep_quality: 7,
            duration_minutes: 22,
            is_lucid: false,
            privacy_level: 'private',
            created_at: '2024-01-11T07:30:00Z',
            updated_at: '2024-01-11T07:30:00Z'
          },
          {
            id: 'dream-demo-2',
            user_id: currentUser.id,
            title: 'Ocean voyage',
            content: 'Sailing on a crystal-clear sea under a star-filled sky',
            date_experienced: '2024-01-08',
            date_recorded: '2024-01-09T06:15:00Z',
            lucidity_level: 4,
            emotion_tags: ['peace', 'freedom', 'awe'],
            symbols: ['ocean', 'stars', 'sailboat', 'sky'],
            sleep_quality: 8,
            duration_minutes: 18,
            is_lucid: true,
            privacy_level: 'private',
            created_at: '2024-01-09T06:15:00Z',
            updated_at: '2024-01-09T06:15:00Z'
          }
        ];

        // Find matches
        const results = await findCompatibleSuccessors(mockUserDreams, currentUser.id);
        setMatches(results);
      } catch (err) {
        console.error('Error fetching matches:', err);
        setError('Failed to load matches. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <span className="text-gray-600">Finding your dream matches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-6 max-w-xl w-full">
          <h3 className="text-lg font-medium mb-2">Error Loading Matches</h3>
          <p>{error}</p>
          <div className="mt-4">
            <Link href="/" className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="text-center">
          <h3 className="text-xl font-medium mb-4">No Matches Found</h3>
          <p className="text-gray-600 mb-6">
            We couldn't find compatible dream partners at this time. Try recording more dreams to improve your dream aura profile!
          </p>
          <Link href="/journal" className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Record a Dream
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Your Dream Matches
          </h1>
          <p className="mt-2 text-gray-600">
            Discover people whose dream patterns resonate with yours for meaningful connections
          </p>
        </header>

        <div className="space-y-6">
          {matches.map(match => (
            <div
              key={match.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-lg font-bold">
                    {match.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900">{match.name}</h2>
                    <div className="flex items-center mt-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {match.similarity >= 0.8 ? 'High Match' : match.similarity >= 0.6 ? 'Good Match' : 'Moderate Match'}
                      </span>
                      <span className="ml-2 text-xs text-gray-500">
                        {Math.round(match.similarity * 100)}% compatibility
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="border-t pt-4">
                    <h3 className="font-medium text-gray-900 mb-2">Resonance Report</h3>

                    <div className="space-y-2">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Why You Matched:</p>
                        <ul className="list-disc list-inside text-sm text-gray-600 mt-1 pl-2">
                          {match.resonanceReport.whyMatched.map((reason, index) => (
                            <li key={index}>{reason}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700">Alignment Areas:</p>
                        <ul className="list-disc list-inside text-sm text-gray-600 mt-1 pl-2">
                          {match.resonanceReport.alignmentAreas.map((area, index) => (
                            <li key={index}>{area}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700">Suggested Starter Project:</p>
                        <p className="mt-1 text-sm text-gray-600 italic">
                          "{match.resonanceReport.suggestedProject}"
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex justify-end">
                      <Link
                        href={`/profile/${match.id}`}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center text-gray-500">
          <p>
            <Link href="/" className="text-blue-600 hover:underline">
              ← Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}