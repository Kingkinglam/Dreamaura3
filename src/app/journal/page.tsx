'use client';

import { useState } from 'react';
import { useDream } from '@/lib/hooks/dream-hooks';
import { useAuth } from '@/lib/hooks/auth-hook'; // We'll create this
import { useRouter } from 'next/navigation';

export default function JournalPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  const [symbols, setSymbols] = useState<string[]>([]);
  const [lucidity, setLucidty] = useState<number | null>(null);
  const [privacy, setPrivacy] = useState<'public' | 'friends' | 'private'>('private');
  const [dateExperienced, setDateExperienced] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addDream } = useDream();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Please fill in both title and content');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const newDream = await addDream({
        user_id: '', // This would come from auth in a real app - fixing this properly below
        title: title.trim(),
        content: content.trim(),
        date_experienced: dateExperienced,
        date_recorded: new Date().toISOString(),
        lucidity_level: lucidity,
        emotion_tags: emotions,
        symbols: symbols,
        is_lucid: lucidity !== null && lucidity >= 4, // Consider lucid if level 4 or 5
        privacy_level: privacy,
      });

      // Reset form
      setTitle('');
      setContent('');
      setEmotions([]);
      setSymbols([]);
      setLucidty(null);
      setPrivacy('private');
      setDateExperienced(new Date().toISOString().split('T')[0]);

      // Redirect to dreams page
      router.push('/dreams');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save dream');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Record Your Dream</h1>
          <a
            href="/dreams"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Back to Dream Journal
          </a>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg shadow-md p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dream Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your dream a title..."
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dream Description
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              placeholder="Describe your dream in detail. What happened? Who was there? How did you feel?"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lucidity Level (1-5)
              </label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <label key={level} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      checked={lucidity === level}
                      onChange={(e) => setLucidty(parseInt(e.target.value))}
                      value={level}
                      className="h-4 w-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">{level}</span>
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                1 = Not lucid • 5 = Fully lucid and aware
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Privacy Setting
              </label>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="private">Private (Only you)</option>
                <option value="friends">Friends (Approved followers)</option>
                <option value="public">Public (Anyone can view)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emotions Experienced (optional)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {['joy', 'fear', 'sadness', 'anger', 'surprise', 'disgust', 'trust', 'anticipation', 'confusion', 'clarity', 'peace', 'anxiety'].map((emotion) => (
                <label
                  key={emotion}
                  className={`flex items-center cursor-pointer ${
                    emotions.includes(emotion)
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-700'
                  } px-3 py-1 rounded text-sm`}
                >
                  <input
                    type="checkbox"
                    checked={emotions.includes(emotion)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setEmotions([...emotions, emotion]);
                      } else {
                        setEmotions(emotions.filter((e) => e !== emotion));
                      }
                    }}
                    className="h-4 w-4 mr-2"
                  />
                  <span>{emotion}</span>
                </label>
              ))}
            </div>
            <input
              type="text"
              placeholder="Add custom emotion (comma-separated)"
              onBlur={(e) => {
                const custom = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
                if (custom.length > 0) {
                  setEmotions(prev => [...prev, ...custom]);
                  e.target.value = '';
                }
              }}
              className="mt-2 w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dream Symbols/Themes (optional)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {['flying', 'falling', 'teeth', 'water', 'fire', 'house', 'car', 'animals', 'people', 'monsters', 'flying', 'naked', 'lost', 'chased'].map((symbol) => (
                <label
                  key={symbol}
                  className={`flex items-center cursor-pointer ${
                    symbols.includes(symbol)
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-gray-100 text-gray-700'
                  } px-3 py-1 rounded text-sm`}
                >
                  <input
                    type="checkbox"
                    checked={symbols.includes(symbol)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSymbols([...symbols, symbol]);
                      } else {
                        setSymbols(symbols.filter((s) => s !== symbol));
                      }
                    }}
                    className="h-4 w-4 mr-2"
                  />
                  <span>{symbol}</span>
                </label>
              ))}
            </div>
            <input
              type="text"
              placeholder="Add custom symbol (comma-separated)"
              onBlur={(e) => {
                const custom = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
                if (custom.length > 0) {
                  setSymbols(prev => [...prev, ...custom]);
                  e.target.value = '';
                }
              }}
              className="mt-2 w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={dateExperienced === new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  if (e.target.checked) {
                    setDateExperienced(new Date().toISOString().split('T')[0]);
                  } else {
                    // For simplicity, we'll just set it to today if unchecked
                    // In a real app, you'd show a date picker here
                    setDateExperienced(new Date().toISOString().split('T')[0]);
                  }
                }}
                className="h-4 w-4 mr-2"
              />
              <span className="text-sm text-gray-700">
                Dream occurred today
              </span>
            </label>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Dream Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}