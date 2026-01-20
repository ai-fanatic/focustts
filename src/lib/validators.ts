/**
 * Input validation utilities
 */

const MAX_INPUT_LENGTH = parseInt(
  process.env.NEXT_PUBLIC_MAX_INPUT_LENGTH || '8000',
  10
);

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTextInput(text: string): ValidationResult {
  if (!text || typeof text !== 'string') {
    return {
      valid: false,
      error: 'Text input is required',
    };
  }

  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      error: 'Text cannot be empty',
    };
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    return {
      valid: false,
      error: `Text exceeds maximum length of ${MAX_INPUT_LENGTH} characters`,
    };
  }

  return { valid: true };
}

export function validateRate(rate: number): ValidationResult {
  if (typeof rate !== 'number') {
    return {
      valid: false,
      error: 'Rate must be a number',
    };
  }

  if (rate < 0.5 || rate > 1.5) {
    return {
      valid: false,
      error: 'Rate must be between 0.5 and 1.5',
    };
  }

  return { valid: true };
}

export function validateVoice(voice: string): ValidationResult {
  if (!voice || typeof voice !== 'string') {
    return {
      valid: false,
      error: 'Voice is required',
    };
  }

  const trimmed = voice.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      error: 'Voice cannot be empty',
    };
  }

  return { valid: true };
}

export function validateTTSRequest(
  text: string,
  voice: string,
  rate: number
): ValidationResult {
  const textValidation = validateTextInput(text);
  if (!textValidation.valid) {
    return textValidation;
  }

  const voiceValidation = validateVoice(voice);
  if (!voiceValidation.valid) {
    return voiceValidation;
  }

  const rateValidation = validateRate(rate);
  if (!rateValidation.valid) {
    return rateValidation;
  }

  return { valid: true };
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, '_')
    .substring(0, 255);
}

export function getMaxInputLength(): number {
  return MAX_INPUT_LENGTH;
}
