import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link,useNavigate } from 'react-router-dom';
import { Star, MessageCircle, Phone, Video, Clock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../utils/auth';
import { chatAPI } from '../../utils/api';

const AstrologerCard = ({ astrologer }) => {
  const { user } = useAuth();
  const [isStartingChat, setIsStartingChat] = useState(false);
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col"
    >
      <div className="p-6 flex flex-col h-full gap-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={astrologer.profileImage || 'https://i.pravatar.cc/150?img=1'}
                alt={astrologer.name}
                loading="lazy"
                className="w-16 h-16 rounded-full object-cover border-2 border-yellow-500"
              />
              <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${astrologer.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{astrologer.name}</h3>
              <div className="flex items-center space-x-2 mt-1">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="ml-1 text-sm font-medium">{astrologer.rating}</span>
                  <span className="text-gray-500 text-sm ml-1">({astrologer.totalRatings})</span>
                </div>
                <span className="text-gray-500 text-sm">•</span>
                <span className="text-gray-600 text-sm">{astrologer.experience} years</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-yellow-600">₹{astrologer.pricePerMinute}</div>
            <div className="text-gray-500 text-sm">per minute</div>
          </div>
        </div>

        {/* Specializations */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {astrologer.specializations?.slice(0, 3).map((spec, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-medium"
              >
                {spec.charAt(0).toUpperCase() + spec.slice(1)}
              </span>
            ))}
            {astrologer.specializations?.length > 3 && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                +{astrologer.specializations.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Expertise & Languages */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-600 text-sm">
            <Globe className="w-4 h-4 mr-2" />
            <span className="font-medium">Expertise: </span>
            <span className="ml-1">{astrologer.expertise?.slice(0, 2).join(', ')}</span>
          </div>
          <div className="flex items-center text-gray-600 text-sm">
            <MessageCircle className="w-4 h-4 mr-2" />
            <span className="font-medium">Languages: </span>
            <span className="ml-1">{astrologer.languages?.slice(0, 2).join(', ')}</span>
          </div>
          <div className="flex items-center text-gray-600 text-sm">
            <Clock className="w-4 h-4 mr-2" />
            <span className="font-medium">Consultations: </span>
            <span className="ml-1">{astrologer.totalConsultations?.toLocaleString() || '0'}</span>
          </div>
        </div>

        {/* About */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {astrologer.about}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-auto">
          <button
            onClick={handleStartChat}
            disabled={isStartingChat || !astrologer.isOnline || !astrologer.isAvailable}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-semibold transition-all duration-300 shadow-sm ${
              !astrologer.isOnline || !astrologer.isAvailable
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:shadow-lg hover:scale-105'
            }`}
          >
            {isStartingChat ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Starting...</span>
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5" />
                <span>Start Chat</span>
              </>
            )}
          </button>

          <div className="flex space-x-2 items-stretch">
            <button
              className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 h-full bg-amber-50 text-amber-800 rounded-xl font-semibold hover:bg-amber-100 transition-all shadow-sm"
              disabled={!astrologer.isOnline}
            > 
              <Phone className="w-5 h-5" />
              <span className="hidden sm:inline">Call</span>
            </button>
            <button
              className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 h-full bg-slate-900 text-amber-100 rounded-xl font-semibold hover:bg-slate-800 transition-all shadow-sm"
              disabled={!astrologer.isOnline}
            >
              <Video className="w-5 h-5" />
              <span className="hidden sm:inline">Video</span>
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${astrologer.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm font-medium">
                {astrologer.isOnline ? 'Online Now' : 'Currently Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AstrologerCard;