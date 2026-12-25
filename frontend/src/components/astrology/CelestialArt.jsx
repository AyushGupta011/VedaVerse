import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ZODIAC_LABELS = [
  'MES', 'VRI', 'MIT', 'KAR', 'SIM', 'KAN',
  'TUL', 'VRS', 'DHA', 'MAK', 'KUM', 'MEE',
];

const DEGREE_TICKS = Array.from({ length: 72 }, (_, i) => {
  const angle = (i * 5 * Math.PI) / 180;
  const isMajor = i % 6 === 0;
  const isMid = i % 3 === 0;
  const rOuter = 192;
  const rInner = isMajor ? 174 : isMid ? 181 : 186;
  return {
    x1: 200 + Math.cos(angle) * rOuter,
    y1: 200 + Math.sin(angle) * rOuter,
    x2: 200 + Math.cos(angle) * rInner,
    y2: 200 + Math.sin(angle) * rInner,
    major: isMajor,
  };
});

const SIGN_MARKERS = ZODIAC_LABELS.map((label, i) => {
  const angle = ((i * 30 - 75) * Math.PI) / 180;
  return {
    label,
    x: 200 + Math.cos(angle) * 158,
    y: 200 + Math.sin(angle) * 158,
    rot: i * 30 + 15,
  };
});

const ORBIT_NODES = [
  { r: 132, deg: 35, label: 'JU', color: '#d9b878', size: 4.5 },
  { r: 132, deg: 210, label: 'SA', color: '#b7aea0', size: 4 },
  { r: 102, deg: 120, label: 'MA', color: '#c97c5d', size: 3.5 },
  { r: 102, deg: 300, label: 'VE', color: '#f5efe6', size: 3.5 },
  { r: 72, deg: 15, label: 'MO', color: '#e9dcc2', size: 4 },
];

export const AstrolabeDial = ({ className = '' }) => (
  <div className={`relative aspect-square w-full max-w-[420px] mx-auto select-none ${className}`}>
    <svg viewBox="0 0 400 400" className="w-full h-full" aria-label="Vedic celestial astrolabe dial">
      <defs>
        <radialGradient id="dialBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1f1b15" />
          <stop offset="68%" stopColor="#141210" />
          <stop offset="100%" stopColor="#0d0c0b" />
        </radialGradient>
        <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9b878" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#8d7244" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#d9b878" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      {/* Recessed matte watch-dial face */}
      <circle cx="200" cy="200" r="196" fill="url(#dialBg)" stroke="url(#goldStroke)" strokeWidth="1" />
      <circle cx="200" cy="200" r="172" fill="none" stroke="rgba(237,227,206,0.12)" strokeWidth="0.75" />
      <circle cx="200" cy="200" r="144" fill="none" stroke="rgba(200,162,95,0.22)" strokeWidth="0.75" />

      {/* Degree ticks */}
      {DEGREE_TICKS.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#c8a25f' : 'rgba(237,227,206,0.24)'}
          strokeWidth={t.major ? 1.25 : 0.7}
        />
      ))}

      {/* 12 Rashi sector spokes + labels */}
      {ZODIAC_LABELS.map((_, i) => {
        const angle = ((i * 30 - 90) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={200 + Math.cos(angle) * 144}
            y1={200 + Math.sin(angle) * 144}
            x2={200 + Math.cos(angle) * 172}
            y2={200 + Math.sin(angle) * 172}
            stroke="rgba(237,227,206,0.12)"
            strokeWidth="0.7"
          />
        );
      })}
      {SIGN_MARKERS.map((m) => (
        <text
          key={m.label}
          x={m.x}
          y={m.y}
          fill="#b7aea0"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.08em"
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(${m.rot} ${m.x} ${m.y})`}
        >
          {m.label}
        </text>
      ))}

      {/* Rotating ecliptic orbits + planetary markers */}
      <motion.g
        style={{ originX: '200px', originY: '200px' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="200" cy="200" r="132" fill="none" stroke="rgba(237,227,206,0.10)" strokeWidth="0.75" strokeDasharray="3 5" />
        <circle cx="200" cy="200" r="102" fill="none" stroke="rgba(200,162,95,0.20)" strokeWidth="0.75" />
        <circle cx="200" cy="200" r="72" fill="none" stroke="rgba(237,227,206,0.12)" strokeWidth="0.75" />

        {ORBIT_NODES.map((n) => {
          const rad = (n.deg * Math.PI) / 180;
          const x = 200 + Math.cos(rad) * n.r;
          const y = 200 + Math.sin(rad) * n.r;
          return (
            <g key={n.label}>
              <circle cx={x} cy={y} r={n.size + 4} fill="rgba(200,162,95,0.08)" stroke="rgba(200,162,95,0.28)" strokeWidth="0.6" />
              <circle cx={x} cy={y} r={n.size} fill={n.color} />
            </g>
          );
        })}
      </motion.g>

      {/* North-Indian Vedic Kundli diamond core */}
      <g opacity="0.88">
        <rect
          x="154"
          y="154"
          width="92"
          height="92"
          fill="rgba(20,18,16,0.75)"
          stroke="rgba(200,162,95,0.45)"
          strokeWidth="0.9"
        />
        <polygon
          points="200,154 246,200 200,246 154,200"
          fill="none"
          stroke="rgba(200,162,95,0.42)"
          strokeWidth="0.85"
        />
        <line x1="154" y1="154" x2="246" y2="246" stroke="rgba(237,227,206,0.16)" strokeWidth="0.75" />
        <line x1="246" y1="154" x2="154" y2="246" stroke="rgba(237,227,206,0.16)" strokeWidth="0.75" />
      </g>

      {/* Axis hairlines & central solar point */}
      <line x1="200" y1="14" x2="200" y2="30" stroke="#c8a25f" strokeWidth="1" />
      <line x1="200" y1="370" x2="200" y2="386" stroke="#c8a25f" strokeWidth="1" />
      <line x1="14" y1="200" x2="30" y2="200" stroke="#c8a25f" strokeWidth="1" />
      <line x1="370" y1="200" x2="386" y2="200" stroke="#c8a25f" strokeWidth="1" />

      <circle cx="200" cy="200" r="14" fill="#141210" stroke="#c8a25f" strokeWidth="0.85" />
      <path
        d="M200 190 L202.2 197.8 L210 200 L202.2 202.2 L200 210 L197.8 202.2 L190 200 L197.8 197.8 Z"
        fill="#d9b878"
      />
    </svg>
  </div>
);

const HOUSES = [
  { id: 1, name: 'Lagna · Self', x: 150, y: 74, planets: 'As · Su', note: 'Identity, vitality, life direction' },
  { id: 2, name: 'Dhana · Wealth', x: 88, y: 40, planets: 'Me', note: 'Resources, family, speech' },
  { id: 3, name: 'Sahaja · Effort', x: 42, y: 86, planets: '', note: 'Courage, siblings, communication' },
  { id: 4, name: 'Sukha · Home', x: 84, y: 150, planets: 'Mo', note: 'Inner peace, roots, property' },
  { id: 5, name: 'Putra · Intellect', x: 42, y: 214, planets: '', note: 'Creativity, study, discernment' },
  { id: 6, name: 'Ari · Discipline', x: 88, y: 260, planets: 'Sa', note: 'Health routines, service, resilience' },
  { id: 7, name: 'Yuvati · Union', x: 150, y: 226, planets: 'Ma · Ju', note: 'Partnerships, marriage, contracts' },
  { id: 8, name: 'Randhra · Depth', x: 212, y: 260, planets: '', note: 'Transformation, research, longevity' },
  { id: 9, name: 'Dharma · Purpose', x: 258, y: 214, planets: 'Ke', note: 'Philosophy, mentors, fortune' },
  { id: 10, name: 'Karma · Career', x: 216, y: 150, planets: 'Ve', note: 'Vocation, reputation, authority' },
  { id: 11, name: 'Labha · Gains', x: 258, y: 86, planets: 'Ra', note: 'Networks, ambition, income' },
  { id: 12, name: 'Vyaya · Release', x: 212, y: 40, planets: '', note: 'Solitude, foreign ties, reflection' },
];

export const KundliMiniChart = ({ compact = false }) => {
  const [selected, setSelected] = useState(HOUSES[6]);

  return (
    <div className="w-full">
      <div className={`relative ${compact ? 'max-w-[220px]' : 'max-w-[320px]'} mx-auto`}>
        <svg viewBox="0 0 300 300" className="w-full h-full" aria-label="North Indian Vedic birth chart">
          <rect
            x="10"
            y="10"
            width="280"
            height="280"
            rx="4"
            fill="#110f0d"
            stroke="rgba(200,162,95,0.45)"
            strokeWidth="1.2"
          />
          <polygon
            points="150,10 290,150 150,290 10,150"
            fill="rgba(200,162,95,0.025)"
            stroke="rgba(200,162,95,0.38)"
            strokeWidth="1"
          />
          <line x1="10" y1="10" x2="290" y2="290" stroke="rgba(237,227,206,0.16)" strokeWidth="0.9" />
          <line x1="290" y1="10" x2="10" y2="290" stroke="rgba(237,227,206,0.16)" strokeWidth="0.9" />

          {HOUSES.map((h) => {
            const active = selected.id === h.id;
            return (
              <g
                key={h.id}
                onClick={() => setSelected(h)}
                onMouseEnter={() => setSelected(h)}
                className="cursor-pointer"
              >
                <circle
                  cx={h.x}
                  cy={h.y}
                  r={compact ? 18 : 22}
                  fill={active ? 'rgba(200,162,95,0.18)' : 'transparent'}
                  stroke={active ? 'rgba(200,162,95,0.6)' : 'transparent'}
                  strokeWidth="0.9"
                />
                <text
                  x={h.x}
                  y={h.y - (h.planets ? 5 : 0)}
                  fill={active ? '#d9b878' : '#7d7468'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {String(h.id).padStart(2, '0')}
                </text>
                {h.planets && (
                  <text
                    x={h.x}
                    y={h.y + 8}
                    fill={active ? '#f5efe6' : '#c8a25f'}
                    fontSize={compact ? '8.5' : '9.5'}
                    fontFamily="Inter, sans-serif"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {h.planets}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {!compact && (
        <div className="mt-5 px-4 py-3 rounded-lg bg-[#1b1916] border border-[rgba(237,227,206,0.09)] min-h-[60px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="vv-mono text-[10px] uppercase tracking-wider text-[#c8a25f]">
                  House {String(selected.id).padStart(2, '0')} · {selected.name}
                </p>
                <p className="text-xs text-[#b7aea0] mt-0.5 truncate">{selected.note}</p>
              </div>
              {selected.planets ? (
                <span className="vv-mono text-[11px] font-medium px-2 py-1 rounded bg-[rgba(200,162,95,0.12)] text-[#d9b878] border border-[rgba(200,162,95,0.28)] shrink-0">
                  {selected.planets}
                </span>
              ) : (
                <span className="vv-mono text-[10px] text-[#7d7468] shrink-0">Vacant</span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

const NAVAGRAHA = [
  {
    code: 'SU',
    name: 'Sun',
    sanskrit: 'Surya',
    element: 'Fire',
    day: 'Sunday',
    house: '10th · Authority',
    guidance: 'Governs leadership, career vitality, and confidence. Strengthened through morning discipline and offering water at sunrise.',
  },
  {
    code: 'MO',
    name: 'Moon',
    sanskrit: 'Chandra',
    element: 'Water',
    day: 'Monday',
    house: '4th · Mind',
    guidance: 'Rules emotional rhythm, intuition, and home. Essential anchor for Sade Sati and dasha timing analysis.',
  },
  {
    code: 'MA',
    name: 'Mars',
    sanskrit: 'Mangala',
    element: 'Fire',
    day: 'Tuesday',
    house: '7th · Action',
    guidance: 'Drives initiative, courage, and friction in partnerships. Evaluated closely for Manglik Dosha balance.',
  },
  {
    code: 'ME',
    name: 'Mercury',
    sanskrit: 'Budha',
    element: 'Earth',
    day: 'Wednesday',
    house: '3rd · Intellect',
    guidance: 'Shaping speech, analytical thinking, and business acumen. Key indicator for commerce and learning phases.',
  },
  {
    code: 'JU',
    name: 'Jupiter',
    sanskrit: 'Brihaspati',
    element: 'Ether',
    day: 'Thursday',
    house: '9th · Wisdom',
    guidance: 'Signifies growth, mentorship, prosperity, and marital harmony. Strong Jupiter stabilizes challenging transits.',
  },
  {
    code: 'VE',
    name: 'Venus',
    sanskrit: 'Shukra',
    element: 'Water',
    day: 'Friday',
    house: '7th · Harmony',
    guidance: 'Oversees love, aesthetic judgment, and comfort. Analyzed for relationship longevity and creative direction.',
  },
  {
    code: 'SA',
    name: 'Saturn',
    sanskrit: 'Shani',
    element: 'Air',
    day: 'Saturday',
    house: '10th · Structure',
    guidance: 'Teacher of patience, karma, and enduring foundations. Tracked carefully during Sade Sati and return cycles.',
  },
];

export const PlanetaryStrip = () => {
  const [active, setActive] = useState(NAVAGRAHA[4]);

  return (
    <div>
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
        {NAVAGRAHA.map((planet) => {
          const isSelected = active.code === planet.code;
          return (
            <button
              key={planet.code}
              type="button"
              onClick={() => setActive(planet)}
              className="relative px-3 py-3.5 rounded-xl border border-[rgba(237,227,206,0.08)] bg-[#141210] hover:border-[rgba(237,227,206,0.2)] text-left transition-colors cursor-pointer overflow-hidden"
            >
              {isSelected && (
                <motion.span
                  layoutId="activePlanetPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-[#1d1a16] border border-[rgba(200,162,95,0.5)] rounded-xl shadow-[inset_0_1px_0_rgba(255,245,225,0.08)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 block">
                <span
                  className={`vv-mono text-[10px] tracking-widest block mb-2 transition-colors ${
                    isSelected ? 'text-[#d9b878]' : 'text-[#7d7468]'
                  }`}
                >
                  {planet.code}
                </span>
                <span className="text-sm font-medium text-[#f5efe6] block">{planet.name}</span>
                <span className="text-[11px] text-[#7d7468] block mt-0.5">{planet.sanskrit}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="vv-panel rounded-xl p-6 min-h-[116px] flex items-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.code}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="w-full grid md:grid-cols-12 gap-6 items-center"
          >
            <div className="md:col-span-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#1b1916] border border-[rgba(200,162,95,0.38)] flex items-center justify-center shrink-0">
                <span className="vv-mono text-sm font-medium text-[#d9b878]">{active.code}</span>
              </div>
              <div>
                <p className="vv-serif text-2xl font-medium text-[#f5efe6] leading-tight">
                  {active.name} <span className="italic text-[#c8a25f]">({active.sanskrit})</span>
                </p>
                <p className="vv-mono text-[11px] text-[#7d7468] mt-1">
                  {active.element} · {active.day}
                </p>
              </div>
            </div>

            <div className="md:col-span-5">
              <p className="text-sm text-[#b7aea0] leading-relaxed">{active.guidance}</p>
            </div>

            <div className="md:col-span-3 md:text-right md:border-l md:border-[rgba(237,227,206,0.08)] md:pl-6">
              <p className="vv-mono text-[10px] uppercase tracking-wider text-[#7d7468]">
                Primary domain
              </p>
              <p className="text-sm font-medium text-[#f5efe6] mt-1">{active.house}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
