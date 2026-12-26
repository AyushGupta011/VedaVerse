import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SwitchCamera,
  MonitorUp,
  MonitorOff,
  PhoneOff,
  MessageSquareText,
  X,
  Send,
  Headphones,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SimliClient, LogLevel } from 'simli-client';
import { callsAPI } from '../../utils/api';
import { useAuth } from '../../utils/auth';
import {
  createMicCapture,
  createLiveAudioPlayer,
  base64Pcm16ResampleToUint8,
} from '../../utils/liveAudio';
import { createVideoCapture, isScreenShareSupported } from '../../utils/liveVideo';
import AnimatedPortraitStage from './AnimatedPortraitStage';

const VIDEO_RATE_MULTIPLIER = 1.5;

const formatClock = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const computeDefaultRate = (baseRate, isVideo) => {
  const safeBase = Number(baseRate) || 0;
  if (safeBase <= 0) return 0;
  return isVideo ? Math.round(safeBase * VIDEO_RATE_MULTIPLIER) : safeBase;
};

const LiveVoiceCallModal = ({
  isOpen,
  onClose,
  astrologer,
  chatId = null,
  initialMode = 'voice',
}) => {
  const { user, updateProfile } = useAuth();
  const isVideoMode = initialMode === 'video';
  const defaultRate = computeDefaultRate(astrologer?.pricePerMinute, isVideoMode);
  const screenShareAvailable = isScreenShareSupported();

  const [phase, setPhase] = useState('connecting'); // connecting | active | error | ended
  const [errorMsg, setErrorMsg] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [videoSource, setVideoSource] = useState('off'); // off | camera | screen
  const [facingMode, setFacingMode] = useState('user'); // user | environment
  const [isSwitchingVideo, setIsSwitchingVideo] = useState(false);
  const [activeRate, setActiveRate] = useState(defaultRate);
  const [avatarStatus, setAvatarStatus] = useState('idle'); // idle | connecting | live | fallback
  const [avatarSpeaking, setAvatarSpeaking] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isAiEnding, setIsAiEnding] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [aiLevel, setAiLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [walletBalance, setWalletBalance] = useState(null);
  const [toolStatus, setToolStatus] = useState(null);
  const [showTranscript, setShowTranscript] = useState(true);
  const [transcripts, setTranscripts] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [imgError, setImgError] = useState(false);
  const [summary, setSummary] = useState(null);

  const wsRef = useRef(null);
  const setupCompleteRef = useRef(false);
  const micRef = useRef(null);
  const videoRef = useRef(null);
  const previewVideoRef = useRef(null);
  const previewStreamRef = useRef(null);
  const simliRef = useRef(null);
  const simliActiveRef = useRef(false);
  const avatarVideoRef = useRef(null);
  const avatarAudioRef = useRef(null);
  const playerRef = useRef(null);
  const callIdRef = useRef(null);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);
  const transcriptsRef = useRef([]);
  const turnFinalizedRef = useRef({ user: true, astrologer: true });
  const endingRef = useRef(false);
  const aiEndingRef = useRef(false);
  const aiEndTimerRef = useRef(null);
  const lowBalanceWarnedRef = useRef(false);
  const autoEndTriggeredRef = useRef(false);
  const sessionTokenRef = useRef(0);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    transcriptsRef.current = transcripts;
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  // Keep self-preview <video> synced whenever the active camera/screen stream changes
  useEffect(() => {
    const el = previewVideoRef.current;
    if (!el) return;
    if (videoSource !== 'off' && previewStreamRef.current) {
      el.srcObject = previewStreamRef.current;
      el.play().catch(() => {});
    } else {
      el.srcObject = null;
    }
  }, [videoSource, facingMode, phase]);

  const appendTranscript = useCallback((role, text) => {
    if (!text) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      const canMerge = last && last.role === role && !turnFinalizedRef.current[role];
      if (canMerge) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: `${last.text}${text}`,
        };
        return updated;
      }
      turnFinalizedRef.current[role] = false;
      const other = role === 'user' ? 'astrologer' : 'user';
      turnFinalizedRef.current[other] = true;
      return [...prev, { role, text, timestamp: new Date().toISOString() }];
    });
  }, []);

  const cleanupMediaAndSocket = useCallback(() => {
    setupCompleteRef.current = false;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (aiEndTimerRef.current) {
      clearTimeout(aiEndTimerRef.current);
      aiEndTimerRef.current = null;
    }
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        ws.close(1000, 'Call ended');
      } catch {
        // ignore close errors
      }
    }
    if (micRef.current) {
      micRef.current.stop();
      micRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.destroy();
      videoRef.current = null;
    }
    previewStreamRef.current = null;
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = null;
    }
    simliActiveRef.current = false;
    if (simliRef.current) {
      const client = simliRef.current;
      simliRef.current = null;
      client.stop().catch(() => {});
    }
    if (playerRef.current) {
      playerRef.current.close();
      playerRef.current = null;
    }
    setVideoSource('off');
    setIsSwitchingVideo(false);
    setAvatarStatus('idle');
    setAvatarSpeaking(false);
    setIsAiSpeaking(false);
    setIsAiEnding(false);
    setMicLevel(0);
    setAiLevel(0);
    setToolStatus(null);
  }, []);

  const finalizeCallOnServer = useCallback(
    async (endedBy = 'user') => {
      const activeCallId = callIdRef.current;
      if (!activeCallId) return null;
      callIdRef.current = null;
      try {
        const res = await callsAPI.end(activeCallId, {
          transcripts: transcriptsRef.current,
          endedBy,
        });
        if (typeof res?.data?.wallet === 'number') {
          updateProfile({ wallet: res.data.wallet });
        }
        return res.data;
      } catch (err) {
        console.error('Failed to finalize call:', err);
        return null;
      }
    },
    [updateProfile]
  );

  const handleEndCall = useCallback(
    async (reason = 'user') => {
      if (endingRef.current) return;
      endingRef.current = true;
      aiEndingRef.current = false;
      sessionTokenRef.current += 1;
      const elapsedSnapshot = elapsedRef.current;
      cleanupMediaAndSocket();
      const res = await finalizeCallOnServer(reason);
      setSummary(
        res
          ? { ...res, endedBy: res.endedBy || reason }
          : {
              endedBy: reason,
              durationSeconds: elapsedSnapshot,
              durationMinutes:
                elapsedSnapshot < 5 && transcriptsRef.current.length === 0
                  ? 0
                  : Math.max(1, Math.ceil(elapsedSnapshot / 60)),
              totalCost: 0,
              transcriptCount: transcriptsRef.current.length,
            }
      );
      setPhase('ended');
    },
    [cleanupMediaAndSocket, finalizeCallOnServer]
  );

  const startLiveCall = useCallback(async () => {
    if (!astrologer?._id) return;

    const myToken = ++sessionTokenRef.current;
    cleanupMediaAndSocket();
    endingRef.current = false;
    aiEndingRef.current = false;
    lowBalanceWarnedRef.current = false;
    autoEndTriggeredRef.current = false;
    setupCompleteRef.current = false;
    setPhase('connecting');
    setErrorMsg('');
    setSummary(null);
    setIsMuted(false);
    setVideoSource('off');
    setFacingMode('user');
    setIsSwitchingVideo(false);
    setActiveRate(defaultRate);
    setIsAiEnding(false);
    setElapsed(0);
    setToolStatus(null);
    setTranscripts([]);
    setWalletBalance(typeof user?.wallet === 'number' ? user.wallet : null);
    turnFinalizedRef.current = { user: true, astrologer: true };

    // 1. Unlock playback immediately while near user click gesture
    const player = createLiveAudioPlayer({
      sampleRate: 24000,
      onLevel: (lvl) => setAiLevel(lvl),
      onSpeakingChange: (speaking) => setIsAiSpeaking(speaking),
    });
    playerRef.current = player;
    await player.unlock().catch(() => {});

    // 2. Request JWT-authenticated call session + single-use constrained ephemeral token
    let sessionData;
    try {
      const res = await callsAPI.start({
        astrologerId: astrologer._id,
        chatId: chatId || undefined,
        mode: isVideoMode ? 'ai-live-video' : 'ai-live-voice',
      });
      sessionData = res.data;
    } catch (err) {
      if (myToken !== sessionTokenRef.current) return;
      const msg =
        err.response?.data?.message ||
        `Unable to start ${isVideoMode ? 'video' : 'voice'} call right now.`;
      setErrorMsg(msg);
      setPhase('error');
      cleanupMediaAndSocket();
      return;
    }

    if (myToken !== sessionTokenRef.current) {
      cleanupMediaAndSocket();
      return;
    }

    callIdRef.current = sessionData.callId;
    if (typeof sessionData.ratePerMinute === 'number' && sessionData.ratePerMinute > 0) {
      setActiveRate(sessionData.ratePerMinute);
    }
    if (typeof sessionData.wallet === 'number') {
      setWalletBalance(sessionData.wallet);
    }

    // 2b. Start live talking AI avatar over WebRTC when configured for video calls
    if (isVideoMode) {
      const simliCfg = sessionData.simli;
      if (simliCfg?.enabled && simliCfg.sessionToken && avatarVideoRef.current && avatarAudioRef.current) {
        setAvatarStatus('connecting');
        const simli = new SimliClient(
          simliCfg.sessionToken,
          avatarVideoRef.current,
          avatarAudioRef.current,
          null,
          LogLevel.ERROR,
          'livekit'
        );
        simliRef.current = simli;

        simli.on('start', () => {
          if (myToken !== sessionTokenRef.current) return;
          simliActiveRef.current = true;
          setAvatarStatus('live');
        });
        simli.on('speaking', () => {
          if (myToken === sessionTokenRef.current) setAvatarSpeaking(true);
        });
        simli.on('silent', () => {
          if (myToken === sessionTokenRef.current) setAvatarSpeaking(false);
        });
        simli.on('error', (detail) => {
          if (myToken !== sessionTokenRef.current || endingRef.current) return;
          console.warn('Avatar stream error, using portrait fallback:', detail);
          simliActiveRef.current = false;
          setAvatarSpeaking(false);
          setAvatarStatus('fallback');
        });
        simli.on('startup_error', (msg) => {
          if (myToken !== sessionTokenRef.current || endingRef.current) return;
          console.warn('Avatar startup unavailable, using portrait fallback:', msg);
          simliActiveRef.current = false;
          setAvatarSpeaking(false);
          setAvatarStatus('fallback');
        });
        simli.on('stop', () => {
          if (myToken !== sessionTokenRef.current) return;
          simliActiveRef.current = false;
          setAvatarSpeaking(false);
        });

        // Start in background and give it a brief head start so the opening greeting lip-syncs
        const avatarStartPromise = simli.start().catch((avatarErr) => {
          if (myToken !== sessionTokenRef.current) return;
          console.warn('Avatar connection failed, falling back to portrait:', avatarErr?.message || avatarErr);
          simliActiveRef.current = false;
          setAvatarStatus('fallback');
        });
        await Promise.race([
          avatarStartPromise,
          new Promise((resolve) => setTimeout(resolve, 6500)),
        ]);
        if (myToken !== sessionTokenRef.current) {
          simli.stop().catch(() => {});
          return;
        }
      } else {
        setAvatarStatus('fallback');
      }
    }

    // 3. Capture microphone PCM @ 16kHz (only streams after setupComplete)
    let mic;
    try {
      mic = await createMicCapture({
        onLevel: (lvl) => setMicLevel(lvl),
        onChunk: (base64Pcm) => {
          if (
            setupCompleteRef.current &&
            !aiEndingRef.current &&
            wsRef.current?.readyState === WebSocket.OPEN
          ) {
            wsRef.current.send(
              JSON.stringify({
                realtimeInput: {
                  audio: {
                    data: base64Pcm,
                    mimeType: 'audio/pcm;rate=16000',
                  },
                },
              })
            );
          }
        },
      });
    } catch (micErr) {
      if (myToken !== sessionTokenRef.current) return;
      const msg =
        micErr?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow mic access in your browser and retry.'
          : micErr?.message || 'Could not access your microphone.';
      setErrorMsg(msg);
      setPhase('error');
      cleanupMediaAndSocket();
      await finalizeCallOnServer('system');
      return;
    }

    if (myToken !== sessionTokenRef.current) {
      mic.stop();
      return;
    }
    micRef.current = mic;

    // 3b. Prepare camera/screen frame capture for video consultations (downscaled JPEG ~1 fps)
    if (isVideoMode) {
      const videoCapture = createVideoCapture({
        fps: 1,
        maxSize: 640,
        quality: 0.72,
        onFrame: (base64Jpeg) => {
          if (
            setupCompleteRef.current &&
            !aiEndingRef.current &&
            wsRef.current?.readyState === WebSocket.OPEN
          ) {
            wsRef.current.send(
              JSON.stringify({
                realtimeInput: {
                  video: {
                    data: base64Jpeg,
                    mimeType: 'image/jpeg',
                  },
                },
              })
            );
          }
        },
        onStreamChange: ({ stream, source, facingMode: nextFacing, endedByBrowser }) => {
          if (myToken !== sessionTokenRef.current) return;
          previewStreamRef.current = stream || null;
          setVideoSource(source || 'off');
          if (nextFacing) setFacingMode(nextFacing);
          if (previewVideoRef.current) {
            previewVideoRef.current.srcObject = stream || null;
            if (stream) {
              previewVideoRef.current.play().catch(() => {});
            }
          }
          if (endedByBrowser) {
            toast('Screen sharing stopped.');
          }
        },
      });
      videoRef.current = videoCapture;
    }

    // 4. Connect directly using single-use ephemeral token (zero audio/video relayed through our servers)
    const token = sessionData.ephemeralToken;
    const baseWsUrl = sessionData.wsUrl;
    if (!token || !baseWsUrl) {
      setErrorMsg(
        `${isVideoMode ? 'Video' : 'Voice'} consultation is temporarily unavailable. Please try again shortly.`
      );
      setPhase('error');
      cleanupMediaAndSocket();
      await finalizeCallOnServer('system');
      return;
    }

    const ws = new WebSocket(`${baseWsUrl}?access_token=${encodeURIComponent(token)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (myToken !== sessionTokenRef.current) {
        ws.close(1000);
        return;
      }
      // All system instructions, voice, and tool rules are locked server-side inside the ephemeral token
      ws.send(
        JSON.stringify({
          setup: {
            model: `models/${sessionData.model || 'gemini-4-live'}`,
          },
        })
      );
    };

    ws.onmessage = async (event) => {
      if (myToken !== sessionTokenRef.current) return;
      let msg;
      try {
        const raw = typeof event.data === 'string' ? event.data : await event.data.text();
        msg = JSON.parse(raw);
      } catch {
        return;
      }

      if (msg.setupComplete && !setupCompleteRef.current) {
        setupCompleteRef.current = true;
        setPhase('active');
        if (!timerRef.current) {
          timerRef.current = setInterval(() => {
            setElapsed((prev) => prev + 1);
          }, 1000);
        }

        // Seed recent chat context + trigger natural warm opening greeting
        const turns = (sessionData.chatHistory || [])
          .filter((m) => m?.content && String(m.content).trim())
          .slice(-6)
          .map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: String(m.content).trim() }],
          }));

        const callerName = (sessionData.callerName || '').trim();
        turns.push({
          role: 'user',
          parts: [
            {
              text: isVideoMode
                ? `The caller${callerName ? ` named ${callerName}` : ''} just connected to a live video call with you. ` +
                  'Greet them warmly in 1-2 short natural spoken sentences in Hinglish and let them know they can show their palm, birth chart, or space on camera or share their screen.'
                : `The caller${callerName ? ` named ${callerName}` : ''} just connected to a live voice call with you. ` +
                  'Greet them warmly in 1-2 short natural spoken sentences in Hinglish and ask what you can guide them on today.',
            },
          ],
        });

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ clientContent: { turns, turnComplete: true } }));
        }

        // Auto-start camera in video mode (gracefully stays audio-only if denied/unavailable)
        if (isVideoMode && videoRef.current) {
          videoRef.current.startCamera('user').catch((camErr) => {
            if (myToken !== sessionTokenRef.current) return;
            const msg =
              camErr?.name === 'NotAllowedError'
                ? 'Camera blocked — continuing with audio. Allow camera access to show your palm or chart.'
                : 'No camera detected — continuing with audio. You can still share your screen.';
            toast(msg);
          });
        }
        return;
      }

      if (msg.goAway) {
        toast('Call session nearing limit — reconnect anytime to continue.');
      }

      // Handle server-declared non-blocking tool calls
      const functionCalls = msg.toolCall?.functionCalls;
      if (Array.isArray(functionCalls) && functionCalls.length > 0) {
        const functionResponses = [];
        for (const call of functionCalls) {
          if (call.name === 'end_call') {
            functionResponses.push({
              id: call.id,
              name: call.name,
              response: { status: 'ending_after_farewell' },
            });
            if (!aiEndingRef.current && !endingRef.current) {
              aiEndingRef.current = true;
              setIsAiEnding(true);
              micRef.current?.setMuted(true);
              videoRef.current?.setPaused(true);
              setIsMuted(true);
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
              }
              aiEndTimerRef.current = setTimeout(() => {
                if (myToken === sessionTokenRef.current && !endingRef.current) {
                  handleEndCall('astrologer');
                }
              }, 12000);
            }
          } else if (call.name === 'lookup_astrology_knowledge') {
            const q = String(call.args?.query || '').trim();
            setToolStatus('Checking your chart...');
            let knowledge =
              'Knowledge base temporarily unavailable; answer using classical Vedic astrology.';
            try {
              const ragRes = await callsAPI.queryRag(sessionData.callId, q);
              if (ragRes?.data?.knowledge) {
                knowledge = ragRes.data.knowledge;
              }
            } catch (ragErr) {
              console.warn('RAG lookup warning:', ragErr?.message || ragErr);
            } finally {
              if (myToken === sessionTokenRef.current) {
                setToolStatus(null);
              }
            }
            functionResponses.push({
              id: call.id,
              name: call.name,
              response: { knowledge },
            });
          }
        }
        if (functionResponses.length > 0 && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ toolResponse: { functionResponses } }));
        }
      }

      const sc = msg.serverContent;
      if (!sc) return;

      // Process ALL parts in each server event
      const parts = sc.modelTurn?.parts;
      if (Array.isArray(parts)) {
        for (const part of parts) {
          const audioData = part?.inlineData?.data;
          if (audioData) {
            if (simliActiveRef.current && simliRef.current) {
              try {
                const pcm16k = base64Pcm16ResampleToUint8(audioData, 24000, 16000);
                if (pcm16k.length > 0) {
                  simliRef.current.sendAudioData(pcm16k);
                }
              } catch (sendErr) {
                console.warn('Avatar audio feed error, falling back to direct audio:', sendErr);
                simliActiveRef.current = false;
                setAvatarStatus('fallback');
                playerRef.current?.enqueue(audioData, 24000);
              }
            } else {
              playerRef.current?.enqueue(audioData, 24000);
            }
          }
        }
      }

      if (sc.inputTranscription?.text) {
        appendTranscript('user', sc.inputTranscription.text);
      }

      if (sc.outputTranscription?.text) {
        appendTranscript('astrologer', sc.outputTranscription.text);
      }

      if (sc.interrupted === true) {
        playerRef.current?.clear();
        if (simliActiveRef.current && simliRef.current) {
          try {
            simliRef.current.ClearBuffer();
          } catch {
            // ignore if avatar session already closed
          }
        }
        turnFinalizedRef.current.astrologer = true;
      }

      if (sc.turnComplete === true) {
        turnFinalizedRef.current.user = true;
        turnFinalizedRef.current.astrologer = true;
        if (aiEndingRef.current && !endingRef.current) {
          if (simliActiveRef.current) {
            await new Promise((resolve) => setTimeout(resolve, 2800));
          } else {
            await playerRef.current?.whenIdle();
          }
          if (myToken === sessionTokenRef.current && !endingRef.current) {
            handleEndCall('astrologer');
          }
        }
      }
    };

    ws.onerror = (err) => {
      console.error('Live voice WebSocket error:', err);
      if (myToken !== sessionTokenRef.current || endingRef.current) return;
      setErrorMsg('Unable to connect to the voice service right now. Please try again.');
      setPhase('error');
      cleanupMediaAndSocket();
      finalizeCallOnServer('system');
    };

    ws.onclose = (ev) => {
      if (myToken !== sessionTokenRef.current || endingRef.current) return;
      if (ev.code !== 1000) {
        console.warn('Live voice socket closed unexpectedly:', ev.code, ev.reason);
        setErrorMsg((prev) => prev || 'The call disconnected unexpectedly. Please try again.');
        setPhase('error');
        cleanupMediaAndSocket();
        finalizeCallOnServer('system');
      }
    };
  }, [
    astrologer?._id,
    chatId,
    user?.wallet,
    isVideoMode,
    defaultRate,
    cleanupMediaAndSocket,
    finalizeCallOnServer,
    handleEndCall,
    appendTranscript,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    startLiveCall();
    return () => {
      sessionTokenRef.current += 1;
      cleanupMediaAndSocket();
      if (callIdRef.current && !endingRef.current) {
        finalizeCallOnServer('user');
      }
    };
  }, [isOpen, astrologer?._id, isVideoMode]);

  // Auto-end gracefully when wallet balance is exhausted
  useEffect(() => {
    if (phase !== 'active' || endingRef.current || autoEndTriggeredRef.current) return;
    const rate = activeRate || 0;
    if (walletBalance === null || rate <= 0) return;

    const maxAffordableMinutes = Math.floor(walletBalance / rate);
    const maxAffordableSeconds = maxAffordableMinutes * 60;
    const remainingSeconds = maxAffordableSeconds - elapsed;

    if (remainingSeconds <= 60 && remainingSeconds > 0 && !lowBalanceWarnedRef.current) {
      lowBalanceWarnedRef.current = true;
      toast(`Less than 1 minute of wallet balance left (₹${walletBalance}).`);
    }

    if (elapsed >= maxAffordableSeconds) {
      autoEndTriggeredRef.current = true;
      toast('Wallet balance reached — ending consultation.');
      handleEndCall('low_balance');
    }
  }, [phase, elapsed, walletBalance, activeRate, handleEndCall]);

  const handleToggleMute = () => {
    if (aiEndingRef.current) return;
    setIsMuted((prev) => {
      const next = !prev;
      micRef.current?.setMuted(next);
      if (next && setupCompleteRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
      }
      return next;
    });
  };

  const handleToggleCamera = async () => {
    if (!isVideoMode || !videoRef.current || aiEndingRef.current || isSwitchingVideo) return;
    if (videoSource === 'camera') {
      videoRef.current.stopVideo();
      return;
    }
    setIsSwitchingVideo(true);
    try {
      await videoRef.current.startCamera(facingMode);
    } catch (err) {
      toast.error(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Enable camera access in browser settings.'
          : 'Could not start camera.'
      );
    } finally {
      setIsSwitchingVideo(false);
    }
  };

  const handleFlipCamera = async () => {
    if (!isVideoMode || !videoRef.current || videoSource !== 'camera' || aiEndingRef.current || isSwitchingVideo) {
      return;
    }
    setIsSwitchingVideo(true);
    try {
      await videoRef.current.flipCamera();
    } catch {
      toast.error('Could not switch camera on this device.');
    } finally {
      setIsSwitchingVideo(false);
    }
  };

  const handleToggleScreenShare = async () => {
    if (!isVideoMode || !videoRef.current || aiEndingRef.current || isSwitchingVideo) return;
    if (videoSource === 'screen') {
      videoRef.current.stopVideo();
      return;
    }
    setIsSwitchingVideo(true);
    try {
      await videoRef.current.startScreenShare();
    } catch (err) {
      toast.error(err?.message || 'Screen sharing is not available in this browser.');
    } finally {
      setIsSwitchingVideo(false);
    }
  };

  const handleSendNote = () => {
    const text = noteText.trim();
    if (
      !text ||
      !setupCompleteRef.current ||
      wsRef.current?.readyState !== WebSocket.OPEN ||
      aiEndingRef.current
    ) {
      return;
    }
    wsRef.current.send(JSON.stringify({ realtimeInput: { text } }));
    appendTranscript('user', text);
    turnFinalizedRef.current.user = true;
    setNoteText('');
  };

  const handleCloseModal = async () => {
    if (callIdRef.current && !endingRef.current) {
      endingRef.current = true;
      sessionTokenRef.current += 1;
      cleanupMediaAndSocket();
      await finalizeCallOnServer('user');
    }
    onClose?.();
  };

  if (!isOpen) return null;

  const rate = activeRate || 0;
  const maxAffordableSeconds =
    walletBalance !== null && rate > 0 ? Math.floor(walletBalance / rate) * 60 : Infinity;
  const remainingSeconds = Number.isFinite(maxAffordableSeconds)
    ? Math.max(0, maxAffordableSeconds - elapsed)
    : null;
  const isLowBalance = remainingSeconds !== null && remainingSeconds <= 60;

  const effectiveAiSpeaking = avatarStatus === 'live' ? avatarSpeaking : isAiSpeaking;
  const activeEnergy = effectiveAiSpeaking ? (avatarStatus === 'live' ? 0.65 : aiLevel) : isMuted ? 0 : micLevel;
  const estMinutes = elapsed < 5 && transcripts.length === 0 ? 0 : Math.max(1, Math.ceil(elapsed / 60));
  const estCost = estMinutes * rate;

  const statusLabel = (() => {
    if (phase === 'connecting') return isVideoMode && avatarStatus === 'connecting' ? 'Starting video...' : 'Connecting...';
    if (phase === 'error') return 'Connection unavailable';
    if (phase === 'ended') return 'Call completed';
    if (isAiEnding) return 'Wrapping up call...';
    if (toolStatus) return toolStatus;
    if (effectiveAiSpeaking) return 'Speaking';
    if (isMuted) return 'Microphone muted';
    if (isVideoMode && videoSource === 'screen') return 'Viewing shared screen';
    if (isVideoMode && videoSource === 'camera') return 'Viewing camera';
    return 'Listening live';
  })();

  const endedSubtitle = (() => {
    if (summary?.endedBy === 'astrologer') return `Wrapped up by ${astrologer?.name}`;
    if (summary?.endedBy === 'low_balance') return 'Ended automatically · Wallet balance reached';
    return `With ${astrologer?.name}`;
  })();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[3000] bg-[#0a0908]/95 backdrop-blur-xl flex flex-col"
      >
        {/* Top bar */}
        <div className="h-16 px-5 sm:px-8 border-b border-[rgba(237,227,206,0.09)] flex items-center justify-between shrink-0 bg-[#110f0d]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="vv-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-md bg-[rgba(200,162,95,0.12)] border border-[rgba(200,162,95,0.3)] text-[#d9b878] whitespace-nowrap">
              {isVideoMode ? 'Live Video Call' : 'Live Consultation'}
            </span>
            {rate > 0 && (
              <span className="hidden sm:inline-flex vv-mono text-[10px] text-[#8f8679]">
                ₹{rate}/min
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {phase === 'active' && (
              <div
                className={`flex items-center gap-3 vv-mono text-xs px-3 py-1 rounded-lg border ${
                  isLowBalance
                    ? 'bg-amber-500/10 border-amber-500/35'
                    : 'bg-[#171512] border-[rgba(237,227,206,0.09)]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-[#f5efe6]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                      isLowBalance ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                  />
                  {formatClock(elapsed)}
                </span>
                {isLowBalance && (
                  <>
                    <span className="text-[#4a443b]">|</span>
                    <span className="text-amber-300">{formatClock(remainingSeconds)} left</span>
                  </>
                )}
                <span className="text-[#4a443b]">|</span>
                <span className="text-[#d9b878]">₹{estCost}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowTranscript((prev) => !prev)}
              className={`lg:hidden p-2 rounded-lg border text-xs cursor-pointer ${
                showTranscript
                  ? 'bg-[rgba(200,162,95,0.14)] border-[rgba(200,162,95,0.35)] text-[#d9b878]'
                  : 'bg-[#171512] border-[rgba(237,227,206,0.09)] text-[#b7aea0]'
              }`}
              aria-label="Toggle transcript"
            >
              <MessageSquareText className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCloseModal}
              className="p-2 rounded-lg text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
              aria-label="Close call window"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Studio */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Center Stage */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-y-auto">
            <div className="pointer-events-none absolute inset-0 vv-grid-subtle opacity-40" />

            {phase === 'error' ? (
              <div className="relative z-10 vv-panel rounded-2xl p-7 max-w-md w-full text-center">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-rose-300" />
                </div>
                <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">
                  {isVideoMode ? 'Video Call Unavailable' : 'Voice Call Unavailable'}
                </h3>
                <p className="text-sm text-[#b7aea0] leading-relaxed mb-6">{errorMsg}</p>
                <div className="flex gap-2.5 justify-center">
                  <button
                    type="button"
                    onClick={() => startLiveCall()}
                    className="vv-btn-gold px-4 py-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retry call
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="vv-btn-ghost px-4 py-2.5 rounded-lg text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : phase === 'ended' ? (
              <div className="relative z-10 vv-panel rounded-2xl p-7 max-w-md w-full text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                </div>
                <h3 className="vv-serif text-2xl text-[#f5efe6] mb-1">Consultation Complete</h3>
                <p className="text-xs text-[#7d7468] mb-5">{endedSubtitle}</p>

                <div className="grid grid-cols-3 gap-2 mb-6">
                  <div className="rounded-xl bg-[#110f0d] border border-[rgba(237,227,206,0.08)] p-3">
                    <span className="vv-mono block text-[9px] uppercase text-[#7d7468]">Duration</span>
                    <span className="vv-mono text-sm text-[#f5efe6] font-medium">
                      {formatClock(summary?.durationSeconds ?? elapsed)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#110f0d] border border-[rgba(237,227,206,0.08)] p-3">
                    <span className="vv-mono block text-[9px] uppercase text-[#7d7468]">Charged</span>
                    <span className="vv-mono text-sm text-[#d9b878] font-medium">
                      ₹{summary?.totalCost ?? 0}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#110f0d] border border-[rgba(237,227,206,0.08)] p-3">
                    <span className="vv-mono block text-[9px] uppercase text-[#7d7468]">Turns</span>
                    <span className="vv-mono text-sm text-[#f5efe6] font-medium">
                      {summary?.transcriptCount ?? transcripts.length}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 justify-center">
                  <button
                    type="button"
                    onClick={() => startLiveCall()}
                    className="vv-btn-ghost px-4 py-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Call again
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="vv-btn-gold px-5 py-2.5 rounded-lg text-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : isVideoMode ? (
              <div className="relative z-10 w-full max-w-3xl flex flex-col items-center">
                <div
                  className={`relative w-full aspect-[4/3] sm:aspect-video rounded-2xl overflow-hidden bg-[#110f0d] border shadow-2xl transition-colors ${
                    effectiveAiSpeaking
                      ? 'border-[rgba(212,176,108,0.65)]'
                      : 'border-[rgba(200,162,95,0.28)]'
                  }`}
                >
                  {/* Always-mounted WebRTC avatar video & audio targets */}
                  <video
                    ref={avatarVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transition-opacity duration-500 ${
                      avatarStatus === 'live' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <audio ref={avatarAudioRef} autoPlay playsInline className="hidden" />

                  {/* Audio-reactive animated astrologer DP stage (zero GPU, uses exact DP photo) */}
                  {avatarStatus !== 'live' && (
                    <AnimatedPortraitStage
                      astrologer={astrologer}
                      imgError={imgError}
                      onImgError={() => setImgError(true)}
                      aiLevel={aiLevel}
                      micLevel={micLevel}
                      isAiSpeaking={effectiveAiSpeaking}
                      isAiEnding={isAiEnding}
                      isConnecting={phase === 'connecting' || avatarStatus === 'connecting'}
                      isMuted={isMuted}
                      toolStatus={toolStatus}
                      statusLabel={statusLabel}
                    />
                  )}

                  {/* Bottom-left overlay shown only when external WebRTC avatar stream is live */}
                  {avatarStatus === 'live' && (
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="vv-serif text-2xl sm:text-3xl text-[#f5efe6] font-normal tracking-tight truncate">
                          {astrologer?.name}
                        </h2>
                        <div
                          className={`mt-1.5 inline-flex items-center gap-2 px-3 py-1 rounded-full vv-mono text-[10px] uppercase tracking-[0.14em] border backdrop-blur-md ${
                            toolStatus || effectiveAiSpeaking || isAiEnding
                              ? 'bg-[rgba(200,162,95,0.18)] border-[rgba(200,162,95,0.45)] text-[#f0d59c]'
                              : isMuted
                              ? 'bg-black/45 border-[rgba(237,227,206,0.18)] text-[#b7aea0]'
                              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                          }`}
                        >
                          {toolStatus ? (
                            <Sparkles className="w-3 h-3 animate-pulse" />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                effectiveAiSpeaking || isAiEnding
                                  ? 'bg-[#d9b878] animate-pulse'
                                  : isMuted
                                  ? 'bg-[#6b6358]'
                                  : 'bg-emerald-400 animate-pulse'
                              }`}
                            />
                          )}
                          {statusLabel}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Self-preview PiP inside the video frame */}
                  {phase === 'active' && videoSource !== 'off' && (
                    <div className="absolute top-3 right-3 sm:bottom-4 sm:right-4 sm:top-auto z-20 w-28 sm:w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[rgba(200,162,95,0.5)] bg-[#141210] shadow-2xl">
                      <video
                        ref={previewVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover ${
                          videoSource === 'camera' && facingMode === 'user' ? 'scale-x-[-1]' : ''
                        }`}
                      />
                      <div className="absolute inset-x-0 bottom-0 px-2 py-1 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                        <span className="inline-flex items-center gap-1 vv-mono text-[8px] uppercase tracking-wider text-[#f5efe6]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {videoSource === 'screen'
                            ? 'Screen'
                            : facingMode === 'environment'
                            ? 'Back Cam'
                            : 'You'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-[#7d7468] text-center">
                  <Headphones className="w-3.5 h-3.5 text-[#c8a25f] shrink-0" />
                  Show your palm, printed Kundli, or share your screen · ₹{rate}/min
                </p>
              </div>
            ) : (
              <div className="relative z-10 flex flex-col items-center text-center max-w-md">
                {/* Reactive Astrolabe Halo */}
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center mb-7">
                  <motion.div
                    className="absolute inset-0 rounded-full border border-[rgba(200,162,95,0.2)]"
                    animate={{
                      scale: 1 + activeEnergy * 0.22,
                      opacity: phase === 'active' ? 0.35 + activeEnergy * 0.55 : 0.2,
                    }}
                    transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  />
                  <motion.div
                    className="absolute inset-5 rounded-full border border-dashed border-[rgba(200,162,95,0.32)]"
                    animate={{
                      rotate: 360,
                      scale: 1 + activeEnergy * 0.12,
                    }}
                    transition={{
                      rotate: { duration: 36, repeat: Infinity, ease: 'linear' },
                      scale: { type: 'spring', stiffness: 200, damping: 18 },
                    }}
                  />
                  <motion.div
                    className="absolute inset-10 rounded-full"
                    style={{
                      background: isAiSpeaking
                        ? 'radial-gradient(circle, rgba(212,176,108,0.28) 0%, rgba(212,176,108,0) 70%)'
                        : 'radial-gradient(circle, rgba(16,185,129,0.16) 0%, rgba(16,185,129,0) 70%)',
                    }}
                    animate={{
                      scale: 0.95 + activeEnergy * 0.38,
                      opacity: activeEnergy > 0.03 ? 0.9 : 0.35,
                    }}
                    transition={{ duration: 0.12 }}
                  />

                  <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 border border-[rgba(200,162,95,0.55)] bg-[#141210] shadow-2xl">
                    {astrologer?.profileImage && !imgError ? (
                      <img
                        src={astrologer.profileImage}
                        alt={astrologer.name}
                        onError={() => setImgError(true)}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#1b1916] flex items-center justify-center vv-serif text-4xl text-[#d9b878]">
                        {astrologer?.name?.charAt(0).toUpperCase() || 'A'}
                      </div>
                    )}
                    {phase === 'connecting' && (
                      <div className="absolute inset-0 rounded-full bg-black/55 flex items-center justify-center">
                        <Loader2 className="w-7 h-7 text-[#d9b878] animate-spin" />
                      </div>
                    )}
                  </div>
                </div>

                <h2 className="vv-serif text-3xl sm:text-4xl text-[#f5efe6] font-normal tracking-tight">
                  {astrologer?.name}
                </h2>
                {astrologer?.specializations?.length > 0 && (
                  <p className="text-xs text-[#7d7468] capitalize mt-1">
                    {astrologer.specializations.join(' · ')} · ₹{rate}/min
                  </p>
                )}

                <div
                  className={`mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full vv-mono text-[10px] uppercase tracking-[0.14em] border ${
                    toolStatus || isAiSpeaking || isAiEnding
                      ? 'bg-[rgba(200,162,95,0.14)] border-[rgba(200,162,95,0.4)] text-[#d9b878]'
                      : isMuted
                      ? 'bg-[#1b1916] border-[rgba(237,227,206,0.12)] text-[#8f8679]'
                      : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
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

                {/* Live compact waveform bars */}
                <div className="flex items-end justify-center gap-1 h-8 mt-6" aria-hidden="true">
                  {[0.4, 0.7, 1, 0.85, 0.55, 0.95, 0.65, 0.45].map((weight, i) => (
                    <motion.span
                      key={i}
                      className={`w-1 rounded-full ${
                        isAiSpeaking ? 'bg-[#d9b878]' : isMuted ? 'bg-[#3a342c]' : 'bg-emerald-400/80'
                      }`}
                      animate={{
                        height: `${Math.max(18, Math.min(100, activeEnergy * 100 * weight + 14))}%`,
                      }}
                      transition={{ duration: 0.09 }}
                    />
                  ))}
                </div>

                <p className="mt-7 inline-flex items-center gap-1.5 text-[11px] text-[#7d7468]">
                  <Headphones className="w-3.5 h-3.5 text-[#c8a25f]" />
                  {isVideoMode
                    ? 'Show your palm, printed Kundli, or share your screen clearly'
                    : 'Use headphones for clearest audio quality'}
                </p>
              </div>
            )}
          </div>

          {/* Right Live Transcript Drawer */}
          {(showTranscript || phase === 'active') && (
            <aside
              className={`${
                showTranscript ? 'flex' : 'hidden lg:flex'
              } flex-col w-full lg:w-96 max-h-[38vh] lg:max-h-none bg-[#110f0d] border-t lg:border-t-0 lg:border-l border-[rgba(237,227,206,0.09)] shrink-0`}
            >
              <div className="px-5 py-3.5 border-b border-[rgba(237,227,206,0.08)] flex items-center justify-between">
                <span className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
                  Live Transcript
                </span>
                <span className="vv-mono text-[10px] text-[#7d7468]">
                  {transcripts.length} {transcripts.length === 1 ? 'turn' : 'turns'}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 vv-scrollbar">
                {transcripts.length === 0 ? (
                  <p className="text-xs text-[#7d7468] text-center py-8 leading-relaxed">
                    Speak naturally in Hindi, English, or Hinglish. Captions appear here as you talk.
                  </p>
                ) : (
                  transcripts.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <span className="vv-mono text-[9px] uppercase tracking-wider text-[#7d7468] mb-1">
                        {entry.role === 'user' ? 'You' : astrologer?.name || 'Astrologer'}
                      </span>
                      <div
                        className={`max-w-[88%] px-3.5 py-2 rounded-xl text-xs leading-relaxed ${
                          entry.role === 'user'
                            ? 'bg-[#252017] text-[#f5efe6] border border-[rgba(200,162,95,0.28)]'
                            : 'bg-[#171512] text-[#ece4d8] border border-[rgba(237,227,206,0.09)]'
                        }`}
                      >
                        {entry.text}
                      </div>
                    </div>
                  ))
                )}
                <div ref={transcriptEndRef} />
              </div>

              {/* Silent text cue input during call */}
              {phase === 'active' && (
                <div className="p-3 border-t border-[rgba(237,227,206,0.08)]">
                  <div className="flex items-center gap-2 rounded-lg bg-[#171512] border border-[rgba(237,227,206,0.1)] focus-within:border-[rgba(200,162,95,0.45)] px-2.5 py-1.5">
                    <input
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendNote()}
                      placeholder="Type DOB or quick note mid-call..."
                      className="flex-1 bg-transparent text-xs text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSendNote}
                      disabled={!noteText.trim() || isAiEnding}
                      className="p-1.5 rounded-md text-[#d9b878] hover:bg-[rgba(200,162,95,0.12)] disabled:opacity-35 cursor-pointer"
                      aria-label="Send note to call"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>

        {/* Bottom Call Dock */}
        {phase !== 'ended' && (
          <div className="h-20 px-4 sm:px-6 border-t border-[rgba(237,227,206,0.09)] bg-[#110f0d]/95 flex items-center justify-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              disabled={phase !== 'active' || isAiEnding}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer ${
                isMuted
                  ? 'bg-[#2a211b] border-amber-500/45 text-amber-300'
                  : 'bg-[#1b1916] border-[rgba(237,227,206,0.14)] text-[#f5efe6] hover:border-[rgba(200,162,95,0.4)]'
              }`}
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {isVideoMode && (
              <>
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  disabled={phase !== 'active' || isAiEnding || isSwitchingVideo}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer ${
                    videoSource === 'camera'
                      ? 'bg-[rgba(200,162,95,0.16)] border-[rgba(200,162,95,0.45)] text-[#d9b878]'
                      : 'bg-[#1b1916] border-[rgba(237,227,206,0.14)] text-[#f5efe6] hover:border-[rgba(200,162,95,0.4)]'
                  }`}
                  aria-label={videoSource === 'camera' ? 'Turn off camera' : 'Turn on camera'}
                  title={videoSource === 'camera' ? 'Turn off camera' : 'Turn on camera'}
                >
                  {videoSource === 'camera' ? (
                    <Video className="w-5 h-5" />
                  ) : (
                    <VideoOff className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFlipCamera}
                  disabled={
                    phase !== 'active' ||
                    videoSource !== 'camera' ||
                    isAiEnding ||
                    isSwitchingVideo
                  }
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border bg-[#1b1916] border-[rgba(237,227,206,0.14)] text-[#f5efe6] hover:border-[rgba(200,162,95,0.4)] flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer"
                  aria-label="Flip camera"
                  title="Switch front/back camera"
                >
                  <SwitchCamera className="w-5 h-5" />
                </button>

                {screenShareAvailable && (
                  <button
                    type="button"
                    onClick={handleToggleScreenShare}
                    disabled={phase !== 'active' || isAiEnding || isSwitchingVideo}
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer ${
                      videoSource === 'screen'
                        ? 'bg-[rgba(200,162,95,0.16)] border-[rgba(200,162,95,0.45)] text-[#d9b878]'
                        : 'bg-[#1b1916] border-[rgba(237,227,206,0.14)] text-[#f5efe6] hover:border-[rgba(200,162,95,0.4)]'
                    }`}
                    aria-label={videoSource === 'screen' ? 'Stop screen share' : 'Share screen'}
                    title={videoSource === 'screen' ? 'Stop screen share' : 'Share screen'}
                  >
                    {videoSource === 'screen' ? (
                      <MonitorOff className="w-5 h-5" />
                    ) : (
                      <MonitorUp className="w-5 h-5" />
                    )}
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => handleEndCall('user')}
              className="h-11 sm:h-12 px-5 sm:px-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors shadow-lg cursor-pointer"
              aria-label={isVideoMode ? 'End video call' : 'End voice call'}
            >
              <PhoneOff className="w-4 h-4" />
              <span>End call</span>
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default LiveVoiceCallModal;
