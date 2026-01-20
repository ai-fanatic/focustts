/**
 * OpenTTS Backend Adapter
 * Handles communication with the OpenTTS backend
 */

import axios, { AxiosError } from 'axios';
import { logger } from './logger';

export interface Voice {
  id: string;
  name: string;
  language?: string;
  gender?: string;
}

export interface TTSResponse {
  audioUrl?: string;
  audioBuffer?: ArrayBuffer;
  contentType?: string;
}

export interface VoicesResponse {
  voices: Voice[];
}

class OpenTTSAdapter {
  private baseUrl: string;

  constructor() {
    this.baseUrl =
      typeof window === 'undefined'
        ? process.env.OPENTTS_API_BASE_URL || 'http://localhost:8080'
        : process.env.NEXT_PUBLIC_OPENTTS_API_BASE_URL || 'http://localhost:8080';
  }

  async getVoices(): Promise<Voice[]> {
    try {
      logger.debug('Fetching voices from OpenTTS backend', { url: this.baseUrl });

      const response = await axios.get<VoicesResponse>(
        `${this.baseUrl}/voices`,
        {
          timeout: 10000,
        }
      );

      logger.info('Successfully fetched voices', {
        count: response.data.voices?.length || 0,
      });

      return response.data.voices || [];
    } catch (error) {
      const axiosError = error as AxiosError;
      logger.error('Failed to fetch voices from OpenTTS backend', {
        status: axiosError.response?.status,
        message: axiosError.message,
      });
      throw new Error(`Failed to fetch voices: ${axiosError.message}`);
    }
  }

  async generateSpeech(
    text: string,
    voice: string,
    rate: number = 1.0,
    format: string = 'mp3'
  ): Promise<ArrayBuffer> {
    try {
      logger.debug('Generating speech from OpenTTS backend', {
        textLength: text.length,
        voice,
        rate,
        format,
      });

      const response = await axios.post(
        `${this.baseUrl}/tts`,
        {
          text,
          voice,
          rate,
          format,
        },
        {
          responseType: 'arraybuffer',
          timeout: 30000,
        }
      );

      logger.info('Successfully generated speech', {
        format,
        size: response.data.byteLength,
      });

      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      logger.error('Failed to generate speech from OpenTTS backend', {
        status: axiosError.response?.status,
        message: axiosError.message,
      });
      throw new Error(`Failed to generate speech: ${axiosError.message}`);
    }
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }
}

export const openTTSAdapter = new OpenTTSAdapter();
