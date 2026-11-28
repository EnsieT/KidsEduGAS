import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const LEVELS = [
  {
    id: 'house',
    regions: [
      { id: 'roof', d: 'M 50 10 L 90 40 L 10 40 Z', color: '#ef4444', num: 5, clue: '2+3', textX: 50, textY: 31 },
      { id: 'wall', d: 'M 20 40 L 80 40 L 80 90 L 20 90 Z', color: '#eab308', num: 7, clue: '4+3', textX: 50, textY: 54 },
      { id: 'door', d: 'M 40 60 L 60 60 L 60 90 L 40 90 Z', color: '#8b5cf6', num: 4, clue: '7−3', textX: 50, textY: 77 },
      { id: 'window1', d: 'M 24 48 L 36 48 L 36 60 L 24 60 Z', color: '#3b82f6', num: 6, clue: '3+3', textX: 30, textY: 56 },
      { id: 'window2', d: 'M 64 48 L 76 48 L 76 60 L 64 60 Z', color: '#3b82f6', num: 6, clue: '8−2', textX: 70, textY: 56 },
      { id: 'sun', d: 'M 85 15 A 10 10 0 1 1 84.9 15 Z', color: '#f97316', num: 9, clue: '5+4', textX: 85, textY: 17 },
    ],
    palette: [
      { num: 4, color: '#8b5cf6' },
      { num: 5, color: '#ef4444' },
      { num: 6, color: '#3b82f6' },
      { num: 7, color: '#eab308' },
      { num: 9, color: '#f97316' },
    ],
  },
  {
    id: 'rocket',
    regions: [
      { id: 'nose', d: 'M 50 10 L 68 35 L 32 35 Z', color: '#ef4444', num: 8, clue: '4+4', textX: 50, textY: 29 },
      { id: 'body', d: 'M 32 35 L 68 35 L 68 75 L 32 75 Z', color: '#cbd5e1', num: 10, clue: '6+4', textX: 50, textY: 66 },
      { id: 'window', d: 'M 50 43 A 9 9 0 1 1 49.9 43 Z', color: '#38bdf8', num: 3, clue: '7−4', textX: 50, textY: 54 },
      { id: 'finL', d: 'M 32 58 L 16 78 L 32 75 Z', color: '#ef4444', num: 8, clue: '10−2', textX: 26, textY: 72 },
      { id: 'finR', d: 'M 68 58 L 84 78 L 68 75 Z', color: '#ef4444', num: 8, clue: '5+3', textX: 74, textY: 72 },
      { id: 'flame', d: 'M 38 75 L 62 75 L 50 96 Z', color: '#f97316', num: 6, clue: '9−3', textX: 50, textY: 85 },
    ],
    palette: [
      { num: 3, color: '#38bdf8' },
      { num: 6, color: '#f97316' },
      { num: 8, color: '#ef4444' },
      { num: 10, color: '#94a3b8' },
    ],
  },
  {
    id: 'boat',
    regions: [
      { id: 'hull', d: 'M 18 68 L 82 68 L 72 88 L 28 88 Z', color: '#b45309', num: 9, clue: '6+3', textX: 50, textY: 80 },
      { id: 'sail', d: 'M 52 18 L 52 63 L 84 63 Z', color: '#eab308', num: 5, clue: '9−4', textX: 62, textY: 54 },
      { id: 'sail2', d: 'M 48 26 L 48 63 L 24 63 Z', color: '#ef4444', num: 7, clue: '5+2', textX: 40, textY: 54 },
      { id: 'water', d: 'M 0 85 Q 25 78 50 85 T 100 85 L 100 100 L 0 100 Z', color: '#2563eb', num: 12, clue: '8+4', textX: 50, textY: 95 },
    ],
    palette: [
      { num: 5, color: '#eab308' },
      { num: 7, color: '#ef4444' },
      { num: 9, color: '#b45309' },
      { num: 12, color: '#2563eb' },
    ],
  },
  {
    id: 'flower',
    regions: [
      { id: 'stem', d: 'M 47 52 L 53 52 L 53 95 L 47 95 Z', color: '#16a34a', num: 4, clue: '2+2', textX: 50, textY: 82 },
      { id: 'leaf1', d: 'M 47 72 Q 24 62 32 82 Z', color: '#22c55e', num: 6, clue: '8−2', textX: 38, textY: 74 },
      { id: 'leaf2', d: 'M 53 64 Q 76 54 68 74 Z', color: '#22c55e', num: 6, clue: '3+3', textX: 62, textY: 66 },
      { id: 'center', d: 'M 50 32 A 10 10 0 1 1 49.9 32 Z', color: '#eab308', num: 10, clue: '5+5', textX: 50, textY: 44 },
      { id: 'petal1', d: 'M 50 12 A 10 10 0 1 1 49.9 12 Z', color: '#ec4899', num: 8, clue: '6+2', textX: 50, textY: 24 },
      { id: 'petal2', d: 'M 70 32 A 10 10 0 1 1 69.9 32 Z', color: '#ec4899', num: 8, clue: '10−2', textX: 70, textY: 44 },
      { id: 'petal3', d: 'M 50 52 A 10 10 0 1 1 49.9 52 Z', color: '#ec4899', num: 8, clue: '4+4', textX: 50, textY: 64 },
      { id: 'petal4', d: 'M 30 32 A 10 10 0 1 1 29.9 32 Z', color: '#ec4899', num: 8, clue: '9−1', textX: 30, textY: 44 },
    ],
    palette: [
      { num: 4, color: '#16a34a' },
      { num: 6, color: '#22c55e' },
      { num: 8, color: '#ec4899' },
      { num: 10, color: '#eab308' },
    ],
  },
];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Color by Math',
    mathInst: 'Solve each math clue, pick the matching color number, and tap to paint!',
    numInst: 'Pick a color number and tap the matching section to paint!',
    modes: { math: 'Math Clues', numbers: 'Numbers Only' },
  },
  'hi-IN': {
    title: 'गणित से रंग भरें',
    mathInst: 'सवाल हल करें, सही उत्तर वाला रंग चुनें और चित्र में भरें!',
    numInst: 'रंग चुनें और सही नंबर में भरें!',
    modes: { math: 'गणित सवाल', numbers: 'केवल नंबर' },
  },
  'gu-IN': {
    title: 'ગણિત દ્વારા રંગ',
    mathInst: 'દાખલો ગણો, સાચા જવાબનો રંગ પસંદ કરો અને ચિત્રમાં ભરો!',
    numInst: 'રંગ પસંદ કરો અને સાચા નંબરમાં ભરો!',
    modes: { math: 'ગણિત કોયડા', numbers: 'માત્ર નંબર' },
  },
};

export default function ColorByNumber({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<'math' | 'numbers'>('math');
  const [levels] = useState(() => [...LEVELS].sort(() => Math.random() - 0.5));
  const [currentLevel, setCurrentLevel] = useState(0);
  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [filled, setFilled] = useState<Record<string, string>>({});
  const t = TRANSLATIONS[language];

  const level = levels[currentLevel];
  const instruction = mode === 'math' ? t.mathInst : t.numInst;

  useEffect(() => {
    if (level) {
      setSelectedNum(level.palette[0].num);
      playAudio(instruction, language);
    }
  }, [currentLevel, level, language, instruction]);

  const handleRegionClick = (region: (typeof LEVELS)[0]['regions'][0]) => {
    if (!level || filled[region.id]) return;
    if (selectedNum === region.num) {
      const newFilled = { ...filled, [region.id]: region.color };
      setFilled(newFilled);
      playAudio('Pop', 'en-IN');

      if (Object.keys(newFilled).length === level.regions.length) {
        confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
        playFeedback(true, language);
        if (onScore) onScore(15);
        setTimeout(() => {
          setFilled({});
          const nextLevel = currentLevel + 1;
          if (nextLevel >= levels.length) {
            onComplete();
          } else {
            setCurrentLevel(nextLevel);
          }
        }, 1800);
      }
    } else {
      playFeedback(false, language);
    }
  };

  if (!level) return null;

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={{ current: currentLevel + 1, total: levels.length }}
      />

      <div className="flex justify-center mb-4">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['math', 'numbers'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-2">
        <div className="w-72 h-72 sm:w-96 sm:h-96 bg-white rounded-3xl shadow-sm border-2 border-slate-200 p-2">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {level.regions.map((r) => (
              <g key={r.id} onClick={() => handleRegionClick(r)} className="cursor-pointer hover:opacity-90 transition-opacity">
                <path
                  d={r.d}
                  fill={filled[r.id] || '#f8fafc'}
                  stroke="#64748b"
                  strokeWidth="1.2"
                />
                {!filled[r.id] && (
                  <text
                    x={r.textX}
                    y={r.textY}
                    textAnchor="middle"
                    fontSize={mode === 'math' ? '4.6' : '6'}
                    fill="#334155"
                    className="pointer-events-none font-extrabold font-mono-num"
                  >
                    {mode === 'math' ? r.clue : r.num}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>

        <div className="flex gap-3 flex-wrap justify-center max-w-md">
          {level.palette.map((p) => (
            <motion.button
              key={p.num}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setSelectedNum(p.num)}
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shadow-sm border-3 flex items-center justify-center text-xl sm:text-2xl font-extrabold font-mono-num text-white cursor-pointer transition-all ${
                selectedNum === p.num ? 'scale-110 border-slate-900 ring-2 ring-slate-300' : 'border-white'
              }`}
              style={{ backgroundColor: p.color }}
            >
              {p.num}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
