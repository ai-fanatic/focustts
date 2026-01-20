'use client';

import { useEffect, useRef, useState } from 'react';
import { TextInput } from '@/components/TextInput';
import { VoiceSelector } from '@/components/VoiceSelector';
import { RateControl } from '@/components/RateControl';
import { AudioPlayer } from '@/components/AudioPlayer';
import { Voice } from '@/lib/opentts-adapter';
import { logger } from '@/lib/logger';
import axios from 'axios';
import { 
  createAudioUrl, 
  downloadAudio, 
  generateFileName, 
  saveToHistory,
  AudioMetadata,
} from '@/lib/audio-utils';
import { config } from '@/lib/config';

export function HomePage() {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<Voice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [rate, setRate] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [audioBuffer, setAudioBuffer] = useState<ArrayBuffer | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load voices on mount
  useEffect(() => {
    loadVoices();
  }, []);

  const loadVoices = async () => {
    try {
      logger.debug('Loading voices');
      const response = await axios.get<{ voices: Voice[] }>(config.api.voices, {
        timeout: config.timeouts.voicesFetch,
      });

      setVoices(response.data.voices || []);
      
      // Auto-select first voice
      if (response.data.voices && response.data.voices.length > 0) {
        setSelectedVoice(response.data.voices[0].id);
      }

      logger.info('Voices loaded successfully', {
        count: response.data.voices?.length || 0,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load voices';
      logger.error('Failed to load voices', { error: errorMessage });
      setError('Failed to load available voices');
    }
  };

  const generateSpeech = async () => {
    if (!text.trim()) {
      setError('Please enter some text');
      return;
    }

    if (!selectedVoice) {
      setError('Please select a voice');
      return;
    }

    setLoading(true);
    setError('');
    abortControllerRef.current = new AbortController();

    try {
      logger.debug('Generating speech', {
        textLength: text.length,
        voice: selectedVoice,
        rate,
      });

      const response = await axios.post(
        config.api.tts,
        {
          text,
          voice: selectedVoice,
          rate,
          format: 'mp3',
        },
        {
          responseType: 'arraybuffer',
          timeout: config.timeouts.apiRequest,
          signal: abortControllerRef.current.signal,
        }
      );

      const buffer = response.data as ArrayBuffer;
      setAudioBuffer(buffer);

      const url = createAudioUrl(buffer, 'audio/mp3');
      setAudioUrl(url);

      // Save to history
      const metadata: AudioMetadata = {
        text,
        voice: selectedVoice,
        rate,
        timestamp: Date.now(),
        format: 'mp3',
      };
      saveToHistory(metadata);

      logger.info('Speech generated successfully');
    } catch (err) {
      if (err instanceof axios.Cancel) {
        logger.info('Speech generation cancelled');
        return;
      }

      const errorMessage = err instanceof Error ? err.message : 'Failed to generate speech';
      logger.error('Failed to generate speech', { error: errorMessage });
      setError(errorMessage || 'Failed to generate speech');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!audioBuffer) {
      setError('No audio available to download');
      return;
    }

    const selectedVoiceObj = voices.find(v => v.id === selectedVoice);
    const voiceName = selectedVoiceObj?.name || selectedVoice;
    const fileName = generateFileName(text, voiceName, Date.now());

    try {
      downloadAudio(audioBuffer, fileName, 'audio/mp3');
      logger.info('Audio downloaded', { fileName });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Download failed';
      logger.error('Failed to download audio', { error: errorMessage });
      setError(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Text to Speech
          </h1>
          <p className="text-slate-600">
            Convert your text into natural-sounding speech
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Text Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Text to Convert
            </label>
            <TextInput
              value={text}
              onChange={setText}
              placeholder="Enter text to convert to speech..."
              maxLength={config.constraints.maxInputLength}
            />
          </div>

          {/* Voice Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Voice
            </label>
            <VoiceSelector
              voices={voices}
              selectedVoice={selectedVoice}
              onChange={setSelectedVoice}
              loading={false}
            />
          </div>

          {/* Rate Control */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Playback Rate: {rate.toFixed(1)}x
            </label>
            <RateControl value={rate} onChange={setRate} />
          </div>

          {/* Generate Button */}
          <button
            onClick={generateSpeech}
            disabled={loading || !text.trim() || !selectedVoice}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <span className="animate-spin mr-2">⏳</span>
                Generating...
              </span>
            ) : (
              'Generate Speech'
            )}
          </button>

          {/* Audio Player */}
          {audioUrl && (
            <div className="mt-8 pt-8 border-t border-slate-200">
              <AudioPlayer
                audioUrl={audioUrl}
                onDownload={handleDownload}
                audioRef={audioRef}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
