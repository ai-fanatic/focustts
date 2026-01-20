'use client';

import { useEffect, useState } from 'react';
import { getHistory, clearHistory, AudioMetadata } from '@/lib/audio-utils';
import { logger } from '@/lib/logger';

export function HistoryPage() {
  const [history, setHistory] = useState<AudioMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    try {
      setLoading(true);
      const items = getHistory();
      setHistory(items);
      logger.info('History loaded', { count: items.length });
    } catch (error) {
      logger.error('Failed to load history', { error });
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all history? This action cannot be undone.'
      )
    ) {
      try {
        clearHistory();
        setHistory([]);
        logger.info('History cleared');
      } catch (error) {
        logger.error('Failed to clear history', { error });
      }
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4 flex items-center justify-center">
        <div className="text-slate-600">Loading history...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Generation History
          </h1>
          <p className="text-slate-600">
            View your recent text-to-speech generations
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600 text-lg mb-4">
                No history yet
              </p>
              <p className="text-slate-500">
                Generate your first speech to see it here
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {history.length} {history.length === 1 ? 'item' : 'items'}
                </h2>
                <button
                  onClick={handleClearHistory}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Clear History
                </button>
              </div>

              <div className="space-y-4">
                {history.map((item, index) => (
                  <div
                    key={index}
                    className="border-2 border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-slate-900 font-medium line-clamp-2">
                          {item.text}
                        </p>
                        <div className="flex gap-4 text-sm text-slate-600 mt-2">
                          <span>Voice: {item.voice}</span>
                          <span>Rate: {item.rate.toFixed(1)}x</span>
                          <span>{formatDate(item.timestamp)}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 ml-4">
                        {item.text.length} chars
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
