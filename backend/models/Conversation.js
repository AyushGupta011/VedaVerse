const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['user','assistant','system','astrologer'], required: true },
  text: String,
  meta: Object,
  createdAt: { type: Date, default: Date.now }
});

const ConversationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  birthDetails: Object,
  model: { type: String, default: process.env.OPENAI_MODEL || 'gpt-4o-mini' },
  messages: [MessageSchema],
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Conversation', ConversationSchema);
