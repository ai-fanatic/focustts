# FocusTTS Quick Start Guide

Get up and running with FocusTTS in 5 minutes!

## Prerequisites

- Node.js 18 or higher
- OpenTTS backend running locally or remotely

## Installation & Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd focustts
npm install
```

### 2. Configure Environment

Create `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your OpenTTS backend URL:

```env
NEXT_PUBLIC_OPENTTS_API_BASE_URL=http://localhost:8080
OPENTTS_API_BASE_URL=http://localhost:8080
```

### 3. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Basic Usage

### 1. Home Page
- Enter text in the text area
- Select a voice from the dropdown
- Adjust playback rate (0.5x - 1.5x)
- Click "Generate Speech"
- Listen with the built-in player
- Download the audio file

### 2. History Page
- View your recent generations
- See metadata: text, voice, rate, timestamp
- Clear all history if needed

### 3. Settings Page
- View configuration limits
- Check rate limiting settings
- See backend configuration

## Common Configuration

### Increase Input Length

Edit `.env.local`:
```env
NEXT_PUBLIC_MAX_INPUT_LENGTH=16000
```

### Adjust Rate Limiting

Edit `.env.local`:
```env
RATE_LIMIT_REQUESTS_PER_MINUTE=20
```

### Change Log Level

Edit `.env.local`:
```env
LOG_LEVEL=debug
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## Building for Production

```bash
# Build
npm run build

# Start production server
npm start
```

## Common Issues

### Issue: "Failed to load voices"

**Solution:** Make sure OpenTTS backend is running:

```bash
# Check if backend is accessible
curl http://localhost:8080/voices
```

Update `.env.local` with correct URL.

### Issue: "Rate limit exceeded"

**Solution:** The application limits 10 requests per minute. Either:
- Wait for the rate limit to reset
- Increase the limit in `.env.local`:
  ```env
  RATE_LIMIT_REQUESTS_PER_MINUTE=20
  ```

### Issue: Audio not playing

**Solution:** 
- Check browser console for errors
- Ensure browser supports Web Audio API
- Try a different browser
- Check OpenTTS backend is generating valid MP3 files

## Testing with curl

### Test TTS Endpoint

```bash
curl -X POST http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello world",
    "voice": "en-US",
    "rate": 1.0,
    "format": "mp3"
  }' \
  -o output.mp3
```

### Test Voices Endpoint

```bash
curl http://localhost:3000/api/voices
```

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_OPENTTS_API_BASE_URL` | `http://localhost:8080` | OpenTTS backend URL (public) |
| `OPENTTS_API_BASE_URL` | `http://localhost:8080` | OpenTTS backend URL (server-side) |
| `NEXT_PUBLIC_MAX_INPUT_LENGTH` | `8000` | Maximum input text length |
| `RATE_LIMIT_REQUESTS_PER_MINUTE` | `10` | Rate limit per IP |
| `NODE_ENV` | `development` | Node environment |
| `LOG_LEVEL` | `info` | Logging level |

## Next Steps

1. **Customize branding:** Edit colors in `tailwind.config.ts`
2. **Add more voices:** Update your OpenTTS backend
3. **Deploy:** Follow deployment guide in README.md
4. **Extend functionality:** Add new features to `src/components/`

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review [Architecture Documentation](docs/ARCHITECTURE.md)
- Check browser console for error messages
- Enable debug logging: `LOG_LEVEL=debug`

## Project Structure Quick Reference

```
focustts/
├── src/app/              # Pages & API routes
├── src/components/       # React components
├── src/lib/             # Utilities & adapters
├── tests/               # Test suite
└── public/              # Static files
```

Happy speech synthesis! 🎙️
