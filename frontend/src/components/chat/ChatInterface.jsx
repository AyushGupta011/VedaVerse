import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Phone,
  Video,
  Star,
  Clock,
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Volume2,
  VolumeX,
  LogOut,
  CornerDownLeft,
  ChevronDown,
} from 'lucide-react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { chatAPI, astrologersAPI } from '../../utils/api';
import { useAuth } from '../../utils/auth';
import MessageBubble from './MessageBubble';
import CosmicThinking, { ZodiacWheel } from './CosmicThinking';
import LiveVoiceCallModal from './LiveVoiceCallModal';
import { KundliMiniChart } from '../astrology/CelestialArt';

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
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [showVoiceCallModal, setShowVoiceCallModal] = useState(false);
  const [callMode, setCallMode] = useState('voice'); // 'voice' | 'video'
  const [isEndingChat, setIsEndingChat] = useState(false);
  const [sidebarImgError, setSidebarImgError] = useState(false);

  // Voice TTS playback state
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [activeAudioId, setActiveAudioId] = useState(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [blockedAudioId, setBlockedAudioId] = useState(null);

  const quickSuggestions = [
    'Can you check my career growth this year?',
    'What do you see about my love life?',
    'Any remedies for health and stress?',
    'When is a good time to change jobs?',
    'How will my finances look in the next 6 months?',
    'Do you need my birth details to proceed?',
  ];

  const splitAstroMessage = (text) => {
    if (!text) return [];
    const cleaned = text.replace(/\r\n/g, '\n');
    const sentences = cleaned
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const maxLen = 140;
    const chunks = [];

    sentences.forEach((sentence) => {
      if (sentence.length <= maxLen) {
        chunks.push(sentence);
      } else {
        for (let i = 0; i < sentence.length; i += maxLen) {
          chunks.push(sentence.slice(i, i + maxLen));
        }
      }
    });

    return chunks.length ? chunks : [text];
  };

  const socketRef = useRef();
  const headerMenuRef = useRef(null);
  const messagesEndRef = useRef();
  const messagesContainerRef = useRef();
  const durationIntervalRef = useRef();
  const astroTimeoutsRef = useRef([]);
  const autoEndTriggeredRef = useRef(false);
  const audioRef = useRef(null);
  const activeAudioIdRef = useRef(null);
  const isVoiceEnabledRef = useRef(isVoiceEnabled);
  const autoScrollRef = useRef(true);
  const seenMessageSigsRef = useRef(new Set());
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    isVoiceEnabledRef.current = isVoiceEnabled;
    if (!isVoiceEnabled) {
      stopCurrentAudio();
    }
  }, [isVoiceEnabled]);

  useEffect(() => {
    autoScrollRef.current = autoScroll;
  }, [autoScroll]);

  useEffect(() => {
    activeAudioIdRef.current = activeAudioId;
  }, [activeAudioId]);

  useEffect(() => {
    if (!showHeaderMenu) return;
    const handleOutsideClick = (event) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(event.target)) {
        setShowHeaderMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [showHeaderMenu]);

  const stopCurrentAudio = () => {
    if (audioRef.current) {
      audioRef.current.ontimeupdate = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    setActiveAudioId(null);
    setAudioProgress(0);
  };

  const playMessageAudio = (msgId, audioSrc) => {
    if (!audioSrc) return;

    if (activeAudioIdRef.current === msgId && audioRef.current) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();
    setBlockedAudioId(null);

    const audio = new Audio(audioSrc);
    audioRef.current = audio;
    setActiveAudioId(msgId);
    setAudioProgress(0);

    audio.ontimeupdate = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setAudioProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      if (audioRef.current === audio) {
        stopCurrentAudio();
      }
    };

    audio.onerror = () => {
      if (audioRef.current === audio) {
        stopCurrentAudio();
      }
    };

    audio.play().catch((err) => {
      console.warn('Audio playback prevented:', err?.message || err);
      if (audioRef.current === audio) {
        stopCurrentAudio();
        setBlockedAudioId(msgId);
      }
    });
  };

  const handleToggleAudio = (msg) => {
    const msgId = msg._id || `${msg.sender}-${msg.timestamp}`;
    playMessageAudio(msgId, msg.audio);
  };

  useEffect(() => {
    const seenSigs = seenMessageSigsRef.current;
    let cancelled = false;
    initializeChat(() => cancelled);
    return () => {
      cancelled = true;
      if (socketRef.current) {
        socketRef.current.off('connect');
        socketRef.current.off('connect_error');
        socketRef.current.off('receive_message');
        socketRef.current.off('typing');
        socketRef.current.off('chat_ended');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      astroTimeoutsRef.current.forEach((t) => clearTimeout(t));
      astroTimeoutsRef.current = [];
      stopCurrentAudio();
      seenSigs.clear();
    };
  }, [chatId]);

  // Fallback sync in case a Socket.IO event is missed during reconnects
  useEffect(() => {
    if (!chatId || !chatSession || chatSession.status !== 'active') return;
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg || lastMsg.sender !== 'user') return;

    const poll = setInterval(async () => {
      try {
        const res = await chatAPI.getChat(chatId);
        const serverMsgs = res?.data?.chat?.messages || [];
        const serverLast = serverMsgs[serverMsgs.length - 1];
        if (
          serverLast?.sender === 'astrologer' &&
          !messages.some(
            (m) =>
              m._id === serverLast._id ||
              (m.sender === 'astrologer' && m.message === serverLast.message)
          )
        ) {
          setMessages(serverMsgs);
          setIsTyping(false);
          if (serverLast.audio && isVoiceEnabledRef.current) {
            playMessageAudio(serverLast._id, serverLast.audio);
          }
          if (autoScrollRef.current) scrollToBottom();
        }
      } catch {
        // ignore transient poll errors
      }
    }, 1500);

    return () => clearInterval(poll);
  }, [chatId, chatSession, messages]);

  useEffect(() => {
    if (astrologer?.pricePerMinute && sessionDuration > 0) {
      const cost = Math.ceil(sessionDuration / 60) * astrologer.pricePerMinute;
      setEstimatedCost(cost);
    }
  }, [astrologer, sessionDuration]);

  const initializeChat = async (isCancelled = () => false) => {
    setIsLoading(true);
    autoEndTriggeredRef.current = false;
    seenMessageSigsRef.current.clear();

    try {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }

      const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
        transports: ['websocket', 'polling'],
        reconnection: true,
      });
      socketRef.current = socket;

      const joinRoom = () => {
        if (chatId) socket.emit('join_chat', String(chatId));
      };

      socket.on('connect', joinRoom);
      socket.on('connect_error', (err) => {
        console.warn('Socket connection warning:', err?.message || err);
      });
      socket.on('receive_message', handleNewMessage);
      socket.on('typing', handleTyping);
      socket.on('chat_ended', handleChatEnded);

      if (chatId) {
        joinRoom();
        await fetchChatDetails(isCancelled);
      } else {
        await startNewChat();
      }
    } catch (error) {
      if (!isCancelled()) {
        console.error('Error initializing chat:', error);
        toast.error('Failed to initialize chat. Please try again.');
      }
    } finally {
      if (!isCancelled()) {
        setIsLoading(false);
      }
    }
  };

  const fetchChatDetails = async (isCancelled = () => false) => {
    if (!chatId) return;
    try {
      const response = await chatAPI.getChat(chatId);
      if (isCancelled()) return;
      const { chat } = response.data;

      setChatSession(chat);
      setMessages(chat.messages || []);
      const last = chat.messages?.[chat.messages.length - 1];
      setIsTyping(chat.status === 'active' && last?.sender === 'user');

      const astroData = chat?.astrologerId;
      if (astroData && typeof astroData === 'object' && astroData._id) {
        setAstrologer(astroData);
      } else if (astroData) {
        const astroResponse = await astrologersAPI.getById(astroData);
        setAstrologer(astroResponse.data);
      } else {
        setAstrologer(null);
      }

      if (chat.status === 'active') {
        startDurationTimer(chat.startTime || chat.startedAt);
      }
    } catch (error) {
      console.error('Error fetching chat details:', error);
    }
  };

  const startNewChat = async () => {
    navigate('/astrologers');
  };

  const startDurationTimer = (startTime) => {
    const start = new Date(startTime);

    durationIntervalRef.current = setInterval(() => {
      const now = new Date();
      const duration = Math.floor((now - start) / 1000);
      setSessionDuration(duration);

      setEstimatedCost((prev) => {
        if (astrologer?.pricePerMinute) {
          return Math.ceil(duration / 60) * astrologer.pricePerMinute;
        }
        return prev;
      });
    }, 1000);
  };

  const handleNewMessage = (data) => {
    if (data.sender === 'user' && data.isEcho) return;

    const ts = new Date(data.timestamp || Date.now());
    const signature = `${data.sender}|${data.message}|${Math.floor(ts.getTime() / 1000)}`;
    if (seenMessageSigsRef.current.has(signature)) return;
    seenMessageSigsRef.current.add(signature);

    const base = {
      sender: data.sender,
      timestamp: ts,
      astrologerName: data.astrologerName,
      astrologerImage: data.astrologerImage,
    };

    if (data.sender !== 'astrologer') {
      setMessages((prev) => [
        ...prev,
        {
          ...base,
          _id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          message: data.message,
          delayMs: 0,
        },
      ]);
      setIsTyping(false);
      if (autoScrollRef.current) scrollToBottom();
      return;
    }

    if (data.audio) {
      const msgId = data._id || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setMessages((prev) => {
        if (prev.some((m) => m.sender === 'astrologer' && m.message === data.message && Math.abs(new Date(m.timestamp) - ts) < 5000)) {
          return prev;
        }
        return [
          ...prev,
          {
            ...base,
            _id: msgId,
            message: data.message,
            audio: data.audio,
            delayMs: 0,
          },
        ];
      });
      setIsTyping(false);
      if (autoScrollRef.current) scrollToBottom();

      if (isVoiceEnabledRef.current) {
        playMessageAudio(msgId, data.audio);
      }
      return;
    }

    const segments = splitAstroMessage(data.message);
    astroTimeoutsRef.current.forEach((t) => clearTimeout(t));
    astroTimeoutsRef.current = [];

    let cumulativeDelay = 0;
    const interGap = 1500;

    segments.forEach((segment, idx) => {
      const delay = cumulativeDelay;
      cumulativeDelay += interGap;

      const timeoutId = setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            ...base,
            _id: `${Date.now()}-${idx}-${Math.random().toString(16).slice(2)}`,
            message: segment,
            delayMs: 1,
          },
        ]);
        if (autoScrollRef.current) scrollToBottom();
      }, delay);

      astroTimeoutsRef.current.push(timeoutId);
    });

    setIsTyping(false);
  };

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
    stopCurrentAudio();
    autoEndTriggeredRef.current = true;
    toast(data.message || 'Chat session has ended.');
    setChatSession((prev) => (prev ? { ...prev, status: 'ended' } : prev));
    setShowEndChatModal(false);
    setShowRatingModal(true);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !chatSession) return;

    const messageToSend = inputMessage.trim();
    setInputMessage('');

    const tempMessage = {
      _id: `temp-${Date.now()}`,
      sender: 'user',
      message: messageToSend,
      timestamp: new Date(),
      isSending: true,
    };

    setMessages((prev) => [...prev, tempMessage]);
    setIsTyping(true);
    if (autoScrollRef.current) scrollToBottom();
    setShowSuggestions(false);

    if (socketRef.current) {
      socketRef.current.emit('typing', { chatId: chatSession._id });
    }

    try {
      await chatAPI.sendMessage(chatSession._id, messageToSend);

      setMessages((prev) =>
        prev.map((msg) => (msg._id === tempMessage._id ? { ...msg, isSending: false } : msg))
      );
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
      setIsTyping(false);
      setMessages((prev) => prev.filter((msg) => msg._id !== tempMessage._id));
    }
  };

  const endChat = async () => {
    if (isEndingChat || !chatSession?._id) return;
    setIsEndingChat(true);
    try {
      const response = await chatAPI.endChat(chatSession._id);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      stopCurrentAudio();

      const { duration, totalCost, wallet } = response.data;
      if (wallet !== undefined) {
        updateProfile({ wallet });
      }

      setShowEndChatModal(false);
      toast.success(`Session ended · ${duration} min · ₹${totalCost} · Balance ₹${wallet}`);
      autoEndTriggeredRef.current = true;
      setChatSession((prev) => (prev ? { ...prev, status: 'ended' } : prev));
      setShowRatingModal(true);
    } catch (error) {
      console.error('Error ending chat:', error);
      toast.error(error.response?.data?.message || 'Failed to end chat session.');
      setShowEndChatModal(false);
    } finally {
      setIsEndingChat(false);
    }
  };

  const handleAutoEnd = async () => {
    if (!chatSession?._id) return;
    try {
      const response = await chatAPI.endChat(chatSession._id);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      stopCurrentAudio();

      const { duration, totalCost, wallet } = response.data;
      if (wallet !== undefined) {
        updateProfile({ wallet });
      }

      toast.error(
        `Chat ended due to insufficient balance. Duration: ${duration} min | Cost: ₹${totalCost}`
      );
      autoEndTriggeredRef.current = true;
      setChatSession((prev) => (prev ? { ...prev, status: 'ended' } : prev));
      setShowRatingModal(true);
    } catch (error) {
      console.error('Auto end chat failed:', error);
      toast.error('Chat ended due to low wallet, but we could not confirm with the server.');
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const scrollToBottom = (instant = false) => {
    const container = messagesContainerRef.current;
    if (container && typeof container.scrollTo === 'function') {
      try {
        container.scrollTo({ top: container.scrollHeight, behavior: instant ? 'auto' : 'smooth' });
        return;
      } catch {
        // fallback below
      }
    }
    messagesEndRef.current?.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
  };

  const submitReview = async () => {
    if (!chatSession?._id) {
      navigate('/chat', { replace: true });
      return;
    }

    try {
      setIsSubmittingReview(true);
      const response = await chatAPI.review(chatSession._id, {
        rating,
        comment: reviewText.trim() || undefined,
      });

      const updatedRating = response?.data?.astrologer?.rating;
      if (updatedRating && astrologer) {
        setAstrologer((prev) => (prev ? { ...prev, rating: updatedRating } : prev));
      }

      toast.success('Thanks for your feedback!');
      setShowRatingModal(false);
      navigate('/chat', { replace: true });
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(error.response?.data?.message || 'Failed to submit rating. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const threshold = 80;
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    setAutoScroll(distanceFromBottom <= threshold);
  };

  useEffect(() => {
    if (autoScroll) {
      scrollToBottom();
    }
  }, [messages, isTyping, autoScroll]);

  useEffect(() => {
    if (!chatSession || chatSession.status !== 'active') return;
    if (autoEndTriggeredRef.current) return;

    const walletBalance = typeof user?.wallet === 'number' ? user.wallet : null;
    if (walletBalance === null) return;

    if (estimatedCost >= walletBalance) {
      autoEndTriggeredRef.current = true;
      handleAutoEnd();
    }
  }, [estimatedCost, user?.wallet, chatSession]);

  if (isLoading) {
    return (
      <div className="vv-page flex items-center justify-center h-[100dvh] pt-16">
        <div className="text-center flex flex-col items-center">
          <ZodiacWheel size={56} className="mb-4" />
          <p className="vv-serif text-xl text-[#f5efe6]">Preparing consultation</p>
          <p className="vv-mono text-[11px] text-[#7d7468] mt-1">CONNECTING TO WORKSPACE</p>
        </div>
      </div>
    );
  }

  if (!chatSession) {
    return (
      <div className="vv-page flex items-center justify-center h-[100dvh] pt-16 px-4">
        <div className="vv-panel rounded-2xl p-8 text-center max-w-md w-full">
          <h2 className="vv-serif text-2xl text-[#f5efe6] mb-2">Session not found</h2>
          <p className="text-[#b7aea0] mb-6 text-sm">
            We couldn&apos;t load this consultation. Choose an astrologer to start a new session.
          </p>
          <button
            onClick={() => navigate('/astrologers')}
            className="vv-btn-gold px-5 py-2.5 rounded-lg text-sm cursor-pointer"
          >
            Browse astrologers
          </button>
        </div>
      </div>
    );
  }

  const isSpeaking = Boolean(activeAudioId);

  return (
    <div className="vv-page flex h-[100dvh] pt-16 overflow-hidden">
      {/* Left Consultation Inspector */}
      <aside className="hidden lg:flex flex-col w-72 bg-[#110f0d] border-r border-[rgba(237,227,206,0.09)] shrink-0 overflow-y-auto vv-scrollbar">
        <div className="px-5 py-4 border-b border-[rgba(237,227,206,0.08)]">
          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b7aea0] hover:text-[#f5efe6] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All consultations
          </button>
        </div>

        {/* Astrologer Profile */}
        {astrologer && (
          <div className="p-5 border-b border-[rgba(237,227,206,0.08)]">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative shrink-0">
                {astrologer.profileImage && !sidebarImgError ? (
                  <img
                    src={astrologer.profileImage}
                    alt={astrologer.name}
                    loading="lazy"
                    onError={() => setSidebarImgError(true)}
                    className={`w-12 h-12 rounded-full object-cover border ${
                      isSpeaking
                        ? 'border-[#d4b06c] ring-2 ring-[rgba(200,162,95,0.22)]'
                        : 'border-[rgba(200,162,95,0.35)]'
                    }`}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#1b1916] border border-[rgba(200,162,95,0.35)] flex items-center justify-center font-semibold text-[#d9b878]">
                    {astrologer.name?.charAt(0).toUpperCase() || 'A'}
                  </div>
                )}
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#110f0d] ${
                    astrologer.isOnline ? 'bg-emerald-400' : 'bg-[#5c554c]'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <h3 className="vv-serif text-lg font-medium text-[#f5efe6] truncate leading-tight">
                  {astrologer.name}
                </h3>
                <div className="flex items-center gap-1 mt-1 text-xs">
                  <Star className="w-3.5 h-3.5 text-[#c8a25f] fill-[#c8a25f]" />
                  <span className="vv-mono font-medium text-[#f5efe6]">{astrologer.rating}</span>
                  <span className="vv-mono text-[#7d7468]">({astrologer.totalRatings})</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#7d7468]">Rate</span>
                <span className="vv-mono font-medium text-[#d9b878]">
                  ₹{astrologer.pricePerMinute}/min
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7d7468]">Experience</span>
                <span className="vv-mono text-[#f5efe6]">{astrologer.experience} yrs</span>
              </div>
            </div>

            {astrologer.specializations?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3.5">
                {astrologer.specializations.slice(0, 3).map((spec, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#1b1916] text-[#d9b878]/90 border border-[rgba(200,162,95,0.2)]"
                  >
                    {spec.charAt(0).toUpperCase() + spec.slice(1)}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Session Telemetry */}
        <div className="p-5 border-b border-[rgba(237,227,206,0.08)]">
          <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f] mb-3">
            Session
          </p>
          <div className="grid grid-cols-2 gap-2.5 mb-3.5">
            <div className="rounded-lg bg-[#171512] border border-[rgba(237,227,206,0.08)] px-3 py-2">
              <p className="vv-mono text-[9px] uppercase text-[#7d7468] mb-1">Elapsed</p>
              <p className="vv-mono text-sm font-medium text-[#f5efe6] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#c8a25f]" />
                {formatDuration(sessionDuration)}
              </p>
            </div>
            <div className="rounded-lg bg-[#171512] border border-[rgba(237,227,206,0.08)] px-3 py-2">
              <p className="vv-mono text-[9px] uppercase text-[#7d7468] mb-1">Estimate</p>
              <p className="vv-mono text-sm font-medium text-[#d9b878]">₹{estimatedCost}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#7d7468]">Status</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium capitalize ${
                  chatSession.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/25'
                    : 'bg-[#1b1916] text-[#b7aea0] border border-[rgba(237,227,206,0.1)]'
                }`}
              >
                {chatSession.status === 'active' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
                {chatSession.status}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#7d7468]">Voice auto-play</span>
              <button
                type="button"
                onClick={() => setIsVoiceEnabled((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                  isVoiceEnabled ? 'bg-[#d4b06c]' : 'bg-[#2c2822]'
                }`}
                role="switch"
                aria-checked={isVoiceEnabled}
                aria-label="Toggle voice auto-play"
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
                    isVoiceEnabled
                      ? 'translate-x-4.5 bg-[#120f0a]'
                      : 'translate-x-0.5 bg-[#8f8679]'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Compact Chart Reference */}
        <div className="p-5 border-b border-[rgba(237,227,206,0.08)]">
          <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-3">
            House Reference
          </p>
          <KundliMiniChart compact />
        </div>

        {/* Actions */}
        <div className="p-5 mt-auto space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                stopCurrentAudio();
                setCallMode('voice');
                setShowVoiceCallModal(true);
              }}
              className="vv-btn-ghost py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 hover:border-[rgba(200,162,95,0.45)] hover:text-[#d9b878] disabled:opacity-40 cursor-pointer"
              disabled={!astrologer?.isOnline}
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </button>
            <button
              type="button"
              onClick={() => {
                stopCurrentAudio();
                setCallMode('video');
                setShowVoiceCallModal(true);
              }}
              className="vv-btn-ghost py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 hover:border-[rgba(200,162,95,0.45)] hover:text-[#d9b878] disabled:opacity-40 cursor-pointer"
              disabled={!astrologer?.isOnline}
            >
              <Video className="w-3.5 h-3.5" />
              Video
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowEndChatModal(true)}
            className="w-full py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            End session
          </button>
        </div>
      </aside>

      {/* Main Conversation Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0d0c0b]">
        {/* Header */}
        <div className="relative z-30 bg-[#110f0d]/95 backdrop-blur-md border-b border-[rgba(237,227,206,0.09)] px-3 sm:px-6 h-16 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="lg:hidden p-1.5 rounded-lg text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] cursor-pointer"
              aria-label="Back to sessions"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {astrologer && (
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0 lg:hidden">
                  <img
                    src={astrologer.profileImage}
                    alt={astrologer.name}
                    loading="lazy"
                    className="w-9 h-9 rounded-full object-cover border border-[rgba(200,162,95,0.35)]"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#110f0d] ${
                      astrologer.isOnline ? 'bg-emerald-400' : 'bg-[#5c554c]'
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h2 className="vv-serif text-xl font-medium text-[#f5efe6] truncate">
                      {astrologer.name}
                    </h2>
                    <span
                      className={`hidden sm:inline-flex items-center gap-1.5 vv-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
                        isTyping
                          ? 'bg-[rgba(200,162,95,0.14)] text-[#d9b878] border border-[rgba(200,162,95,0.32)]'
                          : isSpeaking
                          ? 'bg-[rgba(200,162,95,0.14)] text-[#d9b878] border border-[rgba(200,162,95,0.32)]'
                          : astrologer.isOnline
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                          : 'bg-[#1b1916] text-[#7d7468]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isTyping
                            ? 'bg-[#d9b878] animate-pulse'
                            : isSpeaking
                            ? 'bg-[#d9b878]'
                            : astrologer.isOnline
                            ? 'bg-emerald-400'
                            : 'bg-[#5c554c]'
                        }`}
                      />
                      {isTyping
                        ? 'Typing...'
                        : isSpeaking
                        ? 'Speaking'
                        : astrologer.isOnline
                        ? 'Online'
                        : 'Offline'}
                    </span>
                  </div>
                  {astrologer.specializations?.length > 0 && (
                    <p className="text-[11px] text-[#7d7468] truncate capitalize">
                      {astrologer.specializations.join(' · ')}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopCurrentAudio();
                setCallMode('voice');
                setShowVoiceCallModal(true);
              }}
              disabled={!astrologer?.isOnline}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-[rgba(200,162,95,0.1)] text-[#d9b878] border-[rgba(200,162,95,0.3)] hover:bg-[rgba(200,162,95,0.18)] disabled:opacity-40 transition-colors cursor-pointer"
              title="Start live voice call"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live call</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCurrentAudio();
                setCallMode('video');
                setShowVoiceCallModal(true);
              }}
              disabled={!astrologer?.isOnline}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-[#171512] text-[#d9b878] border-[rgba(200,162,95,0.28)] hover:bg-[rgba(200,162,95,0.14)] disabled:opacity-40 transition-colors cursor-pointer"
              title="Start live video call"
              aria-label="Start live video call"
            >
              <Video className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Video</span>
            </button>

            <button
              type="button"
              onClick={() => setIsVoiceEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                isVoiceEnabled
                  ? 'bg-[rgba(200,162,95,0.12)] text-[#d9b878] border-[rgba(200,162,95,0.35)]'
                  : 'bg-[#171512] text-[#7d7468] border-[rgba(237,227,206,0.1)] hover:text-[#f5efe6]'
              }`}
              title={isVoiceEnabled ? 'Mute voice replies' : 'Unmute voice replies'}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isVoiceEnabled ? 'Voice on' : 'Muted'}</span>
            </button>

            <div className="hidden md:flex items-center gap-3 pl-3 ml-1 border-l border-[rgba(237,227,206,0.09)] vv-mono text-xs">
              <span className="text-[#b7aea0]">{formatDuration(sessionDuration)}</span>
              <span className="text-[#d9b878] font-medium">₹{estimatedCost}</span>
            </div>

            {chatSession.status === 'active' && (
              <button
                type="button"
                onClick={() => setShowEndChatModal(true)}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium transition-colors cursor-pointer"
                aria-label="End session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>End</span>
              </button>
            )}

            <div className="relative" ref={headerMenuRef}>
              <button
                type="button"
                onClick={() => setShowHeaderMenu((prev) => !prev)}
                className="p-2 rounded-lg text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
                aria-label="Session options"
                aria-expanded={showHeaderMenu}
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {showHeaderMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-1.5 w-44 vv-panel rounded-xl p-1 shadow-2xl z-50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsVoiceEnabled((prev) => !prev);
                        setShowHeaderMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
                    >
                      {isVoiceEnabled ? (
                        <VolumeX className="w-3.5 h-3.5 text-[#7d7468]" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#d4b06c]" />
                      )}
                      {isVoiceEnabled ? 'Mute voice' : 'Unmute voice'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowHeaderMenu(false);
                        setShowEndChatModal(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      End session
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          <div
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 md:px-6 py-6 vv-scrollbar"
          >
            <div className="max-w-3xl mx-auto">
              {messages.length === 0 && !isTyping && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <ZodiacWheel size={52} className="mb-4" />
                  <p className="vv-serif text-2xl text-[#f5efe6]">Begin your consultation</p>
                  <p className="text-sm text-[#7d7468] mt-1 max-w-sm">
                    Ask about career transitions, relationships, birth chart placements, or remedies.
                  </p>
                </div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((message, index) => {
                  const msgId = message._id || `${message.sender}-${message.timestamp}-${index}`;
                  const derivedAstrologer =
                    astrologer ||
                    (message.astrologerImage || message.astrologerName
                      ? { profileImage: message.astrologerImage, name: message.astrologerName }
                      : null);

                  const msgDate = new Date(message.timestamp);
                  const prevDate = index > 0 ? new Date(messages[index - 1].timestamp) : null;
                  const showDateChip =
                    !Number.isNaN(msgDate.getTime()) &&
                    (!prevDate || msgDate.toDateString() !== prevDate.toDateString());
                  const dateLabel = (() => {
                    if (!showDateChip) return '';
                    const today = new Date();
                    const yesterday = new Date();
                    yesterday.setDate(today.getDate() - 1);
                    if (msgDate.toDateString() === today.toDateString()) return 'Today';
                    if (msgDate.toDateString() === yesterday.toDateString()) return 'Yesterday';
                    return msgDate.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    });
                  })();

                  return (
                    <React.Fragment key={msgId}>
                      {showDateChip && (
                        <div className="flex justify-center my-4">
                          <span className="vv-mono text-[10px] uppercase tracking-wider px-3 py-1 rounded-full bg-[#171512] border border-[rgba(237,227,206,0.09)] text-[#7d7468]">
                            {dateLabel}
                          </span>
                        </div>
                      )}
                      <MessageBubble
                        message={message}
                        isUser={message.sender === 'user'}
                        astrologer={derivedAstrologer}
                        user={user}
                        isSending={message.isSending}
                        isAudioPlaying={activeAudioId === msgId}
                        audioProgress={activeAudioId === msgId ? audioProgress : 0}
                        isAudioBlocked={blockedAudioId === msgId}
                        onToggleAudio={handleToggleAudio}
                      />
                    </React.Fragment>
                  );
                })}
              </AnimatePresence>

              <AnimatePresence>
                {isTyping && <CosmicThinking astrologerName={astrologer?.name} />}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>
          </div>

          <AnimatePresence>
            {!autoScroll && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                onClick={() => {
                  setAutoScroll(true);
                  scrollToBottom();
                }}
                className="absolute bottom-4 right-5 w-9 h-9 rounded-full vv-panel border-[rgba(200,162,95,0.4)] text-[#d9b878] flex items-center justify-center shadow-xl hover:bg-[#1b1916] cursor-pointer z-10"
                aria-label="Scroll to latest message"
              >
                <ChevronDown className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Composer */}
        <div className="bg-[#110f0d] border-t border-[rgba(237,227,206,0.09)] px-4 py-3 shrink-0">
          <div className="max-w-3xl mx-auto relative">
            <AnimatePresence>
              {showSuggestions && chatSession.status === 'active' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 bottom-full mb-2 vv-panel rounded-xl p-3 z-20"
                >
                  <p className="vv-mono text-[10px] uppercase tracking-[0.12em] text-[#c8a25f] mb-2 px-1">
                    Suggested questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickSuggestions.map((text, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setInputMessage(text);
                          setShowSuggestions(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1b1916] hover:bg-[#24201a] text-[#ece4d8] text-xs border border-[rgba(237,227,206,0.1)] hover:border-[rgba(200,162,95,0.35)] transition-colors cursor-pointer"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2 rounded-xl border border-[rgba(237,227,206,0.12)] bg-[#171512] focus-within:border-[rgba(200,162,95,0.45)] px-2.5 py-2 transition-colors">
              <button
                type="button"
                className="p-1.5 rounded-lg text-[#7d7468] hover:text-[#f5efe6] hover:bg-[#23201c] transition-colors cursor-pointer"
                aria-label="Attach file"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 140)}
                placeholder="Ask about your chart, career, or relationships..."
                className="flex-1 bg-transparent text-sm text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none py-1 disabled:opacity-50"
                disabled={chatSession.status !== 'active'}
              />

              <button
                type="button"
                onClick={sendMessage}
                disabled={!inputMessage.trim() || chatSession.status !== 'active'}
                className="vv-btn-gold p-2 rounded-lg shrink-0 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-1.5 flex items-center justify-between vv-mono text-[10px] text-[#7d7468] px-1">
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft className="w-3 h-3" />
                {chatSession.status === 'active' ? 'ENTER TO SEND' : 'SESSION ENDED'}
              </span>
              <span>VOICE: {isVoiceEnabled ? 'AUTO-PLAY ON' : 'MUTED'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* End Chat Modal */}
      <AnimatePresence>
        {showEndChatModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[3500] flex items-center justify-center bg-black/65 backdrop-blur-sm px-4"
            onClick={() => setShowEndChatModal(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              className="vv-panel rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">End consultation?</h3>
              <p className="text-sm text-[#b7aea0] mb-6 leading-relaxed">
                Final charges are calculated from your session duration ({formatDuration(sessionDuration)} elapsed, est. ₹{estimatedCost}).
              </p>
              <div className="flex gap-2.5 justify-end">
                <button
                  onClick={() => setShowEndChatModal(false)}
                  disabled={isEndingChat}
                  className="vv-btn-ghost px-4 py-2 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  Continue
                </button>
                <button
                  onClick={endChat}
                  disabled={isEndingChat}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isEndingChat ? 'Ending...' : 'End session'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {showRatingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[3500] flex items-center justify-center bg-black/65 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              className="vv-panel rounded-2xl p-6 sm:p-7 max-w-md w-full"
            >
              <div className="mb-5">
                <h3 className="vv-serif text-2xl text-[#f5efe6] mb-1">
                  Rate this consultation
                </h3>
                <p className="text-sm text-[#b7aea0]">
                  Your rating helps maintain guidance quality across VedaVerse.
                </p>
              </div>

              <div className="flex items-center gap-1.5 mb-5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      rating >= value ? 'text-[#d4b06c]' : 'text-[#3a342c] hover:text-[#7d7468]'
                    }`}
                    aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                  >
                    <Star className="w-7 h-7 fill-current" />
                  </button>
                ))}
              </div>

              <div className="mb-5">
                <label className="vv-mono block text-[10px] uppercase tracking-wider text-[#7d7468] mb-1.5">
                  Notes (optional)
                </label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={3}
                  className="w-full bg-[#1b1916] text-[#f5efe6] placeholder:text-[#7d7468] border border-[rgba(237,227,206,0.12)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[rgba(200,162,95,0.45)]"
                  placeholder="Share what was most helpful..."
                />
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  onClick={() => {
                    setShowRatingModal(false);
                    navigate('/chat', { replace: true });
                  }}
                  className="vv-btn-ghost px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                  disabled={isSubmittingReview}
                >
                  Skip
                </button>
                <button
                  onClick={submitReview}
                  disabled={isSubmittingReview}
                  className="vv-btn-gold px-4 py-2 rounded-lg text-sm cursor-pointer"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit rating'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Bidirectional Voice & Video Call Studio (Gemini 4 Live) */}
      <LiveVoiceCallModal
        isOpen={showVoiceCallModal}
        onClose={() => setShowVoiceCallModal(false)}
        astrologer={astrologer}
        chatId={chatSession?._id || chatId}
        initialMode={callMode}
      />
    </div>
  );
};

export default ChatInterface;
