import React from 'react';
import { motion } from 'framer-motion';
import { CheckCheck, Clock, User } from 'lucide-react';

const MessageBubble = ({ message, isUser, astrologer, user, isSending = false }) => {
  const timestamp = new Date(message.timestamp);
  const formattedTime = timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const [visible, setVisible] = React.useState(!message.delayMs);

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
    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-br-none'
    : 'bg-white text-gray-800 rounded-bl-none shadow-sm';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && astrologer && (
        <div className="mr-3">
          <img
            src={astrologer.profileImage}
            alt={astrologer.name}
            loading="lazy"
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>
      )}

      <div className={`max-w-[70%] ${isUser ? 'order-1' : 'order-2'}`}>
        {!isUser && astrologer?.name && (
          <div className="mb-1 ml-2 text-sm font-medium text-slate-700">{astrologer.name}</div>
        )}

        <div className={`relative rounded-2xl px-4 py-3 ${bubbleClasses}`}>
          <p className="text-sm md:text-base whitespace-pre-wrap break-words">{message.message}</p>

          <div className="mt-2 flex items-center gap-2 text-xs opacity-85">
            <span>{formattedTime}</span>
            {isUser && (isSending ? <Clock className="w-3 h-3" /> : <CheckCheck className="w-3 h-3" />)}
          </div>
        </div>
      </div>

      {isUser && (
        <div className="ml-3 order-3">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name || 'User'}
              loading="lazy"
              className="w-8 h-8 rounded-full object-cover border-2 border-amber-500"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 flex items-center justify-center border-2 border-amber-500">
              {user?.name ? (
                <span className="text-white font-bold text-sm">{user.name.charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4 text-white" />
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default MessageBubble;