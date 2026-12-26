import mongoose from "mongoose";

const astrologerSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
       
    },
  name: { type: String, required: true },
  specializations: [{
    type: String,
    enum: ['love', 'career', 'health', 'marriage', 'finance', 'education', 'family', 'business']
  }],
  expertise: [{ type: String }], // Tarot, Vedic, Numerology, etc.
  languages: [{ type: String }],
  experience: { type: Number }, // years
  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  pricePerMinute: { type: Number, required: true },
  about: { type: String },
  profileImage: String,
  simliFaceId: { type: String, default: '' },
  isOnline: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  totalConsultations: { type: Number, default: 0 },
  totalMinutes: { type: Number, default: 0 },
  aiPersonality: {
    greeting: String,
    style: String,
    language: String,
    tone: String
  },
  createdAt: { type: Date, default: Date.now }

});

astrologerSchema.index({ isOnline: 1, isAvailable: 1, rating: -1 });
astrologerSchema.index({ specializations: 1, rating: -1 });
astrologerSchema.index({ languages: 1, isOnline: 1 });
astrologerSchema.index({ pricePerMinute: 1 });
astrologerSchema.index({ experience: -1 });

export default mongoose.model('Astrologer', astrologerSchema);