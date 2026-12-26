import axios from 'axios';
import CallSession from '../models/VideoCall.js';
import Astrologer from '../models/Astrologer.js';
import User from '../models/User.js';
import Chat from '../models/Chat.js';

const PRESET_VOICES = ['Kore', 'Aoede', 'Leda', 'Zephyr', 'Charon', 'Orus', 'Puck', 'Fenrir'];
const PYTHON_AI_URL = (process.env.PYTHON_AI_URL || 'http://localhost:8000').replace(/\/$/, '');
const VIDEO_RATE_MULTIPLIER = 1.5;

const getEffectiveCallRate = (baseRate, mode) => {
  const safeBase = Math.max(1, Number(baseRate) || 1);
  return mode === 'ai-live-video' ? Math.round(safeBase * VIDEO_RATE_MULTIPLIER) : safeBase;
};

const detectAstrologerGender = (astrologerName = '') => {
  const lower = astrologerName.toLowerCase();
  const femaleMarkers = [
    'priya', 'anjali', 'neha', 'kavita', 'meera', 'sunita', 'pooja',
    'divya', 'aarti', 'shreya', 'sneha', 'radha', 'ananya', 'riya',
    'nisha', 'seema', 'rekha', 'geeta', 'maya', 'isha', 'tara', 'mohini',
  ];
  const maleMarkers = [
    'pandit', 'pt.', 'acharya', 'vikram', 'rajesh', 'suresh', 'rohan',
    'arjun', 'amit', 'ravi', 'rahul', 'deepak', 'manoj', 'sanjay', 'guru',
    'swami', 'shastri', 'kiran', 'dev', 'vivek', 'ramesh', 'mohan',
    'ashok', 'ankit', 'kunal', 'rohit',
  ];
  if (femaleMarkers.some((m) => lower.includes(m))) return 'female';
  if (maleMarkers.some((m) => lower.includes(m))) return 'male';
  return 'female';
};

const pickDefaultVoice = (astrologerName = '') => {
  const lower = astrologerName.toLowerCase();
  const hash = [...lower].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  if (detectAstrologerGender(astrologerName) === 'male') {
    const pool = ['Charon', 'Orus', 'Puck', 'Fenrir'];
    return pool[hash % pool.length];
  }
  const pool = ['Kore', 'Aoede', 'Leda', 'Zephyr'];
  return pool[hash % pool.length];
};

const pickSimliFaceId = (astrologer) => {
  const custom = (astrologer?.simliFaceId || '').trim();
  if (custom) return custom;
  const gender = detectAstrologerGender(astrologer?.name || '');
  const genderFace =
    gender === 'male'
      ? (process.env.SIMLI_MALE_FACE_ID || '').trim()
      : (process.env.SIMLI_FEMALE_FACE_ID || '').trim();
  return genderFace || (process.env.SIMLI_DEFAULT_FACE_ID || '').trim();
};

const mintSimliAvatarSession = async (astrologer, maxDurationSeconds) => {
  const simliApiKey = (process.env.SIMLI_API_KEY || '').trim();
  const hasCustomFace = Boolean((astrologer?.simliFaceId || '').trim());
  const allowPresetFaces = process.env.SIMLI_USE_PRESET_FACES === 'true';

  // Prefer the astrologer's exact animated DP unless a custom faceId exists or preset faces are explicitly opted into
  if (!hasCustomFace && !allowPresetFaces) {
    return { enabled: false, reason: 'animated_dp_default' };
  }

  const faceId = pickSimliFaceId(astrologer);

  if (!simliApiKey || !faceId) {
    return { enabled: false, reason: 'not_configured' };
  }

  try {
    const res = await axios.post(
      'https://api.simli.ai/compose/token',
      {
        faceId,
        handleSilence: true,
        maxSessionLength: Math.max(60, Math.min(maxDurationSeconds, 1800)),
        maxIdleTime: 180,
      },
      {
        timeout: 12000,
        headers: {
          'Content-Type': 'application/json',
          'x-simli-api-key': simliApiKey,
        },
      }
    );
    const sessionToken = res?.data?.session_token;
    if (!sessionToken) {
      return { enabled: false, reason: 'missing_token' };
    }
    return {
      enabled: true,
      sessionToken,
      faceId,
    };
  } catch (err) {
    console.warn(
      'Simli avatar session unavailable (falling back to portrait mode):',
      err?.response?.data || err.message
    );
    return { enabled: false, reason: 'unavailable' };
  }
};

export const startCallController = async (req, res) => {
  try {
    const { astrologerId, chatId } = req.body;
    const mode = req.body?.mode === 'ai-live-video' ? 'ai-live-video' : 'ai-live-voice';
    const isVideo = mode === 'ai-live-video';
    const internalSecret = (process.env.INTERNAL_API_SECRET || '').trim();

    if (!internalSecret) {
      return res.status(503).json({
        message: 'Voice service authentication is not configured.',
      });
    }

    if (!astrologerId) {
      return res.status(400).json({ message: 'astrologerId is required' });
    }

    const astrologer = await Astrologer.findById(astrologerId);
    if (!astrologer) {
      return res.status(404).json({ message: 'Astrologer not found' });
    }

    if (!astrologer.isOnline || !astrologer.isAvailable) {
      return res.status(400).json({
        message: 'Astrologer is currently offline or busy. Please try another astrologer.',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const baseRate = astrologer.pricePerMinute || 1;
    const minBalance = getEffectiveCallRate(baseRate, mode);
    if ((user.wallet || 0) < minBalance) {
      return res.status(400).json({
        message: `Insufficient wallet balance. At least ₹${minBalance} required for 1 minute ${isVideo ? 'video' : 'voice'} call.`,
        requiredAmount: minBalance,
        currentBalance: user.wallet || 0,
      });
    }

    // Prevent concurrent call spam & clean up abandoned sessions for this user
    const now = new Date();
    const recentActive = await CallSession.findOne({
      userId: user._id,
      status: 'active',
    }).sort({ startedAt: -1 });

    if (recentActive) {
      const ageSeconds = (now - recentActive.startedAt) / 1000;
      if (ageSeconds < 15) {
        return res.status(429).json({
          message: 'A live call is already starting. Please wait a moment before starting another.',
        });
      }
      // Close abandoned session gracefully so one user can hold at most 1 active call
      recentActive.status = 'cancelled';
      recentActive.endedBy = 'system';
      recentActive.endedAt = now;
      await recentActive.save();
    }

    let chatHistory = [];
    let validChatId = null;
    if (chatId) {
      const chat = await Chat.findOne({ _id: chatId, userId: user._id });
      if (chat) {
        validChatId = chat._id;
        chatHistory = (chat.messages || [])
          .slice(-6)
          .map((m) => ({ role: m.sender, content: m.message }))
          .filter((m) => m.content);
      }
    }

    const voiceName = pickDefaultVoice(astrologer.name);
    const maxAffordableMinutes = Math.max(
      1,
      Math.min(Math.floor((user.wallet || 0) / minBalance), 30)
    );
    // Token expires slightly after caller's wallet budget so tampered clients cannot overrun
    const tokenExpireMinutes = Math.min(30, maxAffordableMinutes + 2);

    const userDetails = {
      name: user.name || '',
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
      timeOfBirth: user.timeOfBirth || '',
      placeOfBirth: user.placeOfBirth || '',
    };

    // Mint Gemini Live ephemeral token (and Simli WebRTC avatar token for video calls) in parallel
    const [tokenRes, simli] = await Promise.all([
      axios.post(
        `${PYTHON_AI_URL}/api/live/token`,
        {
          astrologer: {
            name: astrologer.name,
            experience: astrologer.experience || 5,
            specializations: astrologer.specializations || [],
            expertise: astrologer.expertise || [],
            aiPersonality: astrologer.aiPersonality || {},
          },
          userDetails,
          voiceName,
          maxDurationMinutes: tokenExpireMinutes,
          enableVideo: isVideo,
        },
        {
          timeout: 15000,
          headers: { 'X-Internal-Secret': internalSecret },
        }
      ),
      isVideo
        ? mintSimliAvatarSession(astrologer, tokenExpireMinutes * 60)
        : Promise.resolve({ enabled: false }),
    ]);

    if (!tokenRes?.data?.ephemeralToken) {
      throw new Error('Failed to obtain ephemeral live token');
    }

    const call = await CallSession.create({
      userId: user._id,
      astrologerId: astrologer._id,
      chatId: validChatId,
      mode,
      ratePerMinute: minBalance,
      voiceName: PRESET_VOICES.includes(tokenRes.data.voiceName)
        ? tokenRes.data.voiceName
        : voiceName,
      status: 'active',
      startedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      callId: call._id,
      mode,
      ratePerMinute: minBalance,
      videoEnabled: Boolean(tokenRes.data.videoEnabled ?? isVideo),
      simli,
      ephemeralToken: tokenRes.data.ephemeralToken,
      wsUrl: tokenRes.data.wsUrl,
      model: tokenRes.data.model,
      expiresInSeconds: tokenRes.data.expiresInSeconds,
      callerName: user.name || '',
      astrologer: {
        _id: astrologer._id,
        name: astrologer.name,
        profileImage: astrologer.profileImage,
        specializations: astrologer.specializations || [],
        pricePerMinute: baseRate,
      },
      chatHistory,
      wallet: user.wallet,
    });
  } catch (error) {
    console.error('Error in startCallController:', error?.response?.data || error.message);
    return res.status(500).json({ message: 'Failed to start live call' });
  }
};

// Protected RAG endpoint called by the browser only during an active authorized call
export const liveRagController = async (req, res) => {
  try {
    const { callId } = req.params;
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 300) : '';
    const internalSecret = (process.env.INTERNAL_API_SECRET || '').trim();

    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }

    const call = await CallSession.findOne({
      _id: callId,
      userId: req.user.id,
      status: 'active',
    }).lean();

    if (!call) {
      return res.status(403).json({ message: 'Active authorized call session not found' });
    }

    const ragRes = await axios.post(
      `${PYTHON_AI_URL}/api/live/rag`,
      { query },
      {
        timeout: 12000,
        headers: { 'X-Internal-Secret': internalSecret },
      }
    );

    return res.json({ knowledge: ragRes?.data?.knowledge || '' });
  } catch (error) {
    console.error('Error in liveRagController:', error?.response?.data || error.message);
    return res.json({
      knowledge: 'Knowledge base temporarily unavailable; answer using classical Vedic astrology.',
    });
  }
};

export const endCallController = async (req, res) => {
  try {
    const { callId } = req.params;
    const { transcripts = [], endedBy: requestedEndedBy = 'user' } = req.body || {};
    const validEndedBy = ['user', 'astrologer', 'low_balance', 'system'].includes(requestedEndedBy)
      ? requestedEndedBy
      : 'user';

    const call = await CallSession.findById(callId);
    if (!call) {
      return res.status(404).json({ message: 'Call session not found' });
    }

    if (call.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to end this call' });
    }

    if (call.status !== 'active') {
      const user = await User.findById(call.userId);
      return res.json({
        success: true,
        alreadyEnded: true,
        endedBy: call.endedBy,
        durationSeconds: call.durationSeconds,
        durationMinutes: call.durationMinutes,
        totalCost: call.totalCost,
        wallet: user?.wallet ?? 0,
      });
    }

    const endedAt = new Date();
    const durationSeconds = Math.max(0, Math.floor((endedAt - call.startedAt) / 1000));
    const sanitizedTranscripts = Array.isArray(transcripts)
      ? transcripts
          .filter(
            (t) =>
              t &&
              (t.role === 'user' || t.role === 'astrologer') &&
              typeof t.text === 'string' &&
              t.text.trim()
          )
          .slice(-200)
          .map((t) => ({
            role: t.role,
            text: t.text.trim(),
            timestamp: t.timestamp ? new Date(t.timestamp) : new Date(),
          }))
      : [];

    // Do not charge if the call aborted within 5 seconds before any conversation happened
    const astrologer = await Astrologer.findById(call.astrologerId);
    const rate =
      call.ratePerMinute > 0
        ? call.ratePerMinute
        : getEffectiveCallRate(astrologer?.pricePerMinute || 0, call.mode);
    const isShortAbort = durationSeconds < 5 && sanitizedTranscripts.length === 0;
    const durationMinutes = isShortAbort ? 0 : Math.max(1, Math.ceil(durationSeconds / 60));
    const computedCost = durationMinutes * rate;

    const user = await User.findById(call.userId);
    const currentWallet = user?.wallet || 0;
    const totalCost = Math.min(computedCost, currentWallet);

    const updatedUser = await User.findByIdAndUpdate(
      call.userId,
      { $inc: { wallet: -totalCost } },
      { new: true }
    );

    call.status = isShortAbort ? 'cancelled' : 'completed';
    call.endedBy = validEndedBy;
    call.endedAt = endedAt;
    call.durationSeconds = durationSeconds;
    call.durationMinutes = durationMinutes;
    call.totalCost = totalCost;
    call.transcripts = sanitizedTranscripts;
    await call.save();

    if (!isShortAbort && astrologer) {
      await Astrologer.findByIdAndUpdate(astrologer._id, {
        $inc: {
          totalConsultations: 1,
          totalMinutes: durationMinutes,
        },
      });
    }

    return res.json({
      success: true,
      callId: call._id,
      mode: call.mode,
      ratePerMinute: rate,
      endedBy: call.endedBy,
      durationSeconds,
      durationMinutes,
      totalCost,
      wallet: updatedUser?.wallet ?? 0,
      transcriptCount: sanitizedTranscripts.length,
    });
  } catch (error) {
    console.error('Error in endCallController:', error);
    return res.status(500).json({ message: 'Failed to end voice call' });
  }
};

export const getCallHistoryController = async (req, res) => {
  try {
    const calls = await CallSession.find({ userId: req.user.id })
      .populate('astrologerId', 'name profileImage specializations pricePerMinute')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.json({ calls });
  } catch (error) {
    console.error('Error in getCallHistoryController:', error);
    return res.status(500).json({ message: 'Failed to fetch call history' });
  }
};
