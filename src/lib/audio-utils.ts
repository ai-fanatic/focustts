/**
 * Audio utilities for client-side audio handling
 */

import { logger } from './logger';

export interface AudioMetadata {
  text: string;
  voice: string;
  rate: number;
  timestamp: number;
  duration?: number;
  format?: string;
}

export function createAudioUrl(audioBuffer: ArrayBuffer, type: string = 'audio/mp3'): string {
  try {
    const blob = new Blob([audioBuffer], { type });
    const url = URL.createObjectURL(blob);
    logger.debug('Created audio URL', { type, size: audioBuffer.byteLength });
    return url;
  } catch (error) {
    logger.error('Failed to create audio URL', { error });
    throw new Error('Failed to create audio URL');
  }
}

export function downloadAudio(
  audioBuffer: ArrayBuffer,
  fileName: string,
  type: string = 'audio/mp3'
): void {
  try {
    const blob = new Blob([audioBuffer], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    logger.info('Audio download initiated', { fileName, size: audioBuffer.byteLength });
  } catch (error) {
    logger.error('Failed to download audio', { error });
    throw new Error('Failed to download audio');
  }
}

export function generateFileName(
  text: string,
  voice: string,
  timestamp: number
): string {
  const date = new Date(timestamp).toISOString().slice(0, 10);
  const time = new Date(timestamp).toISOString().slice(11, 19).replace(/:/g, '-');
  const cleanText = text.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_');
  const cleanVoice = voice.replace(/[^a-zA-Z0-9]/g, '_');

  return `FocusTTS_${date}_${time}_${cleanVoice}_${cleanText}.mp3`;
}

export function getAudioDuration(audioBuffer: ArrayBuffer): Promise<number> {
  return new Promise((resolve, reject) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContext.decodeAudioData(
        audioBuffer,
        (audioBuffer) => {
          resolve(audioBuffer.duration);
        },
        () => {
          reject(new Error('Failed to decode audio'));
        }
      );
    } catch (error) {
      reject(error);
    }
  });
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

export function saveToHistory(metadata: AudioMetadata): void {
  try {
    const history = getHistory();
    history.unshift(metadata);
    // Keep only last 50 entries
    const limited = history.slice(0, 50);
    localStorage.setItem('focustts_history', JSON.stringify(limited));
    logger.debug('Saved to history', { count: limited.length });
  } catch (error) {
    logger.warn('Failed to save to history', { error });
  }
}

export function getHistory(): AudioMetadata[] {
  try {
    const stored = localStorage.getItem('focustts_history');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    logger.warn('Failed to load history', { error });
    return [];
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem('focustts_history');
    logger.info('History cleared');
  } catch (error) {
    logger.warn('Failed to clear history', { error });
  }
}
