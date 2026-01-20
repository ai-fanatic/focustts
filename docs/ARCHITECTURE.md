# FocusTTS Architecture Documentation

## Overview

FocusTTS is a modern Next.js 14+ web application for text-to-speech conversion. It follows a clean, modular architecture with clear separation of concerns.

```
┌─────────────────────────────────────────────┐
│         Browser / Client                    │
│  ┌─────────────────────────────────────┐   │
│  │      React Components (TSX)        │   │
│  │  ├─ HomePage                       │   │
│  │  ├─ HistoryPage                    │   │
│  │  ├─ SettingsPage                   │   │
│  │  └─ UI Components                  │   │
│  └─────────────────────────────────────┘   │
│              ↓                              │
│  ┌─────────────────────────────────────┐   │
│  │   Client-side Utilities             │   │
│  │  ├─ audio-utils.ts                 │   │
│  │  ├─ validators.ts                  │   │
│  │  └─ logger.ts                      │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
              ↓ HTTP
┌─────────────────────────────────────────────┐
│      Next.js Server                         │
│  ┌─────────────────────────────────────┐   │
│  │     API Routes (Route Handlers)     │   │
│  │  ├─ POST /api/tts                  │   │
│  │  └─ GET /api/voices                │   │
│  └─────────────────────────────────────┘   │
│              ↓                              │
│  ┌─────────────────────────────────────┐   │
│  │   Server-side Utilities             │   │
│  │  ├─ opentts-adapter.ts             │   │
│  │  ├─ rate-limiter.ts                │   │
│  │  ├─ validators.ts                  │   │
│  │  └─ logger.ts                      │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
              ↓ HTTP
┌─────────────────────────────────────────────┐
│      OpenTTS Backend Service                │
│  ├─ GET /voices                             │
│  ├─ POST /tts                               │
│  └─ (External Service)                      │
└─────────────────────────────────────────────┘
```

## Component Structure

### Layer 1: Pages & Routing

**Location:** `src/app/`

- **`layout.tsx`** - Root layout with metadata and global styles
- **`page.tsx`** - Home page
- **`api/tts/route.ts`** - TTS generation endpoint
- **`api/voices/route.ts`** - Voice discovery endpoint
- **`history/page.tsx`** - History page
- **`settings/page.tsx`** - Settings page

### Layer 2: UI Components

**Location:** `src/components/`

#### Navigation & Pages
- **`Navigation.tsx`** - Top navigation bar
- **`pages/HomePage.tsx`** - Home page container
- **`pages/HistoryPage.tsx`** - History page container
- **`pages/SettingsPage.tsx`** - Settings page container

#### Form & Control Components
- **`TextInput.tsx`** - Text input with character counter
- **`VoiceSelector.tsx`** - Voice dropdown selector
- **`RateControl.tsx`** - Playback rate slider
- **`AudioPlayer.tsx`** - Audio player with controls

### Layer 3: Business Logic & Utilities

**Location:** `src/lib/`

#### Core Utilities
- **`validators.ts`** - Input validation for TTS requests
  - `validateTextInput()` - Text validation
  - `validateRate()` - Playback rate validation
  - `validateVoice()` - Voice ID validation
  - `validateTTSRequest()` - Complete request validation
  - `sanitizeFileName()` - Safe file naming

- **`logger.ts`** - Structured logging utility
  - Client & server-side detection
  - Log level configuration
  - Formatted output with timestamps

- **`config.ts`** - Centralized configuration
  - API routes
  - Input constraints
  - Audio settings
  - Rate limiting
  - Backend configuration

#### Backend Integration
- **`opentts-adapter.ts`** - OpenTTS service adapter
  - `getVoices()` - Fetch available voices
  - `generateSpeech()` - Generate speech from text
  - Error handling and logging
  - Abstraction layer for backend integration

#### Client-side Features
- **`audio-utils.ts`** - Audio handling utilities
  - `createAudioUrl()` - Create blob URL from buffer
  - `downloadAudio()` - Trigger file download
  - `generateFileName()` - Intelligent naming
  - `getAudioDuration()` - Extract audio duration
  - `formatDuration()` - Human-readable duration
  - History management functions

#### Security & Performance
- **`rate-limiter.ts`** - IP-based rate limiting
  - `checkRateLimit()` - Per-IP request limiting
  - `getClientIp()` - Extract client IP from headers
  - In-memory request tracking
  - Automatic cleanup of expired entries

### Layer 4: API Routes

**Location:** `src/app/api/`

#### TTS Endpoint
```
POST /api/tts
├─ Rate limit check (checkRateLimit)
├─ Input validation (validateTTSRequest)
├─ Backend call (openTTSAdapter.generateSpeech)
├─ Error handling
└─ Response headers (rate limit, cache control)
```

**Request:**
```json
{
  "text": "Hello world",
  "voice": "en-US",
  "rate": 1.0,
  "format": "mp3"
}
```

**Response:** Binary audio data with headers

#### Voices Endpoint
```
GET /api/voices
├─ Backend call (openTTSAdapter.getVoices)
├─ Error handling
└─ Response headers (cache control)
```

**Response:**
```json
{
  "voices": [...],
  "count": 10
}
```

## Data Flow

### Text-to-Speech Generation Flow

```
User enters text
    ↓
Select voice & rate
    ↓
Click "Generate Speech"
    ↓
[Client] Validate input (TextInput, VoiceSelector, RateControl)
    ↓
[Client] axios.post('/api/tts', { text, voice, rate })
    ↓
[Server] Receive request
    ↓
[Server] Check rate limit (getClientIp, checkRateLimit)
    ↓
[Server] Validate input (validateTTSRequest)
    ↓
[Server] Call OpenTTS backend (openTTSAdapter.generateSpeech)
    ↓
[OpenTTS] Generate audio
    ↓
[Server] Return audio buffer
    ↓
[Client] Receive ArrayBuffer
    ↓
[Client] Create blob URL (createAudioUrl)
    ↓
[Client] Display AudioPlayer
    ↓
[Client] Save to history (saveToHistory)
    ↓
User can play, seek, download
```

### Voice Discovery Flow

```
HomePage mounts
    ↓
[Client] Load voices (useEffect)
    ↓
[Client] axios.get('/api/voices')
    ↓
[Server] Receive request
    ↓
[Server] Call OpenTTS backend (openTTSAdapter.getVoices)
    ↓
[OpenTTS] Return available voices
    ↓
[Server] Return response (with caching headers)
    ↓
[Client] Receive voices
    ↓
[Client] Populate VoiceSelector dropdown
    ↓
[Client] Auto-select first voice
```

## Error Handling Strategy

### Client-side Error Handling
```typescript
try {
  // API call or operation
  const response = await axios.post('/api/tts', data);
  // Success handling
} catch (err) {
  // Log error
  logger.error('Operation failed', { error });
  // User-friendly error message
  setError('Failed to generate speech');
}
```

### Server-side Error Handling
```typescript
try {
  // Validation
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  // Backend call
  const result = await openTTSAdapter.generateSpeech(...);
  // Success response
  return NextResponse.json({ result });
} catch (error) {
  // Log detailed error
  logger.error('API error', { error });
  // Generic user error
  return NextResponse.json({ error: 'Server error' }, { status: 500 });
}
```

## Security Architecture

### Input Validation
- Text input: Length checks, whitespace trimming
- Voice: Required field, string validation
- Rate: Number range validation (0.5 - 1.5)
- All validation happens server-side for security

### Rate Limiting
- IP-based per-minute limiting
- In-memory tracking with automatic cleanup
- Returns appropriate HTTP 429 responses
- Includes retry-after header

### Environment Variables
- Secrets never sent to client
- Public config uses `NEXT_PUBLIC_` prefix
- Backend config kept server-side only
- Configuration validation on startup

### HTTP Headers
- Security headers configured in `next.config.ts`
- CORS headers on API routes
- Cache control headers for API responses
- Rate limit headers in responses

## State Management

### Client-side State (HomePage)
```typescript
- text: string (form input)
- voices: Voice[] (loaded from API)
- selectedVoice: string (user selection)
- rate: number (playback control)
- loading: boolean (API in progress)
- error: string (error message)
- audioUrl: string (blob URL)
- audioBuffer: ArrayBuffer (raw audio)
```

### Client-side Persistence (localStorage)
```typescript
- focustts_history: AudioMetadata[] (up to 50 items)
```

### Server-side State
```typescript
- requestMap: Map<ip, RequestTracker> (rate limiting)
  - Tracked for 60 seconds per minute window
  - Automatic cleanup every 5 minutes
```

## Performance Optimizations

### Code Splitting
- Next.js automatic route splitting
- `'use client'` directive for client components
- Dynamic imports where appropriate

### Caching Strategy
- API responses cached for 1 hour (GET /api/voices)
- HTTP no-cache for sensitive endpoints (POST /api/tts)
- Browser cache control headers

### Bundle Optimization
- TailwindCSS tree-shaking
- Unused CSS purging in production
- Minimal dependencies (only axios added)
- Next.js SWC compiler

### Memory Management
- Rate limiter cleanup every 5 minutes
- Audio blob URLs revoked after download
- History limited to 50 items
- No memory leaks in event listeners

## Testing Architecture

### Unit Tests
- **Location:** `src/lib/__tests__/`
- **Framework:** Jest + React Testing Library
- **Coverage:** Validators, rate limiter, utilities

### Integration Tests
- **Location:** `tests/`
- **Scope:** API routes with mocked OpenTTS
- **Coverage:** Error handling, rate limiting, validation

### Test Structure
```typescript
describe('Feature', () => {
  beforeEach(() => {
    // Setup
  });

  it('should handle valid input', () => {
    // Test
  });

  it('should reject invalid input', () => {
    // Test
  });
});
```

## Deployment Considerations

### Environment Configuration
- Different `.env.local` for development/staging/production
- No hardcoded secrets
- Configuration validation before startup

### Vercel Deployment
- Environment variables in dashboard
- Automatic HTTPS
- CDN for static assets
- Serverless function deployment

### Docker Deployment
- Multi-stage builds for optimization
- Environment variables via `-e` flags
- Port 3000 exposed
- Health check endpoint recommended

### Scaling
- Stateless design allows horizontal scaling
- Rate limiter resets per server instance
- Consider shared rate limiting for production
- CDN recommended for static assets

## Extension Points

### Adding a New Voice
1. Update OpenTTS backend
2. Voices automatically sync via `/api/voices`

### Changing Styling
1. Modify `tailwind.config.ts`
2. Update component classes

### Adding Features
1. Create new component in `src/components/`
2. Add utilities in `src/lib/`
3. Add API routes in `src/app/api/`

### Custom OpenTTS Adapter
- Modify `src/lib/opentts-adapter.ts`
- Extend `Voice` interface if needed
- Update API routes to match new structure

## Production Checklist

- [ ] Environment variables configured
- [ ] OpenTTS backend tested
- [ ] Build succeeds (`npm run build`)
- [ ] Tests pass (`npm test`)
- [ ] HTTPS enabled
- [ ] Rate limiting appropriate
- [ ] Logging configured
- [ ] Error monitoring setup
- [ ] Performance tested
- [ ] Security headers enabled
- [ ] CORS properly configured

## Support & Debugging

### Enable Debug Logging
```env
LOG_LEVEL=debug
```

### Check Network Requests
Browser DevTools → Network tab

### Monitor Server Logs
```bash
npm run dev  # development mode shows all logs
```

### Test API Endpoints
```bash
curl http://localhost:3000/api/voices
curl -X POST http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"test","voice":"en-US","rate":1}'
```

---

For more information, see README.md and QUICKSTART.md
