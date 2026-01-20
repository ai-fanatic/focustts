# FocusTTS - Text-to-Speech Web Application

A modern, production-ready Next.js web application for converting text to speech with advanced features including voice selection, playback control, and generation history.

## Features

✨ **Core Features:**
- 📝 Text-to-speech conversion with customizable voices
- 🎙️ Multiple voice options with language and gender selection
- ⚡ Playback rate control (0.5x - 1.5x)
- 🎵 Built-in audio player with play/pause/seek controls
- ⬇️ Download generated audio files with intelligent naming
- 📚 Generation history stored in browser localStorage
- ⏱️ Rate limiting (10 requests/minute per IP)
- 🔒 Input validation and spam protection
- 📊 Character counter with visual feedback

🎨 **User Interface:**
- Responsive design optimized for all devices
- Three-screen navigation: Home, History, Settings
- Real-time validation feedback
- Smooth transitions and animations
- Dark mode support
- Accessible components

🔧 **Technical:**
- Built with Next.js 14+ and TypeScript
- TailwindCSS for styling
- OpenTTS backend integration
- Server-side rate limiting
- Environment-based configuration
- Comprehensive error handling
- Production-ready logging

📋 **History & Settings:**
- Local storage of up to 50 recent generations
- Settings page with application configuration display
- Configurable rate limiting and input constraints

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenTTS backend running (for development)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd focustts
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your OpenTTS backend URL
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Configuration

Create a `.env.local` file in the project root:

```env
# OpenTTS Backend Configuration
NEXT_PUBLIC_OPENTTS_API_BASE_URL=http://localhost:8080
OPENTTS_API_BASE_URL=http://localhost:8080

# Application Settings
NEXT_PUBLIC_MAX_INPUT_LENGTH=8000
RATE_LIMIT_REQUESTS_PER_MINUTE=10

# Environment
NODE_ENV=development

# Logging
LOG_LEVEL=debug
```

See `.env.example` for all available options.

## Project Structure

```
focustts/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   ├── globals.css         # Global styles
│   │   ├── api/
│   │   │   ├── tts/
│   │   │   │   └── route.ts    # TTS API endpoint
│   │   │   └── voices/
│   │   │       └── route.ts    # Voices API endpoint
│   │   ├── history/
│   │   │   └── page.tsx        # History page
│   │   └── settings/
│   │       └── page.tsx        # Settings page
│   ├── components/
│   │   ├── Navigation.tsx      # Navigation bar
│   │   ├── TextInput.tsx       # Text input component
│   │   ├── VoiceSelector.tsx   # Voice selection dropdown
│   │   ├── RateControl.tsx     # Playback rate control
│   │   ├── AudioPlayer.tsx     # Audio player with controls
│   │   └── pages/
│   │       ├── HomePage.tsx    # Home page component
│   │       ├── HistoryPage.tsx # History page component
│   │       └── SettingsPage.tsx# Settings page component
│   └── lib/
│       ├── validators.ts       # Input validation utilities
│       ├── logger.ts           # Logging utility
│       ├── config.ts           # Configuration
│       ├── rate-limiter.ts     # Rate limiting
│       ├── audio-utils.ts      # Audio handling utilities
│       ├── opentts-adapter.ts  # OpenTTS backend adapter
│       └── __tests__/
│           ├── validators.test.ts
│           └── rate-limiter.test.ts
├── public/                     # Static assets
├── tests/                      # Integration tests
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # TailwindCSS configuration
├── tsconfig.json               # TypeScript configuration
├── jest.config.js              # Jest testing configuration
├── jest.setup.js               # Jest setup
├── package.json                # Dependencies
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## API Routes

### POST /api/tts

Generates speech from text.

**Request:**
```json
{
  "text": "Hello, world!",
  "voice": "en-US",
  "rate": 1.0,
  "format": "mp3"
}
```

**Response:**
- Binary audio data (mp3)
- Status 200 on success
- Status 400 for invalid input
- Status 429 for rate limit exceeded
- Status 500 for server errors

**Headers:**
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1234567890
```

### GET /api/voices

Fetches available voices from the OpenTTS backend.

**Response:**
```json
{
  "voices": [
    {
      "id": "en-US",
      "name": "American English",
      "language": "en-US",
      "gender": "female"
    },
    ...
  ],
  "count": 10
}
```

**Caching:** Responses are cached for 1 hour (3600 seconds).

## Validation & Limits

### Input Constraints
- **Maximum text length:** 8000 characters (configurable)
- **Minimum text length:** 1 character
- **Voice:** Required, must be a valid voice ID

### Playback Control
- **Minimum rate:** 0.5x
- **Maximum rate:** 1.5x
- **Default rate:** 1.0x

### Rate Limiting
- **Default:** 10 requests per minute per IP
- **Header:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- **Retry-After:** Returned when limit exceeded

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Building for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Logging

The application includes a comprehensive logging utility with different log levels:
- **debug:** Detailed diagnostic information
- **info:** General informational messages
- **warn:** Warning messages
- **error:** Error messages

Control logging with the `LOG_LEVEL` environment variable.

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import the repository in Vercel
3. Set environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_OPENTTS_API_BASE_URL` - Your OpenTTS public URL
   - `OPENTTS_API_BASE_URL` - Your OpenTTS internal URL (if different)
   - `NEXT_PUBLIC_MAX_INPUT_LENGTH` - Max input length
   - `RATE_LIMIT_REQUESTS_PER_MINUTE` - Rate limit
   - `LOG_LEVEL` - Logging level

4. Deploy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY .next ./.next
COPY public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t focustts .
docker run -p 3000:3000 -e NEXT_PUBLIC_OPENTTS_API_BASE_URL=http://host.docker.internal:8080 focustts
```

## OpenTTS Backend Integration

The application interfaces with an OpenTTS backend service through the adapter pattern in `src/lib/opentts-adapter.ts`.

### Expected Backend Endpoints

**GET /voices**
```json
{
  "voices": [
    {
      "id": "en-US",
      "name": "American English",
      "language": "en-US",
      "gender": "female"
    }
  ]
}
```

**POST /tts**
```json
{
  "text": "Hello world",
  "voice": "en-US",
  "rate": 1.0,
  "format": "mp3"
}
```

Response: Binary audio data

## Security Considerations

- **Input Validation:** All user inputs are validated server-side
- **Rate Limiting:** IP-based rate limiting prevents abuse
- **CORS:** Proper CORS headers configuration
- **Secrets:** No secrets in client-side code
- **Headers:** Security headers configured in `next.config.ts`
- **Timeouts:** All API requests have timeout configured

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers with WebAudio API support

## Performance

- **Code Splitting:** Automatic with Next.js
- **Image Optimization:** Next.js Image component ready
- **Caching:** API responses cached appropriately
- **Compression:** Gzip compression enabled
- **Bundle Size:** ~50KB (gzipped)

## Troubleshooting

### "Failed to load voices"
- Check if OpenTTS backend is running
- Verify `NEXT_PUBLIC_OPENTTS_API_BASE_URL` is correct
- Check browser console for CORS errors

### "Rate limit exceeded"
- Wait for the rate limit window to reset
- Check `X-RateLimit-Reset` header for reset time
- Increase `RATE_LIMIT_REQUESTS_PER_MINUTE` if needed

### Audio not playing
- Check browser WebAudio API support
- Verify audio format support (MP3)
- Check browser console for errors

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue on GitHub or contact the development team.

## Changelog

### v1.0.0
- Initial release
- Text-to-speech conversion
- Voice selection and playback control
- Generation history
- Rate limiting and input validation
- Comprehensive testing and documentation
