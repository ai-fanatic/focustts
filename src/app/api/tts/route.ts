/**
 * POST /api/tts - Text-to-Speech API Route
 * Proxies TTS requests to OpenTTS backend
 */

import { NextRequest, NextResponse } from 'next/server';
import { validateTTSRequest } from '@/lib/validators';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { openTTSAdapter } from '@/lib/opentts-adapter';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    // Check rate limit
    const clientIp = getClientIp(request);
    const rateLimitResult = checkRateLimit(clientIp);

    if (!rateLimitResult.allowed) {
      logger.warn('Rate limit exceeded for TTS request', { clientIp });
      return NextResponse.json(
        { error: rateLimitResult.error },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '10',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(rateLimitResult.resetTime),
            'Retry-After': String(
              Math.ceil((rateLimitResult.resetTime! - Date.now()) / 1000)
            ),
          },
        }
      );
    }

    // Parse request body
    const body = await request.json();
    const { text, voice, rate = 1.0, format = 'mp3' } = body;

    // Validate input
    const validation = validateTTSRequest(text, voice, rate);
    if (!validation.valid) {
      logger.warn('Invalid TTS request', { error: validation.error });
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    logger.debug('Processing TTS request', {
      clientIp,
      textLength: text.length,
      voice,
      rate,
      format,
    });

    // Generate speech using OpenTTS adapter
    const audioBuffer = await openTTSAdapter.generateSpeech(
      text,
      voice,
      rate,
      format
    );

    logger.info('TTS request completed successfully', {
      clientIp,
      audioSize: audioBuffer.byteLength,
    });

    // Return audio as response
    const response = new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': `audio/${format}`,
        'Content-Length': String(audioBuffer.byteLength),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-RateLimit-Limit': process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '10',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
        'X-RateLimit-Reset': String(rateLimitResult.resetTime),
      },
    });

    return response;
  } catch (error) {
    logger.error('TTS API error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });

    const clientIp = getClientIp(request);
    const rateLimitResult = checkRateLimit(clientIp);

    return NextResponse.json(
      { error: 'Failed to generate speech. Please try again.' },
      {
        status: 500,
        headers: {
          'X-RateLimit-Limit': process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '10',
          'X-RateLimit-Remaining': String(Math.max(0, rateLimitResult.remaining || 0)),
          'X-RateLimit-Reset': String(rateLimitResult.resetTime),
        },
      }
    );
  }
}

// Add OPTIONS for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'POST, OPTIONS',
      'Content-Type': 'application/json',
    },
  });
}
