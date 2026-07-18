'use client';

import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useUserDreams, createDreamEntry } from "@/lib/dream-queries";

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [dreamText, setDreamText] = useState("");
  const [dreamTitle, setDreamTitle] = useState("");
  const { dreams, loading, error } = useUserDreams();

  // Check auth session on load
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      if (session?.user) {
        setUser(session.user);
      }
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
      });
      if (error) throw error;
      // Redirect handled by Supabase
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };

  const handleGuestSignIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      // User will be set via auth state change listener
    } catch (error) {
      console.error("Error signing in as guest:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleSubmitDream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamTitle.trim() || !dreamText.trim()) return;

    try {
      const newDream = await createDreamEntry({
        user_id: user?.id || "",
        title: dreamTitle,
        content: dreamText,
        date_experienced: new Date().toISOString().split("T")[0], // Today's date
        date_recorded: new Date().toISOString(),
        lucidity_level: null,
        emotion_tags: [],
        symbols: [],
        sleep_quality: null,
        duration_minutes: null,
        is_lucid: false,
        privacy_level: "private",
      });

      console.log("Dream created:", newDream);
      setDreamTitle("");
      setDreamText("");
      // Note: In a real app, you might want to refetch or update state optimistically
    } catch (error) {
      console.error("Error creating dream:", error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
              Welcome to DreamAura
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
              Capture, explore, and understand your dreams
            </p>
          </div>

          <div className="space-y-6">
            <button
              onClick={handleSignIn}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign in with Google
            </button>
            <button
              onClick={handleGuestSignIn}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Continue as Guest
            </button>
          </div>

          <div>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              By continuing, you agree to our{" "}
              <a href="#" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                Terms of Service
              </a>
              and{" "}
              <a href="#" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Image
                  src="/dreamaura-logo.svg"
                  alt="DreamAura Logo"
                  width={24}
                  height={24}
                  priority
                />
              </div>
              <div className="hidden md:block ml-10">
                <div className="ml-10 flex items-baseline space-x-4">
                  <a
                    href="/dreams"
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    Dreams
                  </a>
                  <a
                    href="/journal"
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    Journal
                  </a>
                  <a
                    href="/insights"
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:bg-gray-700 dark:hover:text-white"
                  >
                    Insights
                  </a>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-4">
                <div className="flex items-center">
                  {user?.user_metadata?.full_name || user?.user_metadata?.name || (user?.email ? user.email.split('@')[0] : undefined) || (user?.email === null ? 'Guest User' : 'User')} (
                  <span className="text-sm font-medium">
                    {user?.email ? user.email.split("@")[1] : ""}
                  </span>
                  )
                </div>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-2 bg-white text-sm font-medium text-gray-500 rounded-md border border-gray-200 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <div className="px-4 py-6 sm:px-0">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Welcome back, {user?.user_metadata?.full_name || user?.user_metadata?.name || (user?.email ? user.email.split('@')[0] : undefined) || (user?.email === null ? 'Guest User' : 'User')}!
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Record and explore your dreams to gain insights into your subconscious mind.
            </p>
          </div>

          {/* Dream Input Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Record a New Dream
            </h2>
            <form onSubmit={handleSubmitDream} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Dream Title
                </label>
                <input
                  type="text"
                  value={dreamTitle}
                  onChange={(e) => setDreamTitle(e.target.value)}
                  placeholder="Enter a title for your dream..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Dream Description
                </label>
                <textarea
                  value={dreamText}
                  onChange={(e) => setDreamText(e.target.value)}
                  rows={4}
                  placeholder="Describe your dream in detail..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Your dream will be private by default
                </span>
                <button
                  type="submit"
                  disabled={!(dreamTitle.trim() && dreamText.trim())}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  Save Dream
                </button>
              </div>
            </form>
          </div>

          {/* Recent Dreams */}
          {loading ? (
            <p className="text-center py-8">Loading your dreams...</p>
          ) : error ? (
            <p className="text-center text-red-500 py-8">
              Error loading dreams: {error}
            </p>
          ) : dreams.length === 0 ? (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">
              You haven't recorded any dreams yet. Start by logging your first dream above!
            </p>
          ) : (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Recent Dreams
              </h2>
              <div className="space-y-4">
                {dreams.slice(0, 3).map((dream) => (
                  <div key={dream.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900 dark:text-white">{dream.title}</h3>
                      <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full dark:bg-indigo-900 dark:text-indigo-200">
                        {new Date(dream.date_recorded).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 line-clamp-2">
                      {dream.content.substring(0, 100)}{dream.content.length > 100 ? "..." : ""}
                    </p>
                    {dream.emotion_tags && dream.emotion_tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {dream.emotion_tags.map((tag) => (
                          <span key={tag} className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {dreams.length > 3 && (
                <div className="mt-4 text-center">
                  <a
                    href="/dreams"
                    className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    View all {dreams.length} dreams →
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-sm-row sm:items-center sm:justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} DreamAura. All rights reserved.
            </span>
            <div className="mt-4 flex space-x-4 sm:mt-0">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-white">
                About
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-white">
                Privacy
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-white">
                Terms
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}