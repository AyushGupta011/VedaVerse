import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Compass,
  MessageSquare,
  Volume2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import AstrologerCard from '../components/astrologers/AstrologerCard';
import {
  AstrolabeDial,
  KundliMiniChart,
  PlanetaryStrip,
} from '../components/astrology/CelestialArt';
import {
  ATELIER_EASE,
  HairlineDraw,
  RevealSection,
  RevealText,
  RevealWords,
  ScrollProgressLine,
  StaggerGroup,
  StaggerItem,
} from '../components/common/MotionPrimitives';
import { astrologersAPI } from '../utils/api';
import { useAuth } from '../utils/auth';

const Home = () => {
  const [stats, setStats] = useState({
    totalConsultations: 0,
    activeAstrologers: 0,
    avgRating: 4.7,
    totalCount: 0,
  });

  const [astrologers, setAstrologers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    setIsLoading(true);
    try {
      const response = await astrologersAPI.getAll();
      const astrologersData = response.data || [];

      const totalConsultations = astrologersData.reduce(
        (sum, a) => sum + (a.totalConsultations || 0),
        0
      );
      const activeAstrologers = astrologersData.filter((a) => a.isOnline).length;
      const avgRating =
        astrologersData.length > 0
          ? astrologersData.reduce((sum, a) => sum + (a.rating || 0), 0) / astrologersData.length
          : 4.7;

      setStats({
        totalConsultations,
        activeAstrologers,
        avgRating: parseFloat(avgRating.toFixed(1)),
        totalCount: astrologersData.length,
      });

      const topAstrologers = [...astrologersData]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);

      setAstrologers(topAstrologers);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const capabilities = [
    {
      index: '01',
      icon: Compass,
      title: 'Birth-chart grounded context',
      description:
        'Sessions incorporate birth date, time, place, and classical Vedic rules retrieved via vector search instead of generic horoscopes.',
    },
    {
      index: '02',
      icon: Volume2,
      title: 'Natural spoken audio replies',
      description:
        'Every reading can be heard inline with synchronized waveform playback, replay controls, and instant mute toggles.',
    },
    {
      index: '03',
      icon: MessageSquare,
      title: 'Real-time queued architecture',
      description:
        'Messages flow through background job workers and WebSockets so long readings and voice synthesis never stall your screen.',
    },
    {
      index: '04',
      icon: ShieldCheck,
      title: 'Transparent per-minute billing',
      description:
        'Live duration and estimate counters sit alongside your private session history and wallet balance.',
    },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Product Manager · Mumbai',
      text: 'The reading felt grounded and specific—no dramatic predictions or filler. Having spoken audio right inside the thread made it easy to revisit.',
      rating: 5,
    },
    {
      name: 'Rajesh Kumar',
      role: 'Founder · Delhi',
      text: 'Pairing saved Kundli details with searchable past consultations makes VedaVerse feel like a genuine personal tool.',
      rating: 5,
    },
    {
      name: 'Anjali Mehta',
      role: 'Architect · Bengaluru',
      text: 'Clean pricing, calm typography, and practical remedies. Finally an astrology product designed with real restraint.',
      rating: 4,
    },
  ];

  return (
    <div className="vv-page min-h-screen pt-16">
      <ScrollProgressLine />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[rgba(237,227,206,0.08)]">
        <div className="absolute inset-0 vv-grid-subtle opacity-60 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05, ease: ATELIER_EASE }}
                className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#141210] border border-[rgba(237,227,206,0.1)] text-xs text-[#b7aea0]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="vv-mono text-[11px] text-[#f5efe6]">
                  {stats.activeAstrologers || '21'} LIVE
                </span>
                <span className="text-[#4a443b]">|</span>
                <span>Vedic Consultations · Text &amp; Voice</span>
              </motion.div>

              <h1 className="vv-serif text-5xl sm:text-6xl lg:text-[68px] font-normal text-[#f5efe6] leading-[1.03]">
                <RevealWords text="Ancient celestial" inView={false} delay={0.1} stagger={0.08} />
                <br />
                <RevealText delay={0.28}>precision,</RevealText>{' '}
                <RevealText delay={0.4}>
                  <span className="italic text-[#d4b06c]">refined.</span>
                </RevealText>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.45, ease: ATELIER_EASE }}
                className="text-base sm:text-[17px] text-[#b7aea0] leading-relaxed max-w-lg"
              >
                Private consultations grounded in classical Jyotish principles, your birth chart, and real-time voice synthesis—crafted inside a calm modern workspace.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.56, ease: ATELIER_EASE }}
                className="flex flex-wrap gap-3 pt-1"
              >
                <Link
                  to="/astrologers"
                  className="vv-btn-gold inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm"
                >
                  Explore specialists
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={user ? '/kundli' : '/login'}
                  className="vv-btn-ghost inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium"
                >
                  {user ? 'Open birth chart' : 'Create account'}
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.68 }}
                className="pt-4 max-w-md"
              >
                <HairlineDraw delay={0.62} className="mb-4" />
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="vv-mono text-lg text-[#f5efe6] font-medium">
                      {(stats.totalConsultations || 0).toLocaleString('en-IN')}+
                    </p>
                    <p className="text-[11px] text-[#7d7468] mt-0.5">Sessions logged</p>
                  </div>
                  <div>
                    <p className="vv-mono text-lg text-[#d4b06c] font-medium">
                      {stats.avgRating} / 5
                    </p>
                    <p className="text-[11px] text-[#7d7468] mt-0.5">Average rating</p>
                  </div>
                  <div>
                    <p className="vv-mono text-lg text-[#f5efe6] font-medium">24 / 7</p>
                    <p className="text-[11px] text-[#7d7468] mt-0.5">Availability</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bespoke Engraved Astrolabe + Horology Readout Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.93, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1.05, delay: 0.18, ease: ATELIER_EASE }}
              className="lg:col-span-6 relative"
            >
              <AstrolabeDial />

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.72, ease: ATELIER_EASE }}
                className="hidden sm:flex items-center gap-4 vv-panel rounded-xl px-4 py-3 max-w-[330px] mx-auto -mt-8 relative z-10"
              >
                <div className="min-w-0 flex-1">
                  <p className="vv-mono text-[10px] uppercase tracking-wider text-[#c8a25f]">
                    Sample Placement · 07th House
                  </p>
                  <p className="text-xs text-[#f5efe6] mt-0.5 truncate">
                    Mars &amp; Jupiter · Marriage &amp; Union
                  </p>
                </div>
                <span className="vv-mono text-[11px] px-2 py-1 rounded bg-[rgba(200,162,95,0.12)] border border-[rgba(200,162,95,0.3)] text-[#d9b878] shrink-0">
                  14°22&apos;
                </span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Navagraha Planetary Reference */}
      <section className="py-16 md:py-22 border-b border-[rgba(237,227,206,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                Navagraha Reference
              </RevealText>
              <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6]">
                <RevealWords text="Planetary influences at a glance" stagger={0.05} />
              </h2>
            </div>
            <RevealSection delay={0.18} y={12}>
              <p className="text-sm text-[#7d7468] max-w-sm">
                Select a graha to inspect its classical element, house domain, and interpretive focus.
              </p>
            </RevealSection>
          </div>

          <RevealSection delay={0.12}>
            <PlanetaryStrip />
          </RevealSection>
        </div>
      </section>

      {/* Interactive Kundli Diamond + Platform Capabilities */}
      <section className="py-16 md:py-24 bg-[#100f0d] border-b border-[rgba(237,227,206,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <RevealSection className="lg:col-span-5" y={28}>
              <div className="vv-panel rounded-2xl p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="vv-mono text-[10px] uppercase tracking-wider text-[#c8a25f]">
                      North Indian Format
                    </p>
                    <h3 className="vv-serif text-2xl text-[#f5efe6] mt-0.5">
                      Interactive Janam Kundli
                    </h3>
                  </div>
                  <span className="vv-mono text-[10px] px-2 py-1 rounded border border-[rgba(237,227,206,0.12)] text-[#b7aea0]">
                    12 Houses
                  </span>
                </div>
                <KundliMiniChart />
                <p className="text-[11px] text-[#7d7468] text-center mt-4">
                  Hover or tap any house to preview its classical meaning.
                </p>
              </div>
            </RevealSection>

            <div className="lg:col-span-7 space-y-8">
              <div>
                <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                  Architecture
                </RevealText>
                <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6] leading-tight">
                  <RevealWords
                    text="Engineered for depth, clarity, and private conversation."
                    stagger={0.045}
                  />
                </h2>
              </div>

              <StaggerGroup className="grid sm:grid-cols-2 gap-4" stagger={0.08}>
                {capabilities.map((cap) => {
                  const Icon = cap.icon;
                  return (
                    <StaggerItem key={cap.index}>
                      <div className="vv-card-interactive rounded-xl p-5 h-full">
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-9 h-9 rounded-lg bg-[#1b1916] border border-[rgba(200,162,95,0.28)] flex items-center justify-center">
                            <Icon className="w-4 h-4 text-[#d4b06c]" />
                          </div>
                          <span className="vv-mono text-[11px] text-[#7d7468]">{cap.index}</span>
                        </div>
                        <h3 className="text-[15px] font-medium text-[#f5efe6] mb-1.5">
                          {cap.title}
                        </h3>
                        <p className="text-xs text-[#b7aea0] leading-relaxed">{cap.description}</p>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Astrologers */}
      <section className="py-16 md:py-24 border-b border-[rgba(237,227,206,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                Specialists
              </RevealText>
              <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6]">
                <RevealWords text="Featured astrologers" stagger={0.06} />
              </h2>
            </div>
            <RevealSection delay={0.14} y={10}>
              <Link
                to="/astrologers"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#d4b06c] hover:text-[#e2c68c] transition-colors"
              >
                Browse full directory
                <ChevronRight className="w-4 h-4" />
              </Link>
            </RevealSection>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="vv-card rounded-xl p-5 animate-pulse h-64" />
              ))}
            </div>
          ) : (
            <StaggerGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.09}>
              {astrologers.map((astrologer) => (
                <StaggerItem key={astrologer._id} className="h-full">
                  <AstrologerCard astrologer={astrologer} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </div>
      </section>

      {/* 3-Step Workflow + Testimonials */}
      <section className="py-16 md:py-24 bg-[#100f0d] border-b border-[rgba(237,227,206,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
              How It Works
            </RevealText>
            <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6]">
              <RevealWords text="Three steps to clarity" stagger={0.05} />
            </h2>
          </div>

          <StaggerGroup className="grid md:grid-cols-3 gap-8 pb-16" stagger={0.1}>
            {[
              {
                step: '01',
                title: 'Choose your specialist',
                description:
                  'Filter by focus area—career, marriage, health, or finance—language, and per-minute rate.',
              },
              {
                step: '02',
                title: 'Open a live session',
                description:
                  'Converse via real-time chat with optional spoken replies and transparent session metering.',
              },
              {
                step: '03',
                title: 'Build on your chart',
                description:
                  'Save birth details once and return to past transcripts whenever life shifts.',
              },
            ].map((item, idx) => (
              <StaggerItem key={item.step}>
                <HairlineDraw gold delay={idx * 0.12} className="mb-5" />
                <span className="vv-mono text-[11px] text-[#c8a25f] block mb-3">{item.step}</span>
                <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">{item.title}</h3>
                <p className="text-sm text-[#b7aea0] leading-relaxed">{item.description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <HairlineDraw className="mb-16" />

          <div className="mb-10">
            <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
              Member Notes
            </RevealText>
            <h2 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6]">
              <RevealWords text="Reflections from recent sessions" stagger={0.05} />
            </h2>
          </div>

          <StaggerGroup className="grid md:grid-cols-3 gap-5" stagger={0.09}>
            {testimonials.map((t, index) => (
              <StaggerItem key={index} className="h-full">
                <div className="vv-card-interactive rounded-xl p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-0.5 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < t.rating
                              ? 'text-[#c8a25f] fill-[#c8a25f]'
                              : 'text-[#35302a]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#e8e0d4] leading-relaxed mb-6">
                      &ldquo;{t.text}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[rgba(237,227,206,0.08)]">
                    <p className="text-sm font-medium text-[#f5efe6]">{t.name}</p>
                    <p className="text-xs text-[#7d7468] mt-0.5">{t.role}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-16 md:py-24 px-4 sm:px-6">
        <RevealSection y={26}>
          <div className="max-w-7xl mx-auto relative overflow-hidden vv-panel rounded-2xl px-6 sm:px-14 py-16">
            <motion.svg
              viewBox="0 0 400 400"
              className="hidden lg:block absolute -right-24 -top-20 w-[380px] h-[380px] pointer-events-none opacity-25"
              animate={{ rotate: 360 }}
              transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <circle cx="200" cy="200" r="190" fill="none" stroke="#c8a25f" strokeWidth="0.7" />
              <circle cx="200" cy="200" r="145" fill="none" stroke="#c8a25f" strokeWidth="0.7" strokeDasharray="4 6" />
              <circle cx="200" cy="200" r="100" fill="none" stroke="#c8a25f" strokeWidth="0.7" />
              <polygon points="200,40 360,200 200,360 40,200" fill="none" stroke="#c8a25f" strokeWidth="0.7" />
            </motion.svg>

            <div className="relative z-10 max-w-xl">
              <RevealText inView className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-3">
                Begin Consultation
              </RevealText>
              <h2 className="vv-serif text-4xl sm:text-5xl font-normal text-[#f5efe6] leading-[1.08] mb-4">
                <RevealWords text="Bring your questions to a calmer space." stagger={0.05} />
              </h2>
              <p className="text-sm sm:text-base text-[#b7aea0] leading-relaxed mb-8">
                Save your birth chart once and open focused text and voice sessions whenever clarity matters most.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={user ? '/astrologers' : '/login'}
                  className="vv-btn-gold px-6 py-3 rounded-lg text-sm"
                >
                  {user ? 'Browse astrologers' : 'Start consultation'}
                </Link>
                <Link
                  to="/kundli"
                  className="vv-btn-ghost px-6 py-3 rounded-lg text-sm font-medium"
                >
                  View birth chart
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>
      </section>
    </div>
  );
};

export default Home;
