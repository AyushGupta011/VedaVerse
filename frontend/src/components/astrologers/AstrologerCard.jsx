import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MessageCircle, Phone, Video, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../utils/auth';
import { chatAPI } from '../../utils/api';
import LiveVoiceCallModal from '../chat/LiveVoiceCallModal';

const AstrologerCard = ({ astrologer }) => {
  const { user } = useAuth();
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callMode, setCallMode] = useState('voice'); // 'voice' | 'video'
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  const handleStartChat = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setIsStartingChat(true);
    try {
      const response = await chatAPI.start({ astrologerId: astrologer._id });
      const chatId = response?.data?.chat?._id;

      if (!chatId) {
        throw new Error('Chat ID not received');
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start chat');
    } finally {
      setIsStartingChat(false);
    }
  };

  return (
    <div className="vv-card-interactive rounded-xl p-5 flex flex-col h-full">
      {/* Top row: avatar + name + rate */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            {astrologer.profileImage && !imgError ? (
              <img
                src={astrologer.profileImage}
                alt={astrologer.name}
                loading="lazy"
                onError={() => setImgError(true)}
                className="w-12 h-12 rounded-full object-cover border border-[rgba(200,162,95,0.35)]"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#1b1916] border border-[rgba(200,162,95,0.35)] flex items-center justify-center font-semibold text-[#d9b878]">
                {astrologer.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            )}
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#141210] ${
                astrologer.isOnline ? 'bg-emerald-400' : 'bg-[#5c554c]'
              }`}
              title={astrologer.isOnline ? 'Online' : 'Offline'}
            />
          </div>

          <div className="min-w-0">
            <h3 className="vv-serif text-xl font-medium text-[#f5efe6] truncate leading-tight">
              {astrologer.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-[#b7aea0]">
              <Star className="w-3.5 h-3.5 text-[#c8a25f] fill-[#c8a25f] shrink-0" />
              <span className="vv-mono font-medium text-[#f5efe6]">{astrologer.rating}</span>
              <span className="vv-mono text-[#7d7468]">({astrologer.totalRatings})</span>
              <span className="text-[#4a443b]">·</span>
              <span className="vv-mono text-[#7d7468]">{astrologer.experience}y</span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="vv-mono text-base font-medium text-[#d9b878]">
            ₹{astrologer.pricePerMinute}
          </div>
          <div className="vv-mono text-[10px] text-[#7d7468] uppercase tracking-wider">/ min</div>
        </div>
      </div>

      {/* Specializations */}
      <div className="flex flex-wrap gap-1.5 mb-3.5">
        {astrologer.specializations?.slice(0, 3).map((spec, idx) => (
          <span
            key={idx}
            className="px-2 py-0.5 bg-[#1b1916] text-[#d9b878]/90 border border-[rgba(200,162,95,0.2)] rounded-md text-[11px] font-medium"
          >
            {spec.charAt(0).toUpperCase() + spec.slice(1)}
          </span>
        ))}
        {astrologer.specializations?.length > 3 && (
          <span className="px-1.5 py-0.5 text-[#7d7468] text-[11px] vv-mono">
            +{astrologer.specializations.length - 3}
          </span>
        )}
      </div>

      {/* Bio */}
      <p className="text-xs text-[#b7aea0] leading-relaxed line-clamp-2 mb-4">
        {astrologer.about}
      </p>

      {/* Metadata strip */}
      <div className="grid grid-cols-2 gap-3 py-3 mb-4 border-y border-[rgba(237,227,206,0.08)] text-xs">
        <div className="min-w-0">
          <span className="vv-mono block text-[9px] uppercase tracking-[0.12em] text-[#7d7468] mb-0.5">
            Languages
          </span>
          <span className="text-[#f5efe6] font-medium truncate block">
            {astrologer.languages?.slice(0, 2).join(', ') || 'Hindi, English'}
          </span>
        </div>
        <div className="min-w-0">
          <span className="vv-mono block text-[9px] uppercase tracking-[0.12em] text-[#7d7468] mb-0.5">
            Sessions
          </span>
          <span className="vv-mono text-[#f5efe6] font-medium block">
            {astrologer.totalConsultations?.toLocaleString('en-IN') || '0'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto">
        <button
          onClick={handleStartChat}
          disabled={isStartingChat || !astrologer.isOnline || !astrologer.isAvailable}
          className="vv-btn-gold flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs cursor-pointer"
        >
          {isStartingChat ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Starting...</span>
            </>
          ) : (
            <>
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Start session</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              navigate('/login');
              return;
            }
            setCallMode('voice');
            setShowCallModal(true);
          }}
          className="vv-btn-ghost p-2.5 rounded-lg text-[#d9b878] hover:border-[rgba(200,162,95,0.45)] disabled:opacity-40 cursor-pointer"
          disabled={!astrologer.isOnline || !astrologer.isAvailable}
          title="Start live AI voice call"
          aria-label="Start live AI voice call"
        >
          <Phone className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (!user) {
              navigate('/login');
              return;
            }
            setCallMode('video');
            setShowCallModal(true);
          }}
          className="vv-btn-ghost p-2.5 rounded-lg text-[#d9b878] hover:border-[rgba(200,162,95,0.45)] disabled:opacity-40 cursor-pointer"
          disabled={!astrologer.isOnline || !astrologer.isAvailable}
          title="Start live AI video call"
          aria-label="Start live AI video call"
        >
          <Video className="w-3.5 h-3.5" />
        </button>
      </div>

      <LiveVoiceCallModal
        isOpen={showCallModal}
        onClose={() => setShowCallModal(false)}
        astrologer={astrologer}
        initialMode={callMode}
      />
    </div>
  );
};

export default AstrologerCard;
