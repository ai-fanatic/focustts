'use client';

import { ChangeEvent } from 'react';
import { config } from '@/lib/config';

interface RateControlProps {
  value: number;
  onChange: (rate: number) => void;
  disabled?: boolean;
}

export function RateControl({
  value,
  onChange,
  disabled = false,
}: RateControlProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const rate = parseFloat(e.target.value);
    onChange(rate);
  };

  const rates = [0.5, 0.75, 1.0, 1.25, 1.5];

  return (
    <div className="space-y-4">
      <input
        type="range"
        min={config.audio.minRate}
        max={config.audio.maxRate}
        step={0.05}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="w-full h-2 bg-gradient-to-r from-indigo-200 to-purple-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <div className="flex justify-between text-xs text-slate-600">
        {rates.map((rate) => (
          <button
            key={rate}
            onClick={() => onChange(rate)}
            disabled={disabled}
            className={`px-3 py-1 rounded transition-colors ${
              Math.abs(value - rate) < 0.01
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {rate.toFixed(2)}x
          </button>
        ))}
      </div>
    </div>
  );
}
