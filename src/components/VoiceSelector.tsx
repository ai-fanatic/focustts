'use client';

import { ChangeEvent } from 'react';
import { Voice } from '@/lib/opentts-adapter';

interface VoiceSelectorProps {
  voices: Voice[];
  selectedVoice: string;
  onChange: (voiceId: string) => void;
  loading?: boolean;
  disabled?: boolean;
}

export function VoiceSelector({
  voices,
  selectedVoice,
  onChange,
  loading = false,
  disabled = false,
}: VoiceSelectorProps) {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  return (
    <select
      value={selectedVoice}
      onChange={handleChange}
      disabled={loading || disabled || voices.length === 0}
      className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors"
    >
      <option value="">
        {loading ? 'Loading voices...' : 'Select a voice'}
      </option>
      {voices.map((voice) => (
        <option key={voice.id} value={voice.id}>
          {voice.name}
          {voice.language && ` (${voice.language})`}
          {voice.gender && ` - ${voice.gender}`}
        </option>
      ))}
    </select>
  );
}
