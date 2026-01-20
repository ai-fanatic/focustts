/**
 * Rate limiter - IP-based request limiting
 */

import { logger } from './logger';

interface RequestTracker {
  count: number;
  resetTime: number;
}

const requestMap = new Map<string, RequestTracker>();

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, tracker] of requestMap.entries()) {
    if (tracker.resetTime < now) {
      requestMap.delete(key);
    }
  }
  logger.debug('Rate limiter cleanup completed', {
    remainingKeys: requestMap.size,
  });
}, 5 * 60 * 1000);

export interface RateLimitResult {
  allowed: boolean;
  remaining?: number;
  resetTime?: number;
  error?: string;
}

export function getRateLimitPerMinute(): number {
  return parseInt(
    process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '10',
    10
  );
}

export function checkRateLimit(clientIp: string): RateLimitResult {
  const now = Date.now();
  const limitPerMinute = getRateLimitPerMinute();
  const windowMs = 60 * 1000; // 1 minute

  let tracker = requestMap.get(clientIp);

  // Initialize or reset if window expired
  if (!tracker || tracker.resetTime < now) {
    tracker = {
      count: 0,
      resetTime: now + windowMs,
    };
    requestMap.set(clientIp, tracker);
  }

  // Check if limit exceeded
  if (tracker.count >= limitPerMinute) {
    logger.warn('Rate limit exceeded', {
      clientIp,
      count: tracker.count,
      limit: limitPerMinute,
    });

    return {
      allowed: false,
      remaining: 0,
      resetTime: tracker.resetTime,
      error: `Rate limit exceeded. Maximum ${limitPerMinute} requests per minute.`,
    };
  }

  // Increment counter
  tracker.count++;

  const remaining = limitPerMinute - tracker.count;

  logger.debug('Rate limit check passed', {
    clientIp,
    count: tracker.count,
    remaining,
    limit: limitPerMinute,
  });

  return {
    allowed: true,
    remaining,
    resetTime: tracker.resetTime,
  };
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  return request.headers.get('cf-connecting-ip') || 'unknown';
}
