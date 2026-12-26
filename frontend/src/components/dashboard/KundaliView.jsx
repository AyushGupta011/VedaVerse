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
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import { toJpeg } from 'html-to-image';
import { calculateKundli } from '../../utils/kundaliCalculator';
import { useAuth } from '../../utils/auth';
import { kundaliAPI } from '../../utils/api';
import { KundliMiniChart } from '../astrology/CelestialArt';
import { ZodiacWheel } from '../chat/CosmicThinking';

const KundliView = ({ onEditDetails }) => {
  const { user } = useAuth();
  const [kundliData, setKundliData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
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

  const buildSummaryText = () => {
    const dobStr = user?.dateOfBirth
      ? new Date(user.dateOfBirth).toLocaleDateString('en-IN')
      : '—';
    const lines = [
      `VedaVerse Janam Kundli — ${user?.name || 'Natal Chart'}`,
      `Birth: ${dobStr}${user?.timeOfBirth ? ` · ${user.timeOfBirth}` : ''}${user?.placeOfBirth ? ` · ${user.placeOfBirth}` : ''}`,
      `Sun: ${kundliData?.sunSign || '—'} | Moon: ${kundliData?.moonSign || '—'} | Ascendant: ${kundliData?.ascendant || '—'} | Nakshatra: ${kundliData?.nakshatra || '—'}`,
    ];
    if (kundliData?.currentDasha?.mahadasha) {
      lines.push(
        `Current Dasha: ${kundliData.currentDasha.mahadasha} / ${kundliData.currentDasha.antardasha || '—'}`
      );
    }
    lines.push(window.location.href);
    return lines.join('\n');
  };

  // Pure vector jsPDF export (avoids html2canvas crash on Tailwind v4 oklch() colors)
  const handleExportPdf = async () => {
    if (!kundliData || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 16;
      const contentW = pageW - margin * 2;
      let y = margin;

      const paintBg = () => {
        pdf.setFillColor(13, 12, 11); // #0d0c0b
        pdf.rect(0, 0, pageW, pageH, 'F');
      };

      const ensureSpace = (neededMm) => {
        if (y + neededMm > pageH - margin) {
          pdf.addPage();
          paintBg();
          y = margin;
        }
      };

      const drawSectionLabel = (label) => {
        ensureSpace(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.5);
        pdf.setTextColor(200, 162, 95); // #c8a25f
        pdf.text(label.toUpperCase(), margin, y);
        y += 2;
        pdf.setDrawColor(60, 52, 40);
        pdf.setLineWidth(0.25);
        pdf.line(margin, y, pageW - margin, y);
        y += 6;
      };

      paintBg();

      // Header
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(200, 162, 95);
      pdf.text('VEDAVERSE  ·  JANAM KUNDLI REPORT', margin, y);
      y += 9;

      pdf.setFont('times', 'normal');
      pdf.setFontSize(26);
      pdf.setTextColor(245, 239, 230); // #f5efe6
      pdf.text(user?.name ? `${user.name}` : 'Natal Chart Summary', margin, y);
      y += 7;

      const dobStr = user?.dateOfBirth
        ? new Date(user.dateOfBirth).toLocaleDateString('en-IN')
        : '—';
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.5);
      pdf.setTextColor(183, 174, 160);
      pdf.text(
        `Date: ${dobStr}    |    Time: ${user?.timeOfBirth || '—'}    |    Place: ${user?.placeOfBirth || '—'}`,
        margin,
        y
      );
      y += 6;

      pdf.setDrawColor(200, 162, 95);
      pdf.setLineWidth(0.35);
      pdf.line(margin, y, pageW - margin, y);
      y += 10;

      // Core Placements (4 cards)
      drawSectionLabel('Core Placements');
      const coreItems = [
        ['Sun Sign', kundliData.sunSign || '—'],
        ['Moon Sign', kundliData.moonSign || '—'],
        ['Ascendant (Lagna)', kundliData.ascendant || '—'],
        ['Nakshatra', kundliData.nakshatra || '—'],
      ];
      const gap = 4;
      const cardW = (contentW - gap) / 2;
      const cardH = 18;
      coreItems.forEach(([label, value], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = margin + col * (cardW + gap);
        const cy = y + row * (cardH + gap);
        pdf.setFillColor(23, 21, 18);
        pdf.setDrawColor(54, 48, 39);
        pdf.roundedRect(cx, cy, cardW, cardH, 2, 2, 'FD');
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(125, 116, 104);
        pdf.text(label, cx + 4, cy + 6);
        pdf.setFont('times', 'bold');
        pdf.setFontSize(14);
        pdf.setTextColor(245, 239, 230);
        pdf.text(String(value), cx + 4, cy + 13.5);
      });
      y += cardH * 2 + gap + 8;

      // Active Dasha
      if (kundliData.currentDasha) {
        drawSectionLabel('Active Vimshottari Dasha');
        pdf.setFillColor(27, 25, 22);
        pdf.setDrawColor(200, 162, 95);
        pdf.roundedRect(margin, y, contentW, 20, 2, 2, 'FD');
        pdf.setFont('times', 'bold');
        pdf.setFontSize(15);
        pdf.setTextColor(217, 184, 120);
        pdf.text(
          `${kundliData.currentDasha.mahadasha || '—'} Mahadasha`,
          margin + 5,
          y + 8.5
        );
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.5);
        pdf.setTextColor(183, 174, 160);
        pdf.text(
          `${kundliData.currentDasha.antardasha || '—'} Antardasha`,
          margin + 5,
          y + 15
        );
        if (kundliData.currentDasha.endDate) {
          const endStr = new Date(kundliData.currentDasha.endDate).toLocaleDateString('en-IN');
          pdf.setFont('courier', 'normal');
          pdf.setFontSize(8.5);
          pdf.setTextColor(217, 184, 120);
          pdf.text(`ENDS ${endStr}`, pageW - margin - 5, y + 11.5, { align: 'right' });
        }
        y += 28;
      }

      // Yogas & Doshas
      const yogasList = Array.isArray(kundliData.yogas) ? kundliData.yogas : [];
      const doshasList = Array.isArray(kundliData.doshas) ? kundliData.doshas : [];

      drawSectionLabel(`Auspicious Yogas (${yogasList.length})`);
      if (yogasList.length === 0) {
        pdf.setFont('helvetica', 'italic');
        pdf.setFontSize(9.5);
        pdf.setTextColor(125, 116, 104);
        pdf.text('No major yogas flagged in this summary.', margin, y);
        y += 8;
      } else {
        yogasList.forEach((yoga) => {
          const title = typeof yoga === 'object' ? yoga.name : String(yoga);
          const desc = typeof yoga === 'object' && yoga.description ? yoga.description : '';
          const lines = desc ? pdf.splitTextToSize(desc, contentW - 8) : [];
          const blockH = 8 + lines.length * 4.2;
          ensureSpace(blockH + 3);
          pdf.setFillColor(20, 26, 22);
          pdf.setDrawColor(46, 94, 72);
          pdf.roundedRect(margin, y, contentW, blockH, 1.5, 1.5, 'FD');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9.5);
          pdf.setTextColor(110, 231, 183);
          pdf.text(title, margin + 4, y + 5.5);
          if (lines.length) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.5);
            pdf.setTextColor(183, 174, 160);
            pdf.text(lines, margin + 4, y + 10);
          }
          y += blockH + 3;
        });
        y += 4;
      }

      drawSectionLabel(`Planetary Doshas (${doshasList.length})`);
      if (doshasList.length === 0) {
        pdf.setFont('helvetica', 'italic');
        pdf.setFontSize(9.5);
        pdf.setTextColor(125, 116, 104);
        pdf.text('No major doshas detected in this summary.', margin, y);
        y += 8;
      } else {
        doshasList.forEach((dosha) => {
          const title = typeof dosha === 'object' ? dosha.name : String(dosha);
          const desc = typeof dosha === 'object' && dosha.description ? dosha.description : '';
          const lines = desc ? pdf.splitTextToSize(desc, contentW - 8) : [];
          const blockH = 8 + lines.length * 4.2;
          ensureSpace(blockH + 3);
          pdf.setFillColor(29, 21, 22);
          pdf.setDrawColor(120, 56, 64);
          pdf.roundedRect(margin, y, contentW, blockH, 1.5, 1.5, 'FD');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9.5);
          pdf.setTextColor(253, 164, 175);
          pdf.text(title, margin + 4, y + 5.5);
          if (lines.length) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.5);
            pdf.setTextColor(183, 174, 160);
            pdf.text(lines, margin + 4, y + 10);
          }
          y += blockH + 3;
        });
        y += 4;
      }

      // Planetary Positions Table
      const planetList = Array.isArray(kundliData.planetaryPositions)
        ? kundliData.planetaryPositions
        : [];
      if (planetList.length > 0) {
        drawSectionLabel('Planetary Positions');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        pdf.setTextColor(125, 116, 104);
        pdf.text('PLANET', margin + 2, y);
        pdf.text('SIGN', margin + 52, y);
        pdf.text('HOUSE', margin + 108, y);
        pdf.text('LONGITUDE', pageW - margin - 2, y, { align: 'right' });
        y += 4;

        planetList.forEach((p, idx) => {
          ensureSpace(8);
          if (idx % 2 === 0) {
            pdf.setFillColor(22, 20, 17);
            pdf.rect(margin, y - 3.5, contentW, 7, 'F');
          }
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9.5);
          pdf.setTextColor(245, 239, 230);
          pdf.text(String(p.name || '—'), margin + 2, y + 1);
          pdf.setTextColor(217, 184, 120);
          pdf.text(String(p.sign || '—'), margin + 52, y + 1);
          pdf.setTextColor(245, 239, 230);
          pdf.text(String(p.house ?? '—'), margin + 108, y + 1);
          pdf.setTextColor(183, 174, 160);
          const deg = typeof p.degree === 'number' ? `${p.degree.toFixed(2)}°` : '0.00°';
          pdf.text(deg, pageW - margin - 2, y + 1, { align: 'right' });
          y += 7;
        });
        y += 6;
      }

      // Houses
      const houseList = Array.isArray(kundliData.houses) ? kundliData.houses : [];
      if (houseList.length > 0) {
        drawSectionLabel('12 Houses');
        const hColW = (contentW - gap * 2) / 3;
        const hCardH = 12;
        houseList.forEach((h, i) => {
          const col = i % 3;
          if (col === 0) ensureSpace(hCardH + gap);
          const hx = margin + col * (hColW + gap);
          pdf.setFillColor(23, 21, 18);
          pdf.setDrawColor(50, 44, 36);
          pdf.roundedRect(hx, y, hColW, hCardH, 1.5, 1.5, 'FD');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(7.5);
          pdf.setTextColor(200, 162, 95);
          pdf.text(`HOUSE ${String(h.number).padStart(2, '0')}`, hx + 3, y + 4.8);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9);
          pdf.setTextColor(245, 239, 230);
          pdf.text(String(h.sign || '—'), hx + 3, y + 9.5);
          if (col === 2 || i === houseList.length - 1) y += hCardH + gap;
        });
        y += 6;
      }

      // Remedies
      const remediesList = Array.isArray(kundliData.remedies) ? kundliData.remedies : [];
      if (remediesList.length > 0) {
        drawSectionLabel('Recommended Remedies');
        remediesList.forEach((r, idx) => {
          const lines = pdf.splitTextToSize(`${idx + 1}. ${String(r)}`, contentW - 8);
          const blockH = lines.length * 4.5 + 4;
          ensureSpace(blockH + 3);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9.5);
          pdf.setTextColor(232, 224, 212);
          pdf.text(lines, margin + 2, y + 4);
          y += blockH;
        });
      }

      // Footer on last page
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(110, 102, 92);
      pdf.text(
        `Generated by VedaVerse · ${new Date().toLocaleDateString('en-IN')}`,
        margin,
        pageH - 8
      );

      const safeName = (user?.name || 'kundli').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      pdf.save(`vedaverse-kundli-${safeName}.pdf`);
      toast.success('PDF exported');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Share using html-to-image (supports Tailwind v4 oklch()), with native/clipboard fallbacks
  const handleShare = async () => {
    if (!kundliData || isSharing) return;
    setIsSharing(true);
    const summaryText = buildSummaryText();

    try {
      let dataUrl = null;
      if (captureRef.current) {
        try {
          dataUrl = await toJpeg(captureRef.current, {
            quality: 0.92,
            pixelRatio: 2,
            backgroundColor: '#0d0c0b',
            cacheBust: true,
          });
        } catch (imgErr) {
          console.warn('Image snapshot unavailable, falling back to text share:', imgErr);
        }
      }

      if (dataUrl) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'vedaverse-kundli.jpg', { type: 'image/jpeg' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'My VedaVerse Kundli',
            text: summaryText,
          });
          toast.success('Kundli shared');
          return;
        }
      }

      if (navigator.share) {
        await navigator.share({
          title: 'My VedaVerse Kundli',
          text: summaryText,
          url: window.location.href,
        });
        toast.success('Kundli shared');
        return;
      }

      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'vedaverse-kundli.jpg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast.success('Kundli image downloaded');
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        toast.success('Kundli summary copied to clipboard');
      } else {
        toast.error('Sharing is not supported on this browser.');
      }
    } catch (err) {
      // User closing the native share sheet is not an error
      if (err?.name === 'AbortError') return;
      console.error('Share error:', err);
      toast.error('Failed to share. Please try again.');
    } finally {
      setIsSharing(false);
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
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="vv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 text-[#c8a25f] animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#c8a25f]" />
            )}
            {isExportingPdf ? 'Exporting...' : 'Export PDF'}
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={isSharing}
            className="vv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
          >
            {isSharing ? (
              <Loader2 className="w-3.5 h-3.5 text-[#c8a25f] animate-spin" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-[#c8a25f]" />
            )}
            {isSharing ? 'Preparing...' : 'Share'}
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
