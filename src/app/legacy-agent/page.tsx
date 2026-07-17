// app/legacy-agent/page.tsx
'use client';

import { useState } from 'react';
import { getCurrentUser } from '@/lib/supabase';
import { LegacyAgent } from '@/lib/ai/legacy-bot';

export default function LegacyAgentPage() {
  const [messages, setMessages] = useState<Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    type: 'fact' | 'inference' | 'no-data';
  }>>([]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMessage: {
      id: string;
      role: 'user' | 'assistant';
      content: string;
      type: 'fact' | 'inference' | 'no-data'
    } = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: input,
      type: 'fact' // User messages are always facts
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      // Get current user
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        throw new Error('Please log in to use the Legacy Agent');
      }

      // Initialize or get conversation ID
      let convId = conversationId;
      if (!convId) {
        // In a real app, we'd create a conversation record in the database
        convId = `conv-${Date.now()}`;
        setConversationId(convId);
      }

      // Create bot instance
      const bot = new LegacyAgent(currentUser.id);

      // Get response from bot
      const response = await bot.query(input);

      // Add assistant message
      const assistantMessage: {
        id: string;
        role: 'user' | 'assistant';
        content: string;
        type: 'fact' | 'inference' | 'no-data'
      } = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: response.text,
        type: response.type
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Error in legacy agent chat:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Clear conversation
  const clearConversation = () => {
    setMessages([]);
    setConversationId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Legacy Agent Chat
          </h1>
          <p className="mt-2 text-gray-600">
            Ask questions about the dreamer's life, dreams, and projects. The AI will only respond based on verified data.
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
            {error}
          </div>
        )}

        <div className="h-[70vh] max-h-[70vh] overflow-y-auto mb-6 bg-white rounded-lg shadow-md p-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Start a conversation by asking a question about the dreamer's life, dreams, or projects.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div key={msg.id} className="flex flex-col mb-4 last:mb-0">
                  <div className="flex items-start space-x-3 max-w-xl">
                    {/* Avatar */}
                    <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center">
                      {msg.role === 'user' ? (
                        <span className="text-white bg-blue-600 text-sm font-medium">
                          U
                        </span>
                      ) : (
                        <span className="text-white bg-purple-600 text-sm font-medium">
                          A
                        </span>
                      )}
                    </div>

                    {/* Message content */}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start space-x-2">
                        <span className="font-medium text-gray-900">
                          {msg.role === 'user' ? 'You' : 'Legacy Agent'}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                          {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <div
                        className={`px-4 py-3 rounded-lg max-w-prose break-words ${
                          msg.type === 'fact'
                            ? 'bg-green-50 border-l-4 border-green-500 text-green-800'
                            : msg.type === 'inference'
                              ? 'bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800'
                              : 'bg-gray-50 border-l-4 border-gray-500 text-gray-800 italic'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  </div>

                  {/* Optionally show sources for factual responses */}
                  {msg.type === 'fact' && msg.role === 'assistant' && (
                    <div className="ml-10 mt-1 text-xs text-green-600">
                      <em>Source: Directly from dream/project data</em>
                    </div>
                  )}
                  {msg.type === 'inference' && msg.role === 'assistant' && (
                    <div className="ml-10 mt-1 text-xs text-yellow-600">
                      <em>Source: Reasonable inference from available data</em>
                    </div>
                  )}
                  {msg.type === 'no-data' && msg.role === 'assistant' && (
                    <div className="ml-10 mt-1 text-xs text-gray-500 italic">
                      <em>Source: No relevant data available</em>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <form onSubmit={handleSubmit} className="flex-1 space-x-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about the dreamer's life, dreams, or projects..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
          </form>
          <button
            onClick={clearConversation}
            className="px-4 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            New Chat
          </button>
        </div>
      </div>
    </div>
  );
}