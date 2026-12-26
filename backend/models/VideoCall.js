import mongoose from 'mongoose';

const transcriptEntrySchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'astrologer'],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const callSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    astrologerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Astrologer',
      required: true,
    },
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
      default: null,
    },
    mode: {
      type: String,
      enum: ['ai-live-voice', 'ai-live-video'],
      default: 'ai-live-voice',
    },
    ratePerMinute: {
      type: Number,
      default: 0,
    },
    voiceName: {
      type: String,
      default: 'Kore',
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
    endedBy: {
      type: String,
      enum: ['user', 'astrologer', 'low_balance', 'system'],
      default: 'user',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    durationMinutes: {
      type: Number,
      default: 0,
    },
    totalCost: {
      type: Number,
      default: 0,
    },
    transcripts: [transcriptEntrySchema],
  },
  { timestamps: true }
);

callSessionSchema.index({ userId: 1, createdAt: -1 });
callSessionSchema.index({ status: 1, startedAt: 1 });
callSessionSchema.index({ astrologerId: 1, createdAt: -1 });

export default mongoose.model('CallSession', callSessionSchema);
