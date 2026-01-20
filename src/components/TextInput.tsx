'use client';

import { ChangeEvent } from 'react';
import { config } from '@/lib/config';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
}

export function TextInput({
  value,
  onChange,
  placeholder = 'Enter text...',
  maxLength = config.constraints.maxInputLength,
  disabled = false,
}: TextInputProps) {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      onChange(newValue);
    }
  };

  const charCount = value.length;
  const percentUsed = (charCount / maxLength) * 100;

  const getColorClass = () => {
    if (percentUsed < 50) return 'bg-green-500';
    if (percentUsed < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className="w-full h-40 p-4 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 resize-none disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors"
      />
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">
          {charCount} / {maxLength} characters
        </span>
        <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${getColorClass()} transition-all duration-200`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
