import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Download,
  Share2,
  Star,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { calculateKundli } from '../../utils/kundaliCalculator';
import { useAuth } from '../../utils/auth';
import { kundaliAPI } from '../../utils/api';
import { KundliMiniChart } from '../astrology/CelestialArt';
import { ZodiacWheel } from '../chat/CosmicThinking';

const KundliView = ({ onEditDetails }) => {
  const { user } = useAuth();
  const [kundliData, setKundliData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const captureRef = useRef(null);

  useEffect(() => {
    if (user?.dateOfBirth) {
      fetchKundali();
    }
  }, [user]);

  const fetchKundali = async () => {
    setIsGenerating(true);
    try {
      const response = await kundaliAPI.getMyKundali();
      setKundliData(response.data.kundaliData);
    } catch (error) {
      console.error('Error fetching kundali:', error);
      const data = calculateKundli(
        user.dateOfBirth,
        user.timeOfBirth,
        user.placeOfBirth
      );
      setKundliData(data);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateDetails = () => {
    if (onEditDetails) {
      onEditDetails();
      return;
    }
    toast('Update your birth details above to recalculate your Kundli.');
  };

  const exportKundli = async (format) => {
    if (!captureRef.current) {
      toast.error('Unable to capture content.');
      return;
    }

    try {
      const element = captureRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#0d0c0b',
        useCORS: true,
        allowTaint: false,
        logging: false,
        windowWidth: document.documentElement.clientWidth,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.96);

      if (format === 'pdf') {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const pageHeightPx = Math.floor((pageHeight / pageWidth) * canvas.width);

        let y = 0;
        while (y < canvas.height) {
          const sliceHeight = Math.min(pageHeightPx, canvas.height - y);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext('2d');
          ctx.drawImage(
            canvas,
            0,
            y,
            canvas.width,
            sliceHeight,
            0,
            0,
            sliceCanvas.width,
            sliceCanvas.height
          );
          const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.96);
          pdf.addImage(sliceImg, 'JPEG', 0, 0, pageWidth, pageHeight);
          y += sliceHeight;
          if (y < canvas.height) pdf.addPage();
        }
        pdf.save('kundli.pdf');
        toast.success('PDF exported');
      } else if (format === 'image') {
        const res = await fetch(imgData);
        const blob = await res.blob();
        const file = new File([blob], 'kundli.jpg', { type: 'image/jpeg' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'My Kundli',
            text: 'Sharing my kundli analysis.',
          });
          toast.success('Shared image');
        } else if (navigator.share) {
          await navigator.share({
            title: 'My Kundli',
            text: 'Sharing my kundli analysis.',
            url: window.location.href,
          });
          toast.success('Shared link');
        } else {
          const a = document.createElement('a');
          a.href = imgData;
          a.download = 'kundli.jpg';
          a.click();
          toast.success('Image downloaded');
        }
      }
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Failed to export. Please try again.');
    }
  };

  if (!user?.dateOfBirth) {
    return (
      <div className="vv-panel rounded-2xl p-8 text-center">
        <AlertCircle className="w-8 h-8 text-[#c8a25f] mx-auto mb-3" />
        <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">Birth details required</h3>
        <p className="text-sm text-[#b7aea0] mb-6">
          Provide your date, time, and city of birth to generate your Kundli chart.
        </p>
        <button
          type="button"
          onClick={handleUpdateDetails}
          className="vv-btn-gold px-5 py-2.5 rounded-lg text-sm cursor-pointer"
        >
          Add birth details
        </button>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="vv-panel rounded-2xl py-16 text-center flex flex-col items-center">
        <ZodiacWheel size={56} className="mb-4" />
        <h3 className="vv-serif text-2xl text-[#f5efe6] mb-1">Calculating chart</h3>
        <p className="vv-mono text-[11px] text-[#7d7468]">
          ANALYZING PLANETARY LONGITUDES
        </p>
      </div>
    );
  }

  if (!kundliData) return null;

  const yogas = Array.isArray(kundliData?.yogas) ? kundliData.yogas : [];
  const doshas = Array.isArray(kundliData?.doshas) ? kundliData.doshas : [];
  const remedies = Array.isArray(kundliData?.remedies) ? kundliData.remedies : [];
  const planets = Array.isArray(kundliData?.planetaryPositions)
    ? kundliData.planetaryPositions
    : [];
  const houses = Array.isArray(kundliData?.houses) ? kundliData.houses : [];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'planets', label: 'Planetary Positions' },
    { id: 'houses', label: 'Houses' },
    { id: 'remedies', label: 'Remedies' },
  ];

  return (
    <div ref={captureRef} className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
            Computed Analysis
          </p>
          <h2 className="vv-serif text-3xl text-[#f5efe6]">Natal Chart Summary</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportKundli('pdf')}
            className="vv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#c8a25f]" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => exportKundli('image')}
            className="vv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#c8a25f]" />
            Share
          </button>
        </div>
      </div>

      {/* Top Snapshot Row: Chart + Key Signs & Dasha */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 vv-panel rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
              North Indian Chart
            </span>
            <span className="vv-mono text-[10px] text-[#7d7468]">D-1 LAGNA</span>
          </div>
          <KundliMiniChart />
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Core Signs */}
          <div className="vv-panel rounded-2xl p-6">
            <h3 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f] mb-4">
              Core Placements
            </h3>
            <div className="grid grid-cols-2 gap-3.5">
              {[
                { label: 'Sun Sign', value: kundliData.sunSign },
                { label: 'Moon Sign', value: kundliData.moonSign },
                { label: 'Ascendant (Lagna)', value: kundliData.ascendant },
                { label: 'Nakshatra', value: kundliData.nakshatra },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] p-4"
                >
                  <p className="text-[11px] text-[#7d7468] mb-1">{item.label}</p>
                  <p className="vv-serif text-xl text-[#f5efe6]">{item.value || '—'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Current Dasha */}
          {kundliData.currentDasha && (
            <div className="vv-panel rounded-2xl p-6 border-[rgba(200,162,95,0.28)]">
              <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f] mb-3">
                Active Vimshottari Dasha
              </p>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="vv-serif text-3xl text-[#f5efe6]">
                    {kundliData.currentDasha.mahadasha}{' '}
                    <span className="italic text-[#d4b06c]">Mahadasha</span>
                  </p>
                  <p className="text-sm text-[#b7aea0] mt-1">
                    {kundliData.currentDasha.antardasha} Antardasha
                  </p>
                </div>
                <span className="vv-mono text-xs px-3 py-1.5 rounded-lg bg-[rgba(200,162,95,0.1)] border border-[rgba(200,162,95,0.28)] text-[#d9b878] shrink-0">
                  ENDS {new Date(kundliData.currentDasha.endDate).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          )}

          {/* Birth Metadata Strip */}
          <div className="vv-card rounded-xl px-5 py-3.5 grid grid-cols-3 gap-4 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-3.5 h-3.5 text-[#c8a25f] shrink-0" />
              <span className="vv-mono text-[#f5efe6] truncate">
                {new Date(user.dateOfBirth).toLocaleDateString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-3.5 h-3.5 text-[#c8a25f] shrink-0" />
              <span className="vv-mono text-[#f5efe6] truncate">
                {user.timeOfBirth || '—'}
              </span>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#c8a25f] shrink-0" />
              <span className="text-[#f5efe6] truncate">{user.placeOfBirth || '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="vv-panel rounded-2xl overflow-hidden">
        <div className="border-b border-[rgba(237,227,206,0.08)] px-4 sm:px-6 overflow-x-auto">
          <nav className="flex gap-6" aria-label="Chart sections">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-3.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-[#d9b878]' : 'text-[#7d7468] hover:text-[#f5efe6]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="kundliTabUnderline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#d4b06c]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-emerald-400 mb-3">
                      Auspicious Yogas ({yogas.length})
                    </h4>
                    {yogas.length > 0 ? (
                      <div className="space-y-2.5">
                        {yogas.map((yoga, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#1b1916] border border-emerald-500/20"
                          >
                            <Star className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm text-[#f5efe6] font-medium">
                                {typeof yoga === 'object' ? yoga.name : yoga}
                              </p>
                              {typeof yoga === 'object' && yoga.description && (
                                <p className="text-xs text-[#b7aea0] mt-0.5">{yoga.description}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#7d7468]">No major yogas flagged in this summary.</p>
                    )}
                  </div>

                  <div>
                    <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-rose-400 mb-3">
                      Planetary Doshas ({doshas.length})
                    </h4>
                    {doshas.length > 0 ? (
                      <div className="space-y-2.5">
                        {doshas.map((dosha, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#1b1916] border border-rose-500/25"
                          >
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm text-[#f5efe6] font-medium">
                                {typeof dosha === 'object' ? dosha.name : dosha}
                              </p>
                              {typeof dosha === 'object' && dosha.description && (
                                <p className="text-xs text-[#b7aea0] mt-0.5">{dosha.description}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#7d7468]">No major doshas detected in this summary.</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'planets' && (
                planets.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {planets.map((planet, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] p-4"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="vv-serif text-lg text-[#f5efe6] capitalize">
                            {planet.name}
                          </span>
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: planet.color || '#c8a25f' }}
                          />
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-[#7d7468]">House</span>
                            <span className="vv-mono text-[#f5efe6]">{planet.house}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#7d7468]">Sign</span>
                            <span className="text-[#d9b878] font-medium">{planet.sign}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#7d7468]">Longitude</span>
                            <span className="vv-mono text-[#b7aea0]">
                              {planet.degree?.toFixed(2) || '0.00'}°
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#7d7468]">No planetary position data available.</p>
                )
              )}

              {activeTab === 'houses' && (
                houses.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {houses.map((house) => (
                      <div
                        key={house.number}
                        className="rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] p-4 flex items-center justify-between"
                      >
                        <div>
                          <span className="vv-mono text-[10px] uppercase tracking-wider text-[#c8a25f] block">
                            House {String(house.number).padStart(2, '0')}
                          </span>
                          <span className="text-sm font-medium text-[#f5efe6] mt-0.5 block">
                            {house.sign}
                          </span>
                        </div>
                        <span className="vv-mono text-xs text-[#7d7468]">
                          {house.degree?.toFixed(2) || '0.00'}°
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#7d7468]">No house analysis data available.</p>
                )
              )}

              {activeTab === 'remedies' && (
                remedies.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-3.5">
                    {remedies.map((remedy, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-4 rounded-xl bg-[#1b1916] border border-[rgba(200,162,95,0.22)]"
                      >
                        <Sparkles className="w-4 h-4 text-[#d4b06c] shrink-0 mt-0.5" />
                        <p className="text-sm text-[#e8e0d4] leading-relaxed">{remedy}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#7d7468]">No remedies suggested for this chart.</p>
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default KundliView;
