import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Clock,
  Star,
  Loader2,
  Volume2,
  ShieldCheck,
  Compass,
  ArrowUpRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ChatInterface from '../components/chat/ChatInterface';
import { ZodiacWheel } from '../components/chat/CosmicThinking';
import { KundliMiniChart } from '../components/astrology/CelestialArt';
import {
  HairlineDraw,
  RevealSection,
  RevealText,
  RevealWords,
} from '../components/common/MotionPrimitives';
import { chatAPI } from '../utils/api';
import { useAuth } from '../utils/auth';

const Chat = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedChat] = useState(null);
  const [astrologerIdFromUrl, setAstrologerIdFromUrl] = useState(null);
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [showAllPastChats, setShowAllPastChats] = useState(false);

  useEffect(() => {
    const astrologerId = searchParams.get('astrologer');
    if (astrologerId) {
      setAstrologerIdFromUrl(astrologerId);
    }

    if (user) {
      fetchChatHistory();
    }
  }, [user, searchParams]);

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

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getLastMessage = (chat) => {
    if (!chat.messages || chat.messages.length === 0) return 'No messages yet';
    const lastMsg = chat.messages[chat.messages.length - 1];
    return lastMsg.message.length > 56
      ? lastMsg.message.substring(0, 56) + '...'
      : lastMsg.message;
  };

  const activeChats = chatHistory.filter((chat) => chat.status === 'active');
  const pastChats = chatHistory.filter((chat) => chat.status !== 'active');
  const visiblePastChats = showAllPastChats ? pastChats : pastChats.slice(0, 5);

  if (window.location.pathname.includes('/chat/') && window.location.pathname !== '/chat') {
    return <ChatInterface />;
  }

  return (
    <div className="vv-page min-h-screen pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="pb-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <RevealText className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                Workspace
              </RevealText>
              <h1 className="vv-serif text-4xl sm:text-5xl font-normal text-[#f5efe6]">
                <RevealText delay={0.08}>Consultations</RevealText>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="text-sm text-[#b7aea0] mt-1.5"
              >
                Resume active sessions or revisit transcripts from past readings.
              </motion.p>
            </div>
            <button
              onClick={() => navigate('/astrologers')}
              className="vv-btn-gold inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm shrink-0 cursor-pointer"
            >
              New consultation
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <HairlineDraw delay={0.22} className="mt-8" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Column - Conversations List */}
          <div className="lg:col-span-4 space-y-6">
            {astrologerIdFromUrl && (
              <div className="vv-panel rounded-xl p-5 border-[rgba(200,162,95,0.35)]">
                <h3 className="vv-serif text-xl text-[#f5efe6] mb-1">Start selected session</h3>
                <p className="text-xs text-[#b7aea0] mb-4 leading-relaxed">
                  Begin a new text and voice consultation with your chosen astrologer.
                </p>
                <button
                  onClick={() => handleStartChat(astrologerIdFromUrl)}
                  disabled={isStartingChat}
                  className="vv-btn-gold w-full py-2.5 rounded-lg text-sm flex items-center justify-center cursor-pointer"
                >
                  {isStartingChat ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Starting...
                    </>
                  ) : (
                    'Start session'
                  )}
                </button>
              </div>
            )}

            {/* Active Chats */}
            <div className="vv-panel rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[rgba(237,227,206,0.08)] flex items-center justify-between bg-[#110f0d]">
                <h2 className="vv-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#c8a25f]">
                  Active
                </h2>
                <span className="vv-mono text-xs text-[#f5efe6]">{activeChats.length}</span>
              </div>

              {isLoading ? (
                <div className="py-10 flex flex-col items-center">
                  <ZodiacWheel size={32} className="mb-2" />
                  <p className="vv-mono text-[11px] text-[#7d7468]">LOADING</p>
                </div>
              ) : activeChats.length === 0 ? (
                <div className="py-10 px-4 text-center">
                  <MessageSquare className="w-5 h-5 text-[#5c554c] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#f5efe6]">No active sessions</p>
                  <p className="text-xs text-[#7d7468] mt-0.5">
                    Pick an astrologer to begin.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[rgba(237,227,206,0.07)]">
                  {activeChats.map((chat) => (
                    <button
                      key={chat._id}
                      type="button"
                      onClick={() => navigate(`/chat/${chat._id}`)}
                      className="w-full text-left p-4 hover:bg-[#1b1916] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={chat.astrologerId?.profileImage}
                              alt={chat.astrologerId?.name}
                              loading="lazy"
                              className="w-9 h-9 rounded-full object-cover border border-[rgba(200,162,95,0.35)]"
                            />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#141210]" />
                          </div>
                          <span className="text-sm font-medium text-[#f5efe6] truncate">
                            {chat.astrologerId?.name}
                          </span>
                        </div>
                        <span className="vv-mono text-[11px] text-[#d9b878] shrink-0 ml-2">
                          ₹{chat.astrologerId?.pricePerMinute}/m
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pl-11">
                        <p className="text-xs text-[#b7aea0] truncate">{getLastMessage(chat)}</p>
                        <span className="vv-mono text-[10px] text-[#7d7468] shrink-0">
                          {formatTime(chat.startTime)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Past Chats */}
            <div className="vv-panel rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[rgba(237,227,206,0.08)] flex items-center justify-between bg-[#110f0d]">
                <h2 className="vv-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#7d7468]">
                  History
                </h2>
                <span className="vv-mono text-xs text-[#7d7468]">{pastChats.length}</span>
              </div>

              {pastChats.length === 0 ? (
                <div className="py-10 px-4 text-center">
                  <Clock className="w-5 h-5 text-[#5c554c] mx-auto mb-2" />
                  <p className="text-sm text-[#7d7468]">No past sessions yet</p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-[rgba(237,227,206,0.07)]">
                    {visiblePastChats.map((chat) => (
                      <button
                        key={chat._id}
                        type="button"
                        onClick={() => navigate(`/chat/${chat._id}`)}
                        className="w-full text-left p-4 hover:bg-[#1b1916] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={chat.astrologerId?.profileImage}
                              alt={chat.astrologerId?.name}
                              loading="lazy"
                              className="w-8 h-8 rounded-full object-cover border border-[rgba(237,227,206,0.12)] shrink-0"
                            />
                            <span className="text-sm font-medium text-[#f5efe6] truncate">
                              {chat.astrologerId?.name}
                            </span>
                          </div>
                          <span className="vv-mono text-[10px] text-[#7d7468] shrink-0 ml-2">
                            {formatTime(chat.endTime || chat.startTime)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pl-10">
                          <p className="text-xs text-[#7d7468] truncate">{getLastMessage(chat)}</p>
                          {chat.rating && (
                            <span className="inline-flex items-center gap-0.5 vv-mono text-[10px] text-[#d9b878] shrink-0">
                              <Star className="w-3 h-3 fill-[#c8a25f] text-[#c8a25f]" />
                              {chat.rating}
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                  {pastChats.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllPastChats((prev) => !prev)}
                      className="w-full py-2.5 text-xs font-medium text-[#d4b06c] hover:text-[#e2c68c] border-t border-[rgba(237,227,206,0.08)] hover:bg-[#1b1916] transition-colors cursor-pointer"
                    >
                      {showAllPastChats ? 'Show less' : `View all ${pastChats.length} sessions`}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Column - Welcome Panel with Interactive Kundli */}
          <div className="lg:col-span-8">
            {selectedChat ? (
              <ChatInterface chatId={selectedChat._id} />
            ) : (
              <RevealSection
                y={18}
                className="vv-panel rounded-2xl p-6 sm:p-10 h-full flex flex-col justify-between"
              >
                <div className="grid md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-7">
                    <p className="vv-mono text-[10px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                      Private Reading Room
                    </p>
                    <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6] leading-tight mb-3">
                      <RevealWords text="Vedic consultations in" inView={false} delay={0.12} stagger={0.06} />{' '}
                      <RevealText delay={0.28}>
                        <span className="italic text-[#d4b06c]">text and voice.</span>
                      </RevealText>
                    </h2>
                    <p className="text-sm text-[#b7aea0] leading-relaxed mb-7">
                      Open an active thread from the left or choose a specialist. Responses draw from birth details, classical house placements, and retrieved Vedic knowledge.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => navigate('/astrologers')}
                        className="vv-btn-gold px-5 py-2.5 rounded-lg text-sm cursor-pointer"
                      >
                        Browse astrologers
                      </button>
                      {activeChats.length > 0 && (
                        <button
                          onClick={() => navigate(`/chat/${activeChats[0]._id}`)}
                          className="vv-btn-ghost px-5 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
                        >
                          Resume latest session
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <KundliMiniChart compact />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-5 pt-8 mt-8 border-t border-[rgba(237,227,206,0.08)]">
                  {[
                    {
                      icon: Volume2,
                      title: 'Spoken replies',
                      desc: 'Inline waveform playback with auto-play and mute controls.',
                    },
                    {
                      icon: Compass,
                      title: 'Chart-grounded',
                      desc: 'Incorporates saved birth details and Vedic knowledge.',
                    },
                    {
                      icon: ShieldCheck,
                      title: 'Private ledger',
                      desc: 'Per-minute tracking with transcripts isolated to your account.',
                    },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i}>
                        <Icon className="w-4 h-4 text-[#c8a25f] mb-2" />
                        <h3 className="text-sm font-medium text-[#f5efe6] mb-1">{item.title}</h3>
                        <p className="text-xs text-[#7d7468] leading-relaxed">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </RevealSection>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
