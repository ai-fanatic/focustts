/**
 * Application configuration
 */

export const config = {
  // API Configuration
  api: {
    tts: '/api/tts',
    voices: '/api/voices',
  },

  // Input constraints
  constraints: {
    maxInputLength: parseInt(
      process.env.NEXT_PUBLIC_MAX_INPUT_LENGTH || '8000',
      10
    ),
    minInputLength: 1,
  },

  // Audio playback
  audio: {
    minRate: 0.5,
    maxRate: 1.5,
    defaultRate: 1.0,
    format: 'mp3',
  },

  // Rate limiting
  rateLimit: {
    requestsPerMinute: parseInt(
      process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '10',
      10
    ),
  },

  // UI
  ui: {
    maxHistoryItems: 50,
    debounceMs: 300,
  },

  // OpenTTS backend
  backend: {
    baseUrl:
      typeof window === 'undefined'
        ? process.env.OPENTTS_API_BASE_URL
        : process.env.NEXT_PUBLIC_OPENTTS_API_BASE_URL,
  },

  // Timeouts
  timeouts: {
    apiRequest: 30000,
    voicesFetch: 10000,
  },
};

export type Config = typeof config;
