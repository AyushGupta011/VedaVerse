import React from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCheck, Clock } from 'lucide-react';

const MessageBubble = ({ message, isUser, astrologer, isSending = false }) => {
  const timestamp = new Date(message.timestamp);
  const formattedTime = timestamp.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && astrologer && (
        <div className="mr-3">
          <img
            src={astrologer.profileImage}
            alt={astrologer.name}
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>
      )}

      <div className={`max-w-[70%] ${isUser ? 'order-1' : 'order-2'}`}>
        {!isUser && astrologer && (
          <div className="mb-1 ml-2">
            <span className="text-sm font-medium text-gray-700">
              {astrologer.name}
            </span>
          </div>
        )}

        <div
          className={`relative rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-br-none'
              : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
          }`}
        >
          <p className="text-sm md:text-base whitespace-pre-wrap break-words">
            {message.message}
          </p>

          {/* Status Indicators */}
          <div className={`flex items-center justify-end mt-2 space-x-1 ${
            isUser ? 'text-yellow-100' : 'text-gray-500'
          }`}>
            <span className="text-xs">{formattedTime}</span>
            {isUser && (
              <>
                {isSending ? (
                  <Clock className="w-3 h-3" />
                ) : (
                  <CheckCheck className="w-3 h-3" />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {isUser && (
        <div className="ml-3 order-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {localStorage.getItem('user')?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MessageBubble;