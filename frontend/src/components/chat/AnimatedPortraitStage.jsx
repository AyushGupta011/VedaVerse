import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';

// Full-frame zero-GPU audio-reactive animated portrait stage for AI video consultations.
// Drives subtle breathing motion, speech-synced lighting/depth, and a live voice equalizer
// from Gemini 4 Live's 24kHz Web Audio analyser envelope using the astrologer's exact DP.
const AnimatedPortraitStage = ({
  astrologer,
  imgError,
  onImgError,
  aiLevel = 0,
  micLevel = 0,
  isAiSpeaking = false,
  isAiEnding = false,
  isConnecting = false,
  isMuted = false,
  toolStatus = null,
  statusLabel = 'Listening live',
}) => {
  const hasPhoto = Boolean(astrologer?.profileImage) && !imgError;
  const clampedAi = Math.max(0, Math.min(1, aiLevel));
  const clampedMic = Math.max(0, Math.min(1, micLevel));
  const speakingEnergy = isAiSpeaking ? clampedAi : 0;
  const listeningEnergy = !isAiSpeaking && !isMuted ? clampedMic : 0;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0e0c0a]">
      {/* Cinematic blurred studio backdrop derived from the astrologer's own portrait */}
      {hasPhoto && (
        <motion.img
          src={astrologer.profileImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-top scale-125 blur-3xl opacity-30 pointer-events-none select-none"
          animate={{
            opacity: isAiSpeaking ? 0.34 + speakingEnergy * 0.14 : 0.24,
            scale: 1.24 + speakingEnergy * 0.05,
          }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        />
      )}

      {/* Warm studio vignette and subtle candlelit ambient tint */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 38%, rgba(200,162,95,0.12) 0%, rgba(14,12,10,0.45) 55%, rgba(10,9,8,0.92) 100%)',
        }}
      />

      {/* Audio-reactive halo glow behind the astrologer portrait */}
      <motion.div
        className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[78%] rounded-full pointer-events-none"
        style={{
          background: isAiSpeaking
            ? 'radial-gradient(circle, rgba(212,176,108,0.34) 0%, rgba(212,176,108,0.08) 42%, rgba(212,176,108,0) 70%)'
            : 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0.04) 45%, rgba(16,185,129,0) 70%)',
        }}
        animate={{
          scale: isAiSpeaking
            ? 0.96 + speakingEnergy * 0.28
            : 0.94 + listeningEnergy * 0.16,
          opacity: isAiSpeaking ? 0.55 + speakingEnergy * 0.45 : 0.35 + listeningEnergy * 0.35,
        }}
        transition={{ duration: 0.11, ease: 'easeOut' }}
      />

      {/* Living portrait frame: continuous gentle breathing + speech-driven depth */}
      <div className="absolute inset-0 flex items-center justify-center">
        {hasPhoto ? (
          <motion.div
            className="relative h-full w-full flex items-center justify-center"
            animate={{
              y: [0, -3, 0],
              rotate: [0, 0.35, 0, -0.35, 0],
            }}
            transition={{
              y: { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 9.5, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <motion.img
              src={astrologer.profileImage}
              alt={astrologer?.name || 'Astrologer'}
              onError={onImgError}
              className="h-full w-full object-cover object-[50%_20%] select-none"
              style={{
                filter: isAiSpeaking
                  ? `brightness(${1 + speakingEnergy * 0.08}) contrast(1.03)`
                  : 'brightness(0.96) contrast(1.02)',
              }}
              animate={{
                scale: isAiSpeaking
                  ? 1.025 + speakingEnergy * 0.045
                  : 1.01 + listeningEnergy * 0.015,
              }}
              transition={{ duration: 0.1, ease: 'easeOut' }}
            />
          </motion.div>
        ) : (
          <motion.div
            className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1 border border-[rgba(200,162,95,0.55)] bg-[#141210] shadow-2xl flex items-center justify-center"
            animate={{
              scale: isAiSpeaking ? 1 + speakingEnergy * 0.08 : 1,
            }}
            transition={{ duration: 0.1 }}
          >
            <span className="vv-serif text-5xl text-[#d9b878]">
              {astrologer?.name?.charAt(0).toUpperCase() || 'A'}
            </span>
          </motion.div>
        )}
      </div>

      {/* Subtle golden speaking rim pulse around the camera frame */}
      <motion.div
        className="absolute inset-0 pointer-events-none rounded-2xl"
        style={{
          boxShadow: isAiSpeaking
            ? 'inset 0 0 0 1.5px rgba(212,176,108,0.6), inset 0 0 60px rgba(212,176,108,0.16)'
            : 'inset 0 0 0 1px rgba(200,162,95,0.14)',
        }}
        animate={{
          opacity: isAiSpeaking ? 0.55 + speakingEnergy * 0.45 : 0.6,
        }}
        transition={{ duration: 0.12 }}
      />

      {/* Top-left subtle LIVE badge */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-[rgba(237,227,206,0.14)] vv-mono text-[9px] uppercase tracking-[0.14em] text-[#f5efe6]">
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isConnecting ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
          }`}
        />
        {isConnecting ? 'Joining' : 'Live'}
      </div>

      {/* Connecting shimmer overlay */}
      {isConnecting && (
        <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2.5">
            <Loader2 className="w-8 h-8 text-[#d9b878] animate-spin" />
            <span className="vv-mono text-[10px] uppercase tracking-[0.16em] text-[#f0d59c]">
              Connecting video...
            </span>
          </div>
        </div>
      )}

      {/* Bottom-left astrologer name, status pill, and speech-reactive equalizer */}
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-end justify-between gap-3 z-10">
        <div className="min-w-0">
          <h2 className="vv-serif text-2xl sm:text-3xl text-[#f5efe6] font-normal tracking-tight truncate drop-shadow">
            {astrologer?.name}
          </h2>
          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full vv-mono text-[10px] uppercase tracking-[0.14em] border backdrop-blur-md ${
                toolStatus || isAiSpeaking || isAiEnding
                  ? 'bg-[rgba(200,162,95,0.2)] border-[rgba(200,162,95,0.48)] text-[#f0d59c]'
                  : isMuted
                  ? 'bg-black/50 border-[rgba(237,227,206,0.18)] text-[#b7aea0]'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
              }`}
            >
              {toolStatus ? (
                <Sparkles className="w-3 h-3 animate-pulse" />
              ) : (
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAiSpeaking || isAiEnding
                      ? 'bg-[#d9b878] animate-pulse'
                      : isMuted
                      ? 'bg-[#6b6358]'
                      : 'bg-emerald-400 animate-pulse'
                  }`}
                />
              )}
              {statusLabel}
            </div>

            {/* Compact speech-synced waveform bars */}
            <div className="flex items-end gap-[3px] h-5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-[rgba(237,227,206,0.1)]" aria-hidden="true">
              {[0.45, 0.78, 1, 0.85, 0.58, 0.92, 0.5].map((w, i) => {
                const energy = isAiSpeaking ? speakingEnergy : listeningEnergy;
                return (
                  <motion.span
                    key={i}
                    className={`w-[2.5px] rounded-full ${
                      isAiSpeaking
                        ? 'bg-[#d9b878]'
                        : isMuted
                        ? 'bg-[#5c554c]'
                        : 'bg-emerald-400/85'
                    }`}
                    animate={{
                      height: `${Math.max(22, Math.min(100, energy * 100 * w + 18))}%`,
                    }}
                    transition={{ duration: 0.08 }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedPortraitStage;
