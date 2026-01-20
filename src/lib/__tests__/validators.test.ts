import {
  validateTextInput,
  validateRate,
  validateVoice,
  validateTTSRequest,
  sanitizeFileName,
  getMaxInputLength,
} from '../validators';

describe('Validators', () => {
  describe('validateTextInput', () => {
    it('should accept valid text', () => {
      const result = validateTextInput('Hello world');
      expect(result.valid).toBe(true);
    });

    it('should reject empty text', () => {
      const result = validateTextInput('');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject text that exceeds max length', () => {
      const longText = 'a'.repeat(9000);
      const result = validateTextInput(longText);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum length');
    });

    it('should trim whitespace', () => {
      const result = validateTextInput('   ');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateRate', () => {
    it('should accept valid rate', () => {
      const result = validateRate(1.0);
      expect(result.valid).toBe(true);
    });

    it('should accept minimum rate', () => {
      const result = validateRate(0.5);
      expect(result.valid).toBe(true);
    });

    it('should accept maximum rate', () => {
      const result = validateRate(1.5);
      expect(result.valid).toBe(true);
    });

    it('should reject rate below minimum', () => {
      const result = validateRate(0.4);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject rate above maximum', () => {
      const result = validateRate(1.6);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject non-numeric rate', () => {
      const result = validateRate(NaN);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateVoice', () => {
    it('should accept valid voice', () => {
      const result = validateVoice('en-US');
      expect(result.valid).toBe(true);
    });

    it('should reject empty voice', () => {
      const result = validateVoice('');
      expect(result.valid).toBe(false);
    });

    it('should reject whitespace-only voice', () => {
      const result = validateVoice('   ');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateTTSRequest', () => {
    it('should accept valid request', () => {
      const result = validateTTSRequest('Hello', 'en-US', 1.0);
      expect(result.valid).toBe(true);
    });

    it('should reject request with invalid text', () => {
      const result = validateTTSRequest('', 'en-US', 1.0);
      expect(result.valid).toBe(false);
    });

    it('should reject request with invalid voice', () => {
      const result = validateTTSRequest('Hello', '', 1.0);
      expect(result.valid).toBe(false);
    });

    it('should reject request with invalid rate', () => {
      const result = validateTTSRequest('Hello', 'en-US', 2.0);
      expect(result.valid).toBe(false);
    });
  });

  describe('sanitizeFileName', () => {
    it('should remove special characters', () => {
      const result = sanitizeFileName('file<>name|test?.mp3');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
      expect(result).not.toContain('|');
      expect(result).not.toContain('?');
    });

    it('should replace spaces with underscores', () => {
      const result = sanitizeFileName('my file name');
      expect(result).toContain('_');
      expect(result).not.toContain(' ');
    });

    it('should limit filename length', () => {
      const longName = 'a'.repeat(300);
      const result = sanitizeFileName(longName);
      expect(result.length).toBeLessThanOrEqual(255);
    });
  });

  describe('getMaxInputLength', () => {
    it('should return valid max length', () => {
      const length = getMaxInputLength();
      expect(typeof length).toBe('number');
      expect(length).toBeGreaterThan(0);
    });
  });
});
