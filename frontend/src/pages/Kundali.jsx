import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Edit2, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import KundliView from '../components/dashboard/KundaliView';
import {
  HairlineDraw,
  RevealSection,
  RevealText,
  StaggerGroup,
  StaggerItem,
} from '../components/common/MotionPrimitives';
import { KundliMiniChart } from '../components/astrology/CelestialArt';
import { useAuth } from '../utils/auth';
import { kundaliAPI } from '../utils/api.js';

const Kundli = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [birthDetails, setBirthDetails] = useState({
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: '',
  });
  const [originalDetails, setOriginalDetails] = useState({
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: '',
  });

  useEffect(() => {
    if (user) {
      const details = {
        dateOfBirth: user.dateOfBirth || '',
        timeOfBirth: user.timeOfBirth || '',
        placeOfBirth: user.placeOfBirth || '',
      };
      setBirthDetails(details);
      setOriginalDetails(details);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBirthDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveDetails = async () => {
    setIsSaving(true);
    try {
      if (!birthDetails.dateOfBirth || !birthDetails.timeOfBirth || !birthDetails.placeOfBirth) {
        toast.error('Please fill in all birth details');
        setIsSaving(false);
        return;
      }

      const response = await kundaliAPI.saveKundali(birthDetails);
      updateProfile(response.data.userDetails);
      setOriginalDetails(birthDetails);
      setIsEditing(false);

      toast.success('Birth details updated and Kundli calculated!');
    } catch (error) {
      console.error('Error updating birth details:', error);
      toast.error(error.response?.data?.message || 'Failed to update birth details.');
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
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
  };

  const fundamentals = [
    {
      index: '01',
      title: 'Sun Sign (Surya Rashi)',
      description: 'Reflects vitality, core identity, and the direction of your outward energy.',
    },
    {
      index: '02',
      title: 'Moon Sign (Chandra Rashi)',
      description: 'Governs emotional nature, mind, and intuitive rhythm—key for dasha periods.',
    },
    {
      index: '03',
      title: 'Ascendant (Lagna)',
      description: 'The eastern horizon sign at birth, anchoring all twelve Vedic house placements.',
    },
    {
      index: '04',
      title: 'Planetary Positions (Grahas)',
      description: 'Exact longitudes and house lords shaping career, union, health, and timing.',
    },
  ];

  return (
    <div className="vv-page min-h-screen pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="pb-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <RevealText className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                Birth Chart
              </RevealText>
              <h1 className="vv-serif text-4xl sm:text-5xl font-normal text-[#f5efe6]">
                <RevealText delay={0.08}>My Janam Kundli</RevealText>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="text-sm text-[#b7aea0] mt-1.5"
              >
                Maintain your natal coordinates for accurate houses, dashas, and consultation context.
              </motion.p>
            </div>

            {user?.dateOfBirth && (
              <button
                type="button"
                onClick={isEditing ? handleSaveDetails : () => setIsEditing(true)}
                disabled={isSaving}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shrink-0 cursor-pointer ${
                  isEditing ? 'vv-btn-gold' : 'vv-btn-ghost'
                }`}
              >
                {isEditing ? (
                  isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save changes
                    </>
                  )
                ) : (
                  <>
                    <Edit2 className="w-4 h-4 text-[#c8a25f]" />
                    Edit birth details
                  </>
                )}
              </button>
            )}
          </div>
          <HairlineDraw delay={0.22} className="mt-8" />
        </div>

        {/* Birth Details Panel */}
        <RevealSection className="vv-panel rounded-2xl p-6 sm:p-7 mb-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[rgba(237,227,206,0.08)]">
            <h2 className="vv-mono text-[11px] uppercase tracking-[0.14em] text-[#c8a25f]">
              {isEditing ? 'Update Natal Coordinates' : 'Natal Coordinates'}
            </h2>
            {!isEditing && user?.dateOfBirth && (
              <span className="vv-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                SAVED
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                <Calendar className="w-3.5 h-3.5 text-[#c8a25f]" />
                Date of birth
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formatDateForInput(birthDetails.dateOfBirth)}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-[#1b1916] border border-[rgba(237,227,206,0.12)] rounded-lg text-sm text-[#f5efe6] focus:outline-none focus:border-[rgba(200,162,95,0.5)] [color-scheme:dark]"
                  max={new Date().toISOString().split('T')[0]}
                />
              ) : (
                <div className="vv-mono text-base text-[#f5efe6]">
                  {birthDetails.dateOfBirth
                    ? new Date(birthDetails.dateOfBirth).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'Not set'}
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                <Clock className="w-3.5 h-3.5 text-[#c8a25f]" />
                Time of birth
              </label>
              {isEditing ? (
                <input
                  type="time"
                  name="timeOfBirth"
                  value={birthDetails.timeOfBirth || ''}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-[#1b1916] border border-[rgba(237,227,206,0.12)] rounded-lg text-sm text-[#f5efe6] focus:outline-none focus:border-[rgba(200,162,95,0.5)] [color-scheme:dark]"
                />
              ) : (
                <div className="vv-mono text-base text-[#f5efe6]">
                  {birthDetails.timeOfBirth || 'Not specified'}
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                <MapPin className="w-3.5 h-3.5 text-[#c8a25f]" />
                Place of birth
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="placeOfBirth"
                  value={birthDetails.placeOfBirth || ''}
                  onChange={handleInputChange}
                  placeholder="City, State, Country"
                  className="w-full px-3.5 py-2.5 bg-[#1b1916] border border-[rgba(237,227,206,0.12)] rounded-lg text-sm text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none focus:border-[rgba(200,162,95,0.5)]"
                />
              ) : (
                <div className="text-base font-medium text-[#f5efe6]">
                  {birthDetails.placeOfBirth || 'Not specified'}
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end gap-3 mt-7 pt-5 border-t border-[rgba(237,227,206,0.08)]"
            >
              <button
                type="button"
                onClick={handleCancelEdit}
                className="vv-btn-ghost px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDetails}
                disabled={isSaving}
                className="vv-btn-gold px-5 py-2 rounded-lg text-sm flex items-center gap-2 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save details</span>
                  </>
                )}
              </button>
            </motion.div>
          )}
        </RevealSection>

        {/* Main Chart or Empty Onboarding State */}
        {user?.dateOfBirth ? (
          <KundliView onEditDetails={() => setIsEditing(true)} />
        ) : (
          <RevealSection className="vv-panel rounded-2xl p-8 sm:p-12 mb-10">
            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7">
                <p className="vv-mono text-[10px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                  Setup Required
                </p>
                <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6] mb-3">
                  Generate your personalized birth chart
                </h2>
                <p className="text-sm text-[#b7aea0] leading-relaxed mb-6 max-w-lg">
                  Provide your birth date, exact time, and city to compute planetary longitudes, active Mahadasha periods, yogas, doshas, and tailored remedies.
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="vv-btn-gold px-5 py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  Add birth details
                </button>
              </div>
              <div className="md:col-span-5">
                <KundliMiniChart compact />
              </div>
            </div>
          </RevealSection>
        )}

        {/* Reference Guide */}
        <div className="mt-14 pt-12 border-t border-[rgba(237,227,206,0.08)]">
          <div className="mb-8">
            <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
              Reference Guide
            </RevealText>
            <h2 className="vv-serif text-3xl font-normal text-[#f5efe6]">
              Understanding your Kundli
            </h2>
          </div>

          <StaggerGroup className="grid md:grid-cols-2 lg:grid-cols-4 gap-4" stagger={0.07}>
            {fundamentals.map((item) => (
              <StaggerItem key={item.index}>
                <div className="vv-card-interactive rounded-xl p-5 h-full">
                  <span className="vv-mono text-[11px] text-[#c8a25f] block mb-3">
                    {item.index}
                  </span>
                  <h3 className="text-[15px] font-medium text-[#f5efe6] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#b7aea0] leading-relaxed">{item.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </div>
  );
};

export default Kundli;
