'use client';

import { config } from '@/lib/config';

export function SettingsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Settings & Configuration
          </h1>
          <p className="text-slate-600">
            Application configuration and limits
          </p>
        </div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* Input Constraints */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-indigo-600">📝</span>
              Input Constraints
            </h2>
            <div className="space-y-4">
              <div className="border-l-4 border-indigo-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Maximum Input Length
                </p>
                <p className="text-2xl font-bold text-indigo-600 mt-1">
                  {config.constraints.maxInputLength.toLocaleString()} characters
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  The maximum length of text that can be converted to speech in a single request.
                </p>
              </div>
            </div>
          </div>

          {/* Audio Settings */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-purple-600">🔊</span>
              Audio Settings
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="border-l-4 border-purple-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Minimum Playback Rate
                </p>
                <p className="text-2xl font-bold text-purple-600 mt-1">
                  {config.audio.minRate}x
                </p>
              </div>
              <div className="border-l-4 border-purple-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Maximum Playback Rate
                </p>
                <p className="text-2xl font-bold text-purple-600 mt-1">
                  {config.audio.maxRate}x
                </p>
              </div>
              <div className="border-l-4 border-purple-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Default Playback Rate
                </p>
                <p className="text-2xl font-bold text-purple-600 mt-1">
                  {config.audio.defaultRate}x
                </p>
              </div>
              <div className="border-l-4 border-purple-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Audio Format
                </p>
                <p className="text-2xl font-bold text-purple-600 mt-1">
                  {config.audio.format.toUpperCase()}
                </p>
              </div>
            </div>
          </div>

          {/* Rate Limiting */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-green-600">⚡</span>
              Rate Limiting
            </h2>
            <div className="border-l-4 border-green-600 pl-4 py-2">
              <p className="text-sm font-medium text-slate-700">
                Requests Per Minute
              </p>
              <p className="text-2xl font-bold text-green-600 mt-1">
                {config.rateLimit.requestsPerMinute} requests/minute
              </p>
              <p className="text-sm text-slate-600 mt-2">
                Each IP address is limited to this many text-to-speech requests per minute.
              </p>
            </div>
          </div>

          {/* History */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-pink-600">📚</span>
              History Settings
            </h2>
            <div className="border-l-4 border-pink-600 pl-4 py-2">
              <p className="text-sm font-medium text-slate-700">
                Maximum History Items
              </p>
              <p className="text-2xl font-bold text-pink-600 mt-1">
                {config.ui.maxHistoryItems} items
              </p>
              <p className="text-sm text-slate-600 mt-2">
                The generation history is stored locally in your browser and keeps the most recent items.
              </p>
            </div>
          </div>

          {/* Backend Configuration */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-orange-600">🔌</span>
              Backend Configuration
            </h2>
            <div className="border-l-4 border-orange-600 pl-4 py-2">
              <p className="text-sm font-medium text-slate-700">
                OpenTTS API Base URL
              </p>
              <p className="text-lg font-mono bg-slate-100 text-slate-900 mt-2 p-3 rounded break-all">
                {config.backend.baseUrl || 'Not configured'}
              </p>
              <p className="text-sm text-slate-600 mt-2">
                The backend URL used for text-to-speech generation. This is configured via environment variables.
              </p>
            </div>
          </div>

          {/* API Timeouts */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-blue-600">⏱️</span>
              API Timeouts
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="border-l-4 border-blue-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  API Request Timeout
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {(config.timeouts.apiRequest / 1000).toFixed(0)}s
                </p>
              </div>
              <div className="border-l-4 border-blue-600 pl-4 py-2">
                <p className="text-sm font-medium text-slate-700">
                  Voices Fetch Timeout
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {(config.timeouts.voicesFetch / 1000).toFixed(0)}s
                </p>
              </div>
            </div>
          </div>

          {/* Information */}
          <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-6">
            <h3 className="text-lg font-bold text-blue-900 mb-2">ℹ️ About FocusTTS</h3>
            <p className="text-blue-800 text-sm">
              FocusTTS is a modern web application for converting text to speech. All configuration is done via environment variables
              for security and flexibility. Your generation history is stored locally in your browser using localStorage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
