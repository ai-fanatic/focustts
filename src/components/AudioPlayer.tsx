'use client';

import { RefObject, useEffect, useState } from 'react';
import { formatDuration } from '@/lib/audio-utils';

interface AudioPlayerProps {
  audioUrl: string;
  onDownload: () => void;
  audioRef: RefObject<HTMLAudioElement>;
}

export function AudioPlayer({
  audioUrl,
  onDownload,
  audioRef,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [audioRef]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = parseFloat(e.target.value);
  };

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-lg border-2 border-indigo-100">
      <audio ref={audioRef} src={audioUrl} />

      <div className="space-y-4">
        {/* Player Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={handlePlayPause}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-3 transition-colors"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <div className="flex-1 space-y-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600">
              <span>{formatDuration(currentTime)}</span>
              <span>{formatDuration(duration)}</span>
            </div>
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={onDownload}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <span>⬇</span>
          Download Audio
        </button>
      </div>
    </div>
  );
}
