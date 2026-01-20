import {
  checkRateLimit,
  getRateLimitPerMinute,
  getClientIp,
} from '../rate-limiter';

describe('Rate Limiter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getRateLimitPerMinute', () => {
    it('should return valid rate limit', () => {
      const limit = getRateLimitPerMinute();
      expect(typeof limit).toBe('number');
      expect(limit).toBeGreaterThan(0);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow first request', () => {
      const clientIp = '192.168.1.1';
      const result = checkRateLimit(clientIp);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBeGreaterThan(0);
    });

    it('should increment request count', () => {
      const clientIp = '192.168.1.2';
      const result1 = checkRateLimit(clientIp);
      const result2 = checkRateLimit(clientIp);

      expect(result2.remaining).toBe(result1.remaining! - 1);
    });

    it('should block requests after limit', () => {
      const clientIp = '192.168.1.3';
      const limit = getRateLimitPerMinute();

      // Make requests up to the limit
      for (let i = 0; i < limit; i++) {
        checkRateLimit(clientIp);
      }

      // Next request should be blocked
      const result = checkRateLimit(clientIp);
      expect(result.allowed).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should track different IPs separately', () => {
      const ip1 = '192.168.1.4';
      const ip2 = '192.168.1.5';

      const result1 = checkRateLimit(ip1);
      const result2 = checkRateLimit(ip2);

      expect(result1.allowed).toBe(true);
      expect(result2.allowed).toBe(true);
      expect(result1.remaining).toBe(result2.remaining);
    });

    it('should include reset time', () => {
      const clientIp = '192.168.1.6';
      const result = checkRateLimit(clientIp);

      expect(result.resetTime).toBeDefined();
      expect(result.resetTime).toBeGreaterThan(Date.now());
    });
  });

  describe('getClientIp', () => {
    it('should extract IP from x-forwarded-for header', () => {
      const request = new Request('http://localhost', {
        headers: {
          'x-forwarded-for': '192.168.1.1, 10.0.0.1',
        },
      });

      const ip = getClientIp(request);
      expect(ip).toBe('192.168.1.1');
    });

    it('should extract IP from x-real-ip header', () => {
      const request = new Request('http://localhost', {
        headers: {
          'x-real-ip': '192.168.1.2',
        },
      });

      const ip = getClientIp(request);
      expect(ip).toBe('192.168.1.2');
    });

    it('should extract IP from cf-connecting-ip header', () => {
      const request = new Request('http://localhost', {
        headers: {
          'cf-connecting-ip': '192.168.1.3',
        },
      });

      const ip = getClientIp(request);
      expect(ip).toBe('192.168.1.3');
    });

    it('should return unknown if no headers present', () => {
      const request = new Request('http://localhost');
      const ip = getClientIp(request);
      expect(ip).toBe('unknown');
    });
  });
});
