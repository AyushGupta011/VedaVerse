import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const THINKING_PHRASES = [
  '01 · Reviewing chart context',
  '02 · Checking Vedic transits',
  '03 · Drafting guidance',
  '04 · Synthesizing voice reply',
];

export const ZodiacWheel = ({ size = 40, className = '' }) => (
  <div
    className={`relative flex items-center justify-center shrink-0 ${className}`}
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <motion.svg
      viewBox="0 0 100 100"
      className="w-full h-full"
      animate={{ rotate: 360 }}
      transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
    >
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke="rgba(237,227,206,0.12)"
        strokeWidth="1.5"
      />
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke="#c8a25f"
        strokeWidth="1.8"
        strokeDasharray="40 236"
        strokeLinecap="round"
      />
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke="rgba(200,162,95,0.28)"
        strokeWidth="1"
        strokeDasharray="2 5"
      />
    </motion.svg>

    <svg
      viewBox="0 0 24 24"
      className="absolute text-[#d4b06c]"
      style={{
        width: Math.max(10, Math.round(size * 0.3)),
        height: Math.max(10, Math.round(size * 0.3)),
      }}
      fill="currentColor"
    >
      <path d="M12 3l1.5 6.5L20 11l-6.5 1.5L12 19l-1.5-6.5L4 11l6.5-1.5L12 3z" />
    </svg>
  </div>
);

const CosmicThinking = ({ astrologerName, label }) => {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (label) return;
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % THINKING_PHRASES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [label]);

  const currentText = label || THINKING_PHRASES[phraseIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3 mb-5"
      role="status"
      aria-live="polite"
    >
      <div className="w-8 h-8 mt-0.5 rounded-full bg-[#141210] border border-[rgba(200,162,95,0.3)] flex items-center justify-center shrink-0">
        <ZodiacWheel size={26} />
      </div>

      <div className="vv-card rounded-xl rounded-tl-sm px-4 py-3 max-w-xs sm:max-w-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-medium text-[#b7aea0]">
            {astrologerName || 'Oracle'}
          </span>
          <span className="inline-flex items-center gap-0.5">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                className="w-1 h-1 rounded-full bg-[#c8a25f]"
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: dot * 0.2 }}
              />
            ))}
          </span>
        </div>

        <div className="h-4 overflow-hidden flex items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentText}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="vv-mono text-[11px] text-[#d9b878] whitespace-nowrap"
            >
              {currentText}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default CosmicThinking;
