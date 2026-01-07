import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Clock, Star, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ChatInterface from '../components/chat/ChatInterface';
import { chatAPI, astrologersAPI } from '../utils/api';
import { useAuth } from '../utils/auth';

const Chat = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState(null);
  const [astrologerIdFromUrl, setAstrologerIdFromUrl] = useState(null);
  const [isStartingChat, setIsStartingChat] = useState(false);

  useEffect(() => {
    const astrologerId = searchParams.get('astrologer');
    if (astrologerId) {
      setAstrologerIdFromUrl(astrologerId);
    }
    
    if (user) {
      fetchChatHistory();
    }
  }, [user, searchParams]);

  // Refetch chat history when user navigates back to this page
  useEffect(() => {
    const handleFocus = () => {
      if (user && !selectedChat) {
        fetchChatHistory();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user, selectedChat]);

  const fetchChatHistory = async () => {
    setIsLoading(true);
    try {
      const response = await chatAPI.getHistory();
      setChatHistory(response.data.chats || []);
    } catch (error) {
      console.error('Error fetching chat history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChat = async (astrologerId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setIsStartingChat(true);
    try {
      const response = await chatAPI.start({ astrologerId });
      navigate(`/chat/${response.data.chat._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start chat');
    } finally {
      setIsStartingChat(false);
    }
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      });
    }
  };

  const getLastMessage = (chat) => {
    if (!chat.messages || chat.messages.length === 0) {
      return 'No messages yet';
    }
    const lastMsg = chat.messages[chat.messages.length - 1];
    return lastMsg.message.length > 50 
      ? lastMsg.message.substring(0, 50) + '...' 
      : lastMsg.message;
  };

  const activeChats = chatHistory.filter(chat => chat.status === 'active');
  const pastChats = chatHistory.filter(chat => chat.status !== 'active');

  // If we have a direct chat ID in URL, show that chat
  if (window.location.pathname.includes('/chat/') && window.location.pathname !== '/chat') {
    return <ChatInterface />;
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Chat</h1>
          <p className="text-gray-600">
            Connect with astrologers for personalized guidance
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Chat List */}
          <div className="lg:w-96 flex-shrink-0">
            {/* Start New Chat Card */}
            {astrologerIdFromUrl && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-6 mb-6 text-white"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Ready to Chat?</h3>
                  <MessageSquare className="w-6 h-6" />
                </div>
                <p className="mb-6 text-white/90">
                  Start a new chat session with your selected astrologer
                </p>
                <button
                  onClick={() => handleStartChat(astrologerIdFromUrl)}
                  disabled={isStartingChat}
                  className="w-full bg-white text-yellow-600 font-bold py-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
                >
                  {isStartingChat ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      Starting Chat...
                    </>
                  ) : (
                    'Start Chat Session'
                  )}
                </button>
              </motion.div>
            )}

            {/* Active Chats */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">Active Chats</h3>
                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded">
                  {activeChats.length}
                </span>
              </div>
              
              {isLoading ? (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 text-yellow-500 animate-spin mx-auto mb-4" />
                  <p className="text-gray-600">Loading chats...</p>
                </div>
              ) : activeChats.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No active chats</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Start a new chat from astrologers page
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeChats.map((chat) => (
                    <motion.div
                      key={chat._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => navigate(`/chat/${chat._id}`)}
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={chat.astrologerId?.profileImage}
                            alt={chat.astrologerId?.name}
                            loading="lazy"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <h4 className="font-medium text-gray-800">
                              {chat.astrologerId?.name}
                            </h4>
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-green-500" />
                              <span className="text-xs text-gray-500">Online</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">
                            {formatTime(chat.startTime)}
                          </div>
                          <div className="text-xs font-medium text-yellow-600">
                            ₹{chat.astrologerId?.pricePerMinute}/min
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {getLastMessage(chat)}
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Past Chats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">Past Chats</h3>
              
              {pastChats.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No past chats</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pastChats.slice(0, 5).map((chat) => (
                    <div
                      key={chat._id}
                      onClick={() => navigate(`/chat/${chat._id}`)}
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={chat.astrologerId?.profileImage}
                            alt={chat.astrologerId?.name}
                            loading="lazy"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <h4 className="font-medium text-gray-800">
                              {chat.astrologerId?.name}
                            </h4>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500 fill-current" />
                              <span className="text-xs text-gray-500">
                                {chat.astrologerId?.rating}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatTime(chat.endTime || chat.startTime)}
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600 truncate flex-1 mr-4">
                          {getLastMessage(chat)}
                        </p>
                        {chat.rating && (
                          <div className="flex items-center text-xs">
                            <span className="text-yellow-600 font-medium">
                              Rated {chat.rating}/5
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {pastChats.length > 5 && (
                <button
                  onClick={() => {}}
                  className="w-full mt-4 py-2 text-center text-yellow-600 hover:text-yellow-700 font-medium"
                >
                  View All ({pastChats.length})
                </button>
              )}
            </div>
          </div>

          {/* Right Column - Chat Interface or Welcome */}
          <div className="flex-1">
            {selectedChat ? (
              <ChatInterface chatId={selectedChat._id} />
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-xl p-8 h-full"
              >
                <div className="text-center max-w-2xl mx-auto py-12">
                  <div className="w-24 h-24 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-8">
                    <MessageSquare className="w-12 h-12 text-white" />
                  </div>
                  
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">
                    Welcome to VedaVerse Chat
                  </h2>
                  
                  <p className="text-gray-600 text-lg mb-8">
                    Connect with expert astrologers for personalized guidance on love, career, health, and more.
                    Start by selecting a chat from the left or begin a new conversation.
                  </p>

                  <div className="grid md:grid-cols-3 gap-6 mb-12">
                    {[
                      {
                        icon: '💬',
                        title: 'Live Chat',
                        description: 'Instant messaging with real astrologers'
                      },
                      {
                        icon: '🎯',
                        title: 'Personalized',
                        description: 'Guidance based on your birth chart'
                      },
                      {
                        icon: '🔒',
                        title: 'Private & Secure',
                        description: 'Your conversations are confidential'
                      }
                    ].map((feature, index) => (
                      <div key={index} className="text-center p-6 bg-gray-50 rounded-xl">
                        <div className="text-3xl mb-4">{feature.icon}</div>
                        <h4 className="font-bold text-gray-800 mb-2">{feature.title}</h4>
                        <p className="text-gray-600 text-sm">{feature.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => navigate('/astrologers')}
                      className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
                    >
                      Browse Astrologers
                    </button>
                    {activeChats.length > 0 && (
                      <button
                        onClick={() => activeChats[0] && navigate(`/chat/${activeChats[0]._id}`)}
                        className="px-8 py-3 border-2 border-yellow-500 text-yellow-600 font-bold rounded-lg hover:bg-yellow-50 transition-colors"
                      >
                        Continue Latest Chat
                      </button>
                    )}
                  </div>
                </div>

                {/* Tips Section */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
                    Tips for Better Consultation
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl">
                      <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">Prepare Your Questions</h4>
                        <p className="text-gray-600 text-sm">
                          Have specific questions ready to make the most of your consultation time.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-green-50 rounded-xl">
                      <AlertCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">Share Birth Details</h4>
                        <p className="text-gray-600 text-sm">
                          Provide accurate birth date, time, and place for precise astrological analysis.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-xl">
                      <AlertCircle className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">Be Open Minded</h4>
                        <p className="text-gray-600 text-sm">
                          Astrology provides guidance, not absolute predictions. Keep an open mind.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-yellow-50 rounded-xl">
                      <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">Follow Up</h4>
                        <p className="text-gray-600 text-sm">
                          You can always schedule follow-up sessions for additional guidance.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;