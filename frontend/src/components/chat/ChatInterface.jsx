import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Phone, Video, User, Star, Clock, X, MoreVertical, Paperclip, Smile } from 'lucide-react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { chatAPI, astrologersAPI } from '../../utils/api';
import { useAuth } from '../../utils/auth';
import MessageBubble from './MessageBubble';

const ChatInterface = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [astrologer, setAstrologer] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [chatSession, setChatSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [showEndChatModal, setShowEndChatModal] = useState(false);
  
  const socketRef = useRef();
  const messagesEndRef = useRef();
  const durationIntervalRef = useRef();

  useEffect(() => {
    initializeChat();
    return () => {
      if (socketRef.current) {
        socketRef.current.off('receive_message');
        socketRef.current.off('typing');
        socketRef.current.off('chat_ended');
        socketRef.current.disconnect();
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [chatId]);

  // Recalculate cost when astrologer data loads
  useEffect(() => {
    if (astrologer?.pricePerMinute && sessionDuration > 0) {
      const cost = Math.ceil(sessionDuration / 60) * astrologer.pricePerMinute;
      setEstimatedCost(cost);
    }
  }, [astrologer, sessionDuration]);

  const initializeChat = async () => {
    setIsLoading(true);
    
    try {
      // Disconnect old socket if exists
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      
      // Connect to socket
      socketRef.current = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
      
      if (chatId) {
        // Join existing chat
        socketRef.current.emit('join_chat', chatId);
        await fetchChatDetails(chatId);
      }else{
        // Start a new chat session
        await startNewChat();
      }
      
      // Setup socket listeners (fresh, no duplicates)
      socketRef.current.on('receive_message', handleNewMessage);
      socketRef.current.on('typing', handleTyping);
      socketRef.current.on('chat_ended', handleChatEnded);
      
    } catch (error) {
      console.error('Error initializing chat:', error);
      toast.error('Failed to initialize chat. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchChatDetails = async () => {
    if (!chatId) return;
    try {
      const response = await chatAPI.getChat(chatId);
      const { chat } = response.data;

      setChatSession(chat);
      setMessages(chat.messages || []);

      // Handle astrologer details whether populated or just an ID
      const astroData = chat?.astrologerId;
      if (astroData && typeof astroData === 'object' && astroData._id) {
        setAstrologer(astroData);
      } else if (astroData) {
        const astroResponse = await astrologersAPI.getById(astroData);
        setAstrologer(astroResponse.data);
      } else {
        setAstrologer(null);
      }

      // Start duration timer
      if (chat.status === 'active') {
        startDurationTimer(chat.startTime || chat.startedAt);
      }
    } catch (error) {
      console.error('Error fetching chat details:', error);
    }
  };

  // Fallback when opened without chatId
  const startNewChat = async () => {
    navigate('/astrologers');
  };

  const startDurationTimer = (startTime) => {
    const start = new Date(startTime);
    
    durationIntervalRef.current = setInterval(() => {
      const now = new Date();
      const duration = Math.floor((now - start) / 1000); // in seconds
      setSessionDuration(duration);
      
      // Update cost calculation - will recalculate when astrologer data loads
      setEstimatedCost(prev => {
        if (astrologer?.pricePerMinute) {
          return Math.ceil(duration / 60) * astrologer.pricePerMinute;
        }
        return prev;
      });
    }, 1000);
  };

  const handleNewMessage = (data) => {
  if (data.sender === 'user' && data.isEcho) return;

    setMessages(prev => {
      // Check if message already exists (prevent duplicates)
      const messageExists = prev.some(msg => 
        msg.sender === data.sender && 
        msg.message === data.message &&
        Math.abs(new Date(msg.timestamp) - new Date(data.timestamp)) < 1000
      );
      
      if (messageExists) {
        return prev; // Don't add duplicate
      }
      
      return [...prev, {
        _id: Date.now().toString(),
        sender: data.sender,
        message: data.message,
        timestamp: new Date(data.timestamp || Date.now()),
        astrologerName: data.astrologerName,
        astrologerImage: data.astrologerImage
      }];
    });
    setIsTyping(false);
    scrollToBottom();
  };

  // const handleTyping = () => {
  //   setIsTyping(true);
  //   setTimeout(() => setIsTyping(false), 2000);
  // };
  const handleTyping = (data) => {
  if (data?.done) {
    setIsTyping(false);
    return;
  }

  if (data?.chatId === chatId) {
    setIsTyping(true);
  }
};


  const handleChatEnded = (data) => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
    }
    toast.info(data.message || 'Chat session has ended.');
    navigate('/chat');
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !chatSession) return;

    const messageToSend = inputMessage.trim();
    setInputMessage('');
    
    // Optimistically add message to UI
    const tempMessage = {
      _id: `temp-${Date.now()}`,
      sender: 'user',
      message: messageToSend,
      timestamp: new Date(),
      isSending: true
    };
    
    setMessages(prev => [...prev, tempMessage]);
    scrollToBottom();
    
    // Emit typing indicator
    socketRef.current.emit('typing', { chatId: chatSession._id });

    try {
      await chatAPI.sendMessage(chatSession._id, messageToSend);
      
      // Update message status
      setMessages(prev => prev.map(msg => 
        msg._id === tempMessage._id 
          ? { ...msg, isSending: false }
          : msg
      ));
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
      
      // Remove failed message
      setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
    }
  };

  const endChat = async () => {
    try {
      const response = await chatAPI.endChat(chatSession._id);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      
      // Show cost details
      const { duration, totalCost, wallet } = response.data;
      
      // Update user wallet in context
      if (wallet !== undefined) {
        updateProfile({ wallet });
      }
      
      setShowEndChatModal(false);
      toast.success(`Chat ended! Duration: ${duration} min | Cost: ₹${totalCost} | Wallet: ₹${wallet}`);
      
      // Navigate back and refresh chat history
      navigate('/chat', { replace: true });
    } catch (error) {
      console.error('Error ending chat:', error);
      toast.error(error.response?.data?.message || 'Failed to end chat session.');
      setShowEndChatModal(false);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading chat session...</p>
        </div>
      </div>
    );
  }

  if (!chatSession) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No active chat session found.</p>
          <button
            onClick={() => navigate('/astrologers')}
            className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
          >
            Browse Astrologers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen pt-20 bg-gray-50">
      {/* Sidebar */}
      <div className="hidden lg:flex flex-col w-80 bg-white border-r border-gray-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Chat Session</h2>
            <button
              onClick={() => navigate('/chat')}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Astrologer Info */}
          {astrologer && (
            <div className="mb-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className="relative">
                  <img
                    src={astrologer.profileImage}
                    alt={astrologer.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-yellow-500"
                  />
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${astrologer.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{astrologer.name}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{astrologer.rating}</span>
                    <span className="text-gray-500 text-sm">({astrologer.totalRatings})</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-bold text-yellow-600">₹{astrologer.pricePerMinute}/min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Experience:</span>
                  <span>{astrologer.experience} years</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Specializations:</span>
                  <div className="text-right">
                    {astrologer.specializations?.slice(0, 2).map((spec, idx) => (
                      <div key={idx} className="text-sm text-gray-700">
                        {spec.charAt(0).toUpperCase() + spec.slice(1)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Session Info */}
          <div className="bg-yellow-50 rounded-xl p-4 mb-6">
            <h4 className="font-bold text-gray-700 mb-3">Session Details</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Duration:</span>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-bold">{formatDuration(sessionDuration)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Estimated Cost:</span>
                <span className="font-bold text-yellow-600">₹{estimatedCost}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${chatSession.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {chatSession.status}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => setShowEndChatModal(true)}
              className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
            >
              End Chat Session
            </button>
            <div className="flex space-x-3">
              <button
                className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                disabled={!astrologer?.isOnline}
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </button>
              <button
                className="flex-1 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                disabled={!astrologer?.isOnline}
              >
                <Video className="w-4 h-4" />
                <span>Video</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="lg:hidden">
              <button
                onClick={() => navigate('/chat')}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {astrologer && (
              <div className="flex items-center space-x-3">
                <img
                  src={astrologer.profileImage}
                  alt={astrologer.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h2 className="font-bold text-lg">{astrologer.name}</h2>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${astrologer.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
                    <p className="text-sm text-gray-600">
                      {astrologer.isOnline ? 'Online' : 'Offline'} • {astrologer.specializations?.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-600">Session Time</div>
                <div className="font-bold">{formatDuration(sessionDuration)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Estimated</div>
                <div className="font-bold text-yellow-600">₹{estimatedCost}</div>
              </div>
            </div>
            <button className="text-gray-500 hover:text-gray-700">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-b from-gray-50 to-gray-100">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence>
                  {messages.map((message, index) => {
                const derivedAstrologer = astrologer || (message.astrologerImage || message.astrologerName
                  ? { profileImage: message.astrologerImage, name: message.astrologerName }
                  : null);
                return (
                  <MessageBubble
                    key={`${message.sender}-${message.timestamp}-${index}`}
                    message={message}
                    isUser={message.sender === 'user'}
                    astrologer={derivedAstrologer}
                    isSending={message.isSending}
                  />
                );
              })}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-2 mb-4"
              >
                <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <div className="bg-white rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150" />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white border-t p-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center space-x-3">
              <button className="text-gray-500 hover:text-gray-700 p-2">
                <Paperclip className="w-5 h-5" />
              </button>
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type your message here..."
                  className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  disabled={chatSession.status !== 'active'}
                />
                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700">
                  <Smile className="w-5 h-5" />
                </button>
              </div>
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || chatSession.status !== 'active'}
                className={`p-3 rounded-full transition-all ${
                  inputMessage.trim() && chatSession.status === 'active'
                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-2 text-center">
              <p className="text-xs text-gray-500">
                {chatSession.status === 'active' 
                  ? 'Press Enter to send • Your message will be answered by a real astrologer'
                  : 'This chat session has ended'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* End Chat Confirmation Modal */}
      <AnimatePresence>
        {showEndChatModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={() => setShowEndChatModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                  <Phone className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  End Chat Session?
                </h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to end this chat session? The total cost will be calculated based on your chat duration.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowEndChatModal(false)}
                    className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    No, Continue
                  </button>
                  <button
                    onClick={endChat}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-lg hover:shadow-xl"
                  >
                    Yes, End Chat
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatInterface;