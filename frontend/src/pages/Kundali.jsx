import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Edit2, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import KundliView from '../components/dashboard/KundaliView';
import { useAuth } from '../utils/auth';
import { kundaliAPI }  from '../utils/api.js';

const Kundli = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [birthDetails, setBirthDetails] = useState({
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: ''
  });
  const [originalDetails, setOriginalDetails] = useState({
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: ''
  });

  useEffect(() => {
    if (user) {
      const details = {
        dateOfBirth: user.dateOfBirth || '',
        timeOfBirth: user.timeOfBirth || '',
        placeOfBirth: user.placeOfBirth || ''
      };
      setBirthDetails(details);
      setOriginalDetails(details);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBirthDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveDetails = async () => {
    setIsSaving(true);
    try {
      // Validate inputs
      if (!birthDetails.dateOfBirth || !birthDetails.timeOfBirth || !birthDetails.placeOfBirth) {
        toast.error('Please fill in all birth details');
        setIsSaving(false);
        return;
      }

      // Update user profile via API
      const response = await kundaliAPI.saveKundali(birthDetails);
      
      // Update local storage and context
      updateProfile(response.data.userDetails);
      setOriginalDetails(birthDetails);
      setIsEditing(false);
      
      toast.success('Birth details updated and Kundali calculated successfully!');
    } catch (error) {
      console.error('Error updating birth details:', error);
      toast.error(error.response?.data?.message || 'Failed to update birth details. Please try again.');
      setBirthDetails(originalDetails);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setBirthDetails(originalDetails);
    setIsEditing(false);
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                My Kundli
              </h1>
              <p className="text-gray-600">
                Personalized horoscope based on your birth details
              </p>
            </div>
            
            {user?.dateOfBirth ? (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {isEditing ? (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Edit2 className="w-5 h-5" />
                    <span>Edit Birth Details</span>
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>

        {/* Birth Details Form/Display */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-800 mb-6">
            {isEditing ? 'Edit Birth Details' : 'Your Birth Details'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Date of Birth
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formatDateForInput(birthDetails.dateOfBirth)}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  max={new Date().toISOString().split('T')[0]}
                />
              ) : (
                <div className="text-lg font-medium">
                  {birthDetails.dateOfBirth 
                    ? new Date(birthDetails.dateOfBirth).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })
                    : 'Not set'}
                </div>
              )}
            </div>

            {/* Time of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Time of Birth
              </label>
              {isEditing ? (
                <input
                  type="time"
                  name="timeOfBirth"
                  value={birthDetails.timeOfBirth || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                />
              ) : (
                <div className="text-lg font-medium">
                  {birthDetails.timeOfBirth || 'Not specified'}
                </div>
              )}
            </div>

            {/* Place of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Place of Birth
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="placeOfBirth"
                  value={birthDetails.placeOfBirth || ''}
                  onChange={handleInputChange}
                  placeholder="City, State, Country"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                />
              ) : (
                <div className="text-lg font-medium">
                  {birthDetails.placeOfBirth || 'Not specified'}
                </div>
              )}
            </div>
          </div>

          {/* Edit Actions */}
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200"
            >
              <button
                onClick={handleCancelEdit}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDetails}
                disabled={isSaving}
                className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Save Details</span>
                  </>
                )}
              </button>
            </motion.div>
          )}
        </div>

        {/* Important Note */}
        {!user?.dateOfBirth && !isEditing && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="text-yellow-600">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-2">Birth Details Required</h4>
                <p className="text-gray-600 mb-4">
                  To generate your personalized kundli, please provide your complete birth details including date, time, and place of birth.
                </p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
                >
                  Add Birth Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Kundli Display */}
        {user?.dateOfBirth ? (
          <KundliView />
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Complete Your Birth Details
            </h3>
            <p className="text-gray-600 max-w-md mx-auto mb-8">
              Please add your birth details above to generate your personalized kundli chart and astrological analysis.
            </p>
          </div>
        )}

        {/* Astrological Information */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Understanding Your Kundli
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Sun Sign (Rashi)',
                description: 'Your zodiac sign based on date of birth, representing your core personality.',
                color: 'from-amber-400 to-amber-600'
              },
              {
                title: 'Moon Sign',
                description: 'Represents your emotions, mind, and inner self. Changes every 2.5 days.',
                color: 'from-amber-400 to-amber-600'
              },
              {
                title: 'Ascendant (Lagna)',
                description: 'Rising sign at time of birth, showing how others perceive you.',
                color: 'from-amber-400 to-amber-600'
              },
              {
                title: 'Planetary Positions',
                description: 'Positions of planets at birth time influencing different life aspects.',
                color: 'from-amber-400 to-amber-600'
              }
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${item.color} rounded-lg flex items-center justify-center text-white text-2xl font-bold mb-4`}>
                  {index + 1}
                </div>
                <h4 className="font-bold text-gray-800 mb-2">{item.title}</h4>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Kundli;