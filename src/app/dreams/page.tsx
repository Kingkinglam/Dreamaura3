'use client';

import { useDream } from '@/lib/hooks/dream-hooks';
import Link from 'next/link';

export default function DreamsPage() {
  const { dreams, loading, error, refetch } = useDream();

  if (loading) {
    return <div className="flex min-h-[20vh] items-center justify-center">Loading dreams...</div>;
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border-l-4 border-red-500 text-red-700">
        <p>Error loading dreams: {error}</p>
        <button
          onClick={() => refetch()}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (dreams.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-4">No dreams recorded yet</h2>
        <p className="text-gray-600 mb-6">
          Start your dream journal by recording your first dream!
        </p>
        <Link
          href="/journal"
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
        >
          Record Your First Dream
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Your Dream Journal
        </h1>

        <div className="mb-6 flex justify-between items-center">
          <Link
            href="/journal"
            className="bg-blue-600 text-white px-5 py-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            + New Dream Entry
          </Link>

          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
          >
            Refresh
          </button>
        </div>

        <div className="space-y-4">
          {dreams.map((dream) => (
            <div
              key={dream.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{dream.title}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      dream.privacy_level === 'public'
                        ? 'bg-green-100 text-green-800'
                        : dream.privacy_level === 'friends'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {dream.privacy_level.charAt(0).toUpperCase() + dream.privacy_level.slice(1)}
                  </span>
                </div>

                <p className="text-gray-600 mb-2 line-clamp-2">
                  {dream.content.substring(0, 100)}{dream.content.length > 100 ? '...' : ''}
                </p>

                <div className="flex flex-wrap gap-2 text-xs mb-2">
                  {dream.emotion_tags.map((emotion) => (
                    <span
                      key={`emotion-${emotion}`}
                      className="bg-blue-50 px-2 py-1 rounded text-blue-800"
                    >
                      #{emotion}
                    </span>
                  ))}
                  {dream.symbols.map((symbol) => (
                    <span
                      key={`symbol-${symbol}`}
                      className="bg-purple-50 px-2 py-1 rounded text-purple-800"
                    >
                      {symbol}
                    </span>
                  ))}
                </div>

                <div className="text-sm text-gray-500">
                  <span className="mr-4">
                    📅 {new Date(dream.date_experienced).toLocaleDateString()}
                  </span>
                  <span>
                    ⏰ {dream.lucidity_level !== null
                      ? `Lucid Level: ${dream.lucidity_level}/5`
                      : 'Not Lucid'}
                  </span>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-gray-200 flex justify-end space-x-2">
                <button
                  onClick={() => {
                    // In a real app, this would navigate to an edit page
                    alert(`Edit dream: ${dream.title}`);
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this dream?')) {
                      // In a real app, this would call the delete function
                      alert(`Delete dream: ${dream.title}`);
                    }
                  }}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}