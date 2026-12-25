import React from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Volume2 } from 'lucide-react';

const BAR_CONFIG = [
  { idle: 32, peak: [30, 92, 42, 84, 32], duration: 0.72 },
  { idle: 58, peak: [48, 100, 34, 88, 58], duration: 0.58 },
  { idle: 78, peak: [42, 92, 100, 38, 78], duration: 0.66 },
  { idle: 48, peak: [86, 36, 94, 48, 48], duration: 0.62 },
  { idle: 38, peak: [32, 82, 54, 96, 38], duration: 0.76 },
  { idle: 62, peak: [60, 34, 88, 44, 62], duration: 0.64 },
];

const VoiceVisualizer = ({ isPlaying = false, progress = 0, blocked = false, onToggle }) => {
  const clampedProgress = Math.max(0, Math.min(100, progress || 0));

  return (
    <div
      className={`mt-3 flex items-center gap-3 rounded-lg px-2.5 py-2 border transition-colors ${
        isPlaying
          ? 'bg-[rgba(200,162,95,0.1)] border-[rgba(200,162,95,0.38)]'
          : 'bg-[#100f0d] border-[rgba(237,227,206,0.09)] hover:border-[rgba(200,162,95,0.28)]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 vv-btn-gold cursor-pointer"
        aria-label={isPlaying ? 'Pause voice reply' : 'Play voice reply'}
      >
        {isPlaying ? (
          <Pause className="w-3 h-3 fill-current" />
        ) : (
          <Play className="w-3 h-3 fill-current ml-0.5" />
        )}
      </button>

      {/* Waveform bars */}
      <div className="flex items-center gap-[2.5px] h-5 shrink-0" aria-hidden="true">
        {BAR_CONFIG.map((bar, idx) => (
          <motion.span
            key={idx}
            className={`w-[2.5px] rounded-full ${
              isPlaying ? 'bg-[#d9b878]' : 'bg-[#6b6358]'
            }`}
            animate={
              isPlaying
                ? { height: bar.peak.map((pct) => `${pct}%`) }
                : { height: `${bar.idle}%` }
            }
            transition={
              isPlaying
                ? {
                    duration: bar.duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: idx * 0.05,
                  }
                : { duration: 0.2 }
            }
          />
        ))}
      </div>

      {/* Label + hairline progress */}
      <div className="flex-1 min-w-[96px]">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span
            className={`font-medium flex items-center gap-1 ${
              isPlaying ? 'text-[#d9b878]' : 'text-[#b7aea0]'
            }`}
          >
            <Volume2 className="w-3 h-3" />
            {isPlaying ? 'Playing' : blocked ? 'Click to play' : 'Voice reply'}
          </span>
          <span className="vv-mono text-[10px] text-[#7d7468]">
            {Math.round(clampedProgress)}%
          </span>
        </div>
        <div className="h-[2.5px] w-full rounded-full bg-[rgba(237,227,206,0.1)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#d4b06c] transition-all duration-150"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default VoiceVisualizer;
