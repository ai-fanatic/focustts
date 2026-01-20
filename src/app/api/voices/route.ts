/**
 * GET /api/voices - Get available voices
 * Fetches available voices from OpenTTS backend
 */

import { NextRequest, NextResponse } from 'next/server';
import { openTTSAdapter } from '@/lib/opentts-adapter';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    logger.debug('Fetching available voices');

    // Fetch voices from OpenTTS adapter
    const voices = await openTTSAdapter.getVoices();

    logger.info('Successfully fetched voices', { count: voices.length });

    return NextResponse.json(
      {
        voices,
        count: voices.length,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    logger.error('Failed to fetch voices', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        error: 'Failed to fetch available voices. Please try again.',
        voices: [],
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Content-Type': 'application/json',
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
      'Allow': 'GET, OPTIONS',
      'Content-Type': 'application/json',
    },
  });
}
