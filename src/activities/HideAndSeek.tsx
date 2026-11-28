import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Hide & Seek',
    instruction: 'Spot all the hidden targets in the crowded scene!',
    select: 'Pick a themed challenge below!',
  },
  'hi-IN': {
    title: 'लुका-छिपी',
    instruction: 'भीड़ में छिपी सभी चीज़ें खोजें!',
    select: 'नीचे एक स्तर चुनें!',
  },
  'gu-IN': {
    title: 'સંતાકૂકડી',
    instruction: 'ભીડમાં છુપાયેલી બધી વસ્તુઓ શોધો!',
    select: 'નીચે એક સ્તર પસંદ કરો!',
  },
};

const LEVELS = [
  { id: 'Forest', difficulty: 'Medium', targets: ['🐶', '🐱', '🐰'], distractors: ['🌳', '☁️', '🍄', '🌻', '🌲', '🏡', '🍎', '🦋', '🌿', '🍂', '🌷', '🌼', '🪵', '🐌', '🐞'], cols: 8, rows: 6, bg: 'bg-emerald-50', border: 'border-emerald-200' },
  { id: 'Ocean', difficulty: 'Medium', targets: ['🐠', '🐙', '🦀'], distractors: ['🌊', '🐚', '🫧', '🏝️', '⛵', '⚓', '🐟', '🐬', '🐳', '🦈', '🐡', '🦑', '🦐', '🦞', '🐢'], cols: 9, rows: 6, bg: 'bg-sky-50', border: 'border-sky-200' },
  { id: 'Sky', difficulty: 'Hard', targets: ['🦅', '🚀', '🚁', '🦉'], distractors: ['☁️', '⭐', '🌙', '☀️', '🎈', '🪁', '✈️', '🛸', '🛰️', '☄️', '🌩️', '🌪️', '🌈', '🕊️', '🦇'], cols: 9, rows: 7, bg: 'bg-indigo-50', border: 'border-indigo-200' },
  { id: 'Food', difficulty: 'Hard', targets: ['🍔', '🍕', '🍩', '🌮'], distractors: ['🍎', '🍌', '🍇', '🥕', '🥦', '🍓', '🍉', '🍒', '🍑', '🍍', '🥝', '🍅', '🌽', '🥑', '🥐'], cols: 9, rows: 7, bg: 'bg-orange-50', border: 'border-orange-200' },
  { id: 'Spooky', difficulty: 'Expert', targets: ['👻', '🦇', '🕷️', '🧙'], distractors: ['🎃', '🕸️', '🍬', '🌑', '🥀', '🦉', '💀', '👽', '🧟', '🧛', '🏚️', '🕯️', '🦴', '🐈‍⬛'], cols: 10, rows: 8, bg: 'bg-purple-50', border: 'border-purple-200' },
  { id: 'Winter', difficulty: 'Expert', targets: ['🐧', '🐻‍❄️', '🦭', '🦊'], distractors: ['❄️', '⛄', '🏔️', '🧣', '🧤', '🧊', '🎿', '🏂', '🛷', '⛸️', '🌨️', '🌲', '🦌', '🦉'], cols: 10, rows: 8, bg: 'bg-slate-100', border: 'border-slate-300' },
];

export default function HideAndSeek({ language, onBack, onScore }: ActivityProps) {
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [levelIdx, setLevelIdx] = useState(0);
  const [targets, setTargets] = useState<{ id: string; emoji: string; col: number; row: number; jitterX: number; jitterY: number }[]>([]);
  const [distractors, setDistractors] = useState<{ id: string; emoji: string; col: number; row: number; jitterX: number; jitterY: number }[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const t = TRANSLATIONS[language];

  const level = LEVELS[levelIdx];

  const generateLevel = useCallback((lvl: (typeof LEVELS)[0]) => {
    const totalSlots = lvl.cols * lvl.rows;
    const slots = Array.from({ length: totalSlots }, (_, i) => ({ col: i % lvl.cols, row: Math.floor(i / lvl.cols) }));
    const shuffledSlots = slots.sort(() => Math.random() - 0.5);

    const newTargets = [...lvl.targets]
      .sort(() => Math.random() - 0.5)
      .map((emoji, i) => ({
        id: `target-${i}`,
        emoji,
        col: shuffledSlots[i].col,
        row: shuffledSlots[i].row,
        jitterX: (Math.random() - 0.5) * 3,
        jitterY: (Math.random() - 0.5) * 3,
      }));

    const newDistractors = [];
    for (let i = lvl.targets.length; i < totalSlots; i++) {
      newDistractors.push({
        id: `distractor-${i}`,
        emoji: lvl.distractors[Math.floor(Math.random() * lvl.distractors.length)],
        col: shuffledSlots[i].col,
        row: shuffledSlots[i].row,
        jitterX: (Math.random() - 0.5) * 3,
        jitterY: (Math.random() - 0.5) * 3,
      });
    }

    setTargets(newTargets);
    setDistractors(newDistractors);
    setFound([]);
  }, []);

  useEffect(() => {
    if (selectedLevelId) {
      generateLevel(level);
      playAudio(t.instruction, language);
    }
  }, [selectedLevelId, level, generateLevel, language, t.instruction]);

  const handleLevelSelect = (id: string) => {
    const idx = LEVELS.findIndex((l) => l.id === id);
    setLevelIdx(idx);
    setSelectedLevelId(id);
  };

  const handleTargetClick = (id: string) => {
    if (found.includes(id)) return;
    const newFound = [...found, id];
    setFound(newFound);
    playAudio('Pop', 'en-IN');

    if (newFound.length === targets.length) {
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
      playFeedback(true, language);
      if (onScore) onScore(20);
      setTimeout(() => setSelectedLevelId(null), 2200);
    }
  };

  if (!selectedLevelId) {
    return (
      <div className="flex flex-col h-full">
        <ActivityHeader title={t.title} instruction={t.select} language={language} onBack={onBack} />
        <div className="flex-1 flex items-center justify-center py-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl w-full">
            {LEVELS.map((l) => (
              <motion.button
                key={l.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLevelSelect(l.id)}
                className={`bg-white p-5 rounded-2xl shadow-xs border-2 ${l.border} flex flex-col items-center gap-2 hover:shadow-md transition-all cursor-pointer`}
              >
                <div className="text-5xl">{l.targets[0]}</div>
                <span className="font-extrabold text-slate-900 text-lg">{l.id}</span>
                <span className="text-xs font-semibold text-slate-500">
                  {l.difficulty} · {l.targets.length} items
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={`${t.title} · ${level.id}`}
        instruction={t.instruction}
        language={language}
        onBack={() => setSelectedLevelId(null)}
        progress={{ current: found.length, total: targets.length }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className={`flex gap-4 bg-white px-5 py-3 rounded-2xl shadow-xs border ${level.border}`}>
          {targets.map((target) => (
            <div
              key={target.id}
              className={`text-3xl sm:text-4xl transition-all duration-300 ${
                found.includes(target.id) ? 'opacity-25 grayscale scale-75' : ''
              }`}
            >
              {target.emoji}
            </div>
          ))}
        </div>

        <div className={`relative w-full max-w-4xl aspect-[4/3] ${level.bg} rounded-3xl border-2 ${level.border} overflow-hidden shadow-inner`}>
          {distractors.map((d) => (
            <motion.div
              key={d.id}
              className="absolute text-xl sm:text-3xl cursor-pointer select-none"
              style={{
                left: `calc(${(d.col / level.cols) * 100}% + ${d.jitterX}%)`,
                top: `calc(${(d.row / level.rows) * 100}% + ${d.jitterY}%)`,
                marginLeft: '1.5%',
                marginTop: '1.2%',
              }}
              whileTap={{ scale: 0.85 }}
              onClick={() => playAudio('Nope', 'en-IN')}
            >
              {d.emoji}
            </motion.div>
          ))}

          {targets.map((target) => (
            <motion.div
              key={target.id}
              className="absolute text-xl sm:text-3xl cursor-pointer select-none z-10"
              style={{
                left: `calc(${(target.col / level.cols) * 100}% + ${target.jitterX}%)`,
                top: `calc(${(target.row / level.rows) * 100}% + ${target.jitterY}%)`,
                marginLeft: '1.5%',
                marginTop: '1.2%',
              }}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.85 }}
              onClick={() => handleTargetClick(target.id)}
            >
              <div className="relative">
                <span className={found.includes(target.id) ? 'opacity-0' : ''}>{target.emoji}</span>
                {found.includes(target.id) && (
                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="absolute inset-0 flex items-center justify-center text-emerald-500"
                  >
                    ✨
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
