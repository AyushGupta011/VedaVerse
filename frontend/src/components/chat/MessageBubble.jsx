import React from 'react';
import { motion } from 'framer-motion';
import { CheckCheck, Clock, User } from 'lucide-react';
import VoiceVisualizer from './VoiceVisualizer';

const MessageBubble = ({
  message,
  isUser,
  astrologer,
  user,
  isSending = false,
  isAudioPlaying = false,
  audioProgress = 0,
  isAudioBlocked = false,
  onToggleAudio,
}) => {
  const timestamp = new Date(message.timestamp);
  const formattedTime = Number.isNaN(timestamp.getTime())
    ? ''
    : timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const [visible, setVisible] = React.useState(!message.delayMs);
  const [userImgError, setUserImgError] = React.useState(false);
  const [astroImgError, setAstroImgError] = React.useState(false);

  React.useEffect(() => {
    let timer;
    if (message.delayMs && !visible) {
      timer = setTimeout(() => setVisible(true), message.delayMs);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [message.delayMs, visible]);

  if (!visible) return null;

  const bubbleClasses = isUser
    ? 'bg-[#252017] text-[#f5efe6] rounded-xl rounded-tr-sm border border-[rgba(200,162,95,0.3)] shadow-[inset_0_1px_0_rgba(255,245,225,0.06)]'
    : 'bg-[#171512] text-[#ece4d8] rounded-xl rounded-tl-sm border border-[rgba(237,227,206,0.09)] shadow-[inset_0_1px_0_rgba(255,245,225,0.04)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`flex mb-5 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && astrologer && (
        <div className="mr-3 shrink-0 mt-0.5">
          {astrologer.profileImage && !astroImgError ? (
            <img
              src={astrologer.profileImage}
              alt={astrologer.name || 'Astrologer'}
              loading="lazy"
              onError={() => setAstroImgError(true)}
              className={`w-8 h-8 rounded-full object-cover border ${
                isAudioPlaying
                  ? 'border-[#d4b06c] ring-2 ring-[rgba(200,162,95,0.22)]'
                  : 'border-[rgba(200,162,95,0.3)]'
              }`}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#1b1916] border border-[rgba(200,162,95,0.3)] flex items-center justify-center text-xs font-semibold text-[#d9b878]">
              {astrologer.name ? astrologer.name.charAt(0).toUpperCase() : 'A'}
            </div>
          )}
        </div>
      )}

      <div className={`max-w-[78%] sm:max-w-[70%] ${isUser ? 'order-1' : 'order-2'}`}>
        {!isUser && astrologer?.name && (
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-[#b7aea0]">
            <span>{astrologer.name}</span>
            {isAudioPlaying && (
              <span className="vv-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[rgba(200,162,95,0.12)] text-[#d9b878] border border-[rgba(200,162,95,0.3)]">
                Speaking
              </span>
            )}
          </div>
        )}

        <div className={`px-4 py-3 ${bubbleClasses}`}>
          <p className="text-sm md:text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">
            {message.message}
          </p>

          {!isUser && message.audio && (
            <VoiceVisualizer
              isPlaying={isAudioPlaying}
              progress={audioProgress}
              blocked={isAudioBlocked}
              onToggle={() => onToggleAudio?.(message)}
            />
          )}
        </div>

        <div
          className={`mt-1 flex items-center gap-1.5 vv-mono text-[10px] text-[#7d7468] ${
            isUser ? 'justify-end' : 'justify-start'
          }`}
        >
          {formattedTime && <span>{formattedTime}</span>}
          {isUser &&
            (isSending ? (
              <Clock className="w-3 h-3" />
            ) : (
              <CheckCheck className="w-3.5 h-3.5 text-[#c8a25f]" />
            ))}
        </div>
      </div>

      {isUser && (
        <div className="ml-3 order-3 shrink-0 mt-0.5">
          {user?.profileImage && !userImgError ? (
            <img
              src={user.profileImage}
              alt={user.name || 'User'}
              loading="lazy"
              onError={() => setUserImgError(true)}
              className="w-8 h-8 rounded-full object-cover border border-[rgba(200,162,95,0.35)]"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#1b1916] border border-[rgba(200,162,95,0.35)] flex items-center justify-center text-xs font-semibold text-[#d9b878]">
              {user?.name ? (
                user.name.charAt(0).toUpperCase()
              ) : (
                <User className="w-3.5 h-3.5 text-[#b7aea0]" />
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default MessageBubble;
