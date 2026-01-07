import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Download, Share2, Printer, Star, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { calculateKundli } from '../../utils/kundaliCalculator';
import { useAuth } from '../../utils/auth';
import { kundaliAPI } from '../../utils/api';
// PDF & image capture
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const KundliView = () => {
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
      setIsGenerating(false);
    } catch (error) {
      console.error('Error fetching kundali:', error);
      // Fallback to local calculation
      const data = calculateKundli(
        user.dateOfBirth,
        user.timeOfBirth,
        user.placeOfBirth
      );
      setKundliData(data);
      setIsGenerating(false);
    }
  };

  const handleUpdateDetails = () => {
    // Implement update birth details functionality
    toast.info('Redirect to profile page to update birth details');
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
        backgroundColor: '#ffffff',
        useCORS: true,
        allowTaint: false,
        logging: false,
        windowWidth: document.documentElement.clientWidth,
      });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);

      if (format === 'pdf') {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        // Calculate how many source pixels fit on one PDF page when scaled by width
        const pageHeightPx = Math.floor((pageHeight / pageWidth) * canvas.width);

        let y = 0;
        while (y < canvas.height) {
          const sliceHeight = Math.min(pageHeightPx, canvas.height - y);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext('2d');
          // Copy a slice from the full canvas into the slice canvas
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
          const sliceImg = sliceCanvas.toDataURL('image/jpeg', 1.0);
          // Add slice to PDF scaled to full page width/height
          pdf.addImage(sliceImg, 'JPEG', 0, 0, pageWidth, pageHeight);
          y += sliceHeight;
          if (y < canvas.height) pdf.addPage();
        }
        pdf.save('kundli.pdf');
        toast.success('PDF exported');
      } else if (format === 'image') {
        // Try Web Share API with image
        const res = await fetch(imgData);
        const blob = await res.blob();
        const file = new File([blob], 'kundli.jpg', { type: 'image/jpeg' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'My Kundli', text: 'Sharing my kundli analysis.' });
          toast.success('Shared image');
        } else if (navigator.share) {
          await navigator.share({ title: 'My Kundli', text: 'Sharing my kundli analysis.', url: window.location.href });
          toast.success('Shared link');
        } else {
          // Fallback: download image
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
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Birth Details Required</h3>
          <p className="text-gray-600 mb-6">
            Please provide your complete birth details to generate your personalized kundli.
          </p>
          <button
            onClick={handleUpdateDetails}
            className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
          >
            Add Birth Details
          </button>
        </div>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Generating Your Kundli</h3>
          <p className="text-gray-600">Analyzing planetary positions and calculating horoscope...</p>
        </div>
      </div>
    );
  }

  if (!kundliData) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6" ref={captureRef}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              Your Kundli Analysis
            </h1>
            <p className="text-gray-600">
              Complete astrological analysis based on your birth details
            </p>
          </div>
          
          <div className="flex space-x-3 mt-4 md:mt-0">
            <button
              onClick={() => exportKundli('pdf')}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={() => exportKundli('image')}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Birth Details Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Birth Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="text-sm text-gray-500">Date of Birth</div>
                <div className="font-medium">{new Date(user.dateOfBirth).toLocaleDateString('en-IN')}</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="text-sm text-gray-500">Time of Birth</div>
                <div className="font-medium">{user.timeOfBirth || 'Not specified'}</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="text-sm text-gray-500">Place of Birth</div>
                <div className="font-medium">{user.placeOfBirth || 'Not specified'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Details Full Width (no 3D) */}
      <div className="grid grid-cols-1 gap-8">
        {/* Details */}
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600">Sun Sign</span>
                <span className="font-bold text-amber-700">{kundliData.sunSign}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600">Moon Sign</span>
                <span className="font-bold text-slate-800">{kundliData.moonSign}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600">Ascendant</span>
                <span className="font-bold text-amber-700">{kundliData.ascendant}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Nakshatra</span>
                <span className="font-bold text-amber-700">{kundliData.nakshatra}</span>
              </div>
            </div>
          </div>

          {/* Current Dasha */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Current Period (Dasha)</h3>
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-700 mb-2">
                    {kundliData.currentDasha.mahadasha} Mahadasha
                  </div>
                  <div className="text-lg text-slate-800 mb-1">
                    {kundliData.currentDasha.antardasha} Antardasha
                  </div>
                  <div className="text-sm text-gray-600">
                    Ends: {new Date(kundliData.currentDasha.endDate).toLocaleDateString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

          {/* Yogas & Doshas */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Yogas & Doshas</h3>
            
            {/* Yogas */}
            {kundliData?.yogas && Array.isArray(kundliData.yogas) && kundliData.yogas.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-green-700 mb-2">Auspicious Yogas</h4>
                <div className="space-y-2">
                  {kundliData.yogas.map((yoga, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-green-500" />
                      <span className="text-sm">{typeof yoga === 'object' ? yoga.name : yoga}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Doshas */}
            {kundliData?.doshas && Array.isArray(kundliData.doshas) && kundliData.doshas.length > 0 && (
              <div>
                <h4 className="font-medium text-red-700 mb-2">Planetary Doshas</h4>
                <div className="space-y-2">
                  {kundliData.doshas.map((dosha, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span className="text-sm">{typeof dosha === 'object' ? dosha.name : dosha}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {kundliData.yogas.length === 0 && kundliData.doshas.length === 0 && (
              <p className="text-gray-500 text-sm">No significant yogas or doshas detected.</p>
            )}
          </div>

          {/* Remedies */}
            {kundliData?.remedies && Array.isArray(kundliData.remedies) && kundliData.remedies.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Suggested Remedies</h3>
              <div className="space-y-3">
                {kundliData.remedies.map((remedy, idx) => (
                  <div key={idx} className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                    <p className="text-sm text-amber-800 flex items-start">
                      <span className="mr-2">✨</span>
                      {remedy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs for Detailed Analysis */}
      <div className="mt-8">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {['overview', 'planets', 'houses', 'predictions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 px-1 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-yellow-500 text-yellow-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'planets' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Planetary Positions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.isArray(kundliData?.planetaryPositions) ? (
                  kundliData.planetaryPositions.map((planet, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium capitalize">{planet.name}</span>
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: planet.color }} />
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>House: {planet.house}</div>
                        <div>Sign: {planet.sign}</div>
                        <div>Degree: {planet.degree?.toFixed(2) || 0}°</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No planetary data available</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'houses' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">House Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.isArray(kundliData?.houses) && kundliData.houses.length > 0 ? (
                  kundliData.houses.map((house) => (
                    <div key={house.number} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-yellow-600">House {house.number}</span>
                        <span className="text-sm text-gray-500">{house.sign}</span>
                      </div>
                      <div className="text-sm text-gray-600">Degree: {house.degree?.toFixed(2) || 0}°</div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No house data available</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getPlanetColor = (planet) => {
  const colors = {
    sun: '#FFD700',
    moon: '#C0C0C0',
    mars: '#FF4500',
    mercury: '#32CD32',
    jupiter: '#FFA500',
    venus: '#FF69B4',
    saturn: '#708090',
    rahu: '#8B0000',
    ketu: '#2F4F4F'
  };
  return colors[planet.toLowerCase()] || '#666';
};

export default KundliView;