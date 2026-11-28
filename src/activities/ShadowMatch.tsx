import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const TRANSLATIONS = {
  'en-IN': { title: 'Shadow Detective', instruction: 'Look closely at the shape! Even rotated shadows can be spotted!' },
  'hi-IN': { title: 'परछाई जासूस', instruction: 'आकार को ध्यान से देखें और सही परछाई मिलाएँ!' },
  'gu-IN': { title: 'પડછાયા જાસૂસ', instruction: 'આકારને ધ્યાનથી જુઓ અને સાચો પડછાયો મેળવો!' },
};

// Similar-category clusters make silhouette matching genuinely interesting for 5-6 year olds
const CLUSTERS = [
  ['🦈', '🐳', '🐬', '🐙'],
  ['✈️', '🚁', '🚀', '⛵'],
  ['🦖', '🦕', '🐊', '🐢'],
  ['🦋', '🐝', '🐞', '🪲'],
  ['🎸', '🎻', '🎺', '🥁'],
  ['🦒', '🐘', '🐪', '🦘'],
];

interface ShadowRound {
  target: string;
  options: string[];
  rotation: number;
}

const TOTAL_ROUNDS = 6;

function buildRounds(): ShadowRound[] {
  return [...CLUSTERS]
    .sort(() => Math.random() - 0.5)
    .slice(0, TOTAL_ROUNDS)
    .map((cluster, idx) => {
      const shuffled = [...cluster].sort(() => Math.random() - 0.5);
      const target = shuffled[0];
      const rotation = idx >= 3 ? [15, -15, 25, -25][idx % 4] : 0;
      return { target, options: [...cluster].sort(() => Math.random() - 0.5), rotation };
    });
}

export default function ShadowMatch({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [rounds] = useState<ShadowRound[]>(() => buildRounds());
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const current = rounds[round];

  useEffect(() => {
    playAudio(t.instruction, language);
  }, [round, language, t.instruction]);

  const handleMatch = (emoji: string) => {
    if (locked) return;
    if (emoji === current.target) {
      setLocked(true);
      setWrongOpt(null);
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
      playFeedback(true, language);
      if (onScore) onScore(10);

      const nextRound = round + 1;
      setTimeout(() => {
        if (nextRound >= TOTAL_ROUNDS) {
          onComplete();
        } else {
          setRound(nextRound);
          setLocked(false);
        }
      }, 1200);
    } else {
      setWrongOpt(emoji);
      playFeedback(false, language);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={t.instruction}
        language={language}
        onBack={onBack}
        progress={{ current: round + 1, total: TOTAL_ROUNDS }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-4">
        <motion.div
          key={round}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-44 h-44 sm:w-52 sm:h-52 bg-slate-100 rounded-3xl flex items-center justify-center border-2 border-slate-200 shadow-inner"
        >
          <span
            className="text-8xl select-none"
            style={{
              filter: 'brightness(0) opacity(0.75)',
              transform: `rotate(${current.rotation}deg)`,
              display: 'inline-block',
            }}
          >
            {current.target}
          </span>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-xl">
          {current.options.map((emoji) => (
            <motion.button
              key={emoji}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleMatch(emoji)}
              className={`h-24 sm:h-28 bg-white rounded-2xl shadow-sm border-2 flex items-center justify-center text-6xl cursor-pointer transition-colors ${
                wrongOpt === emoji
                  ? 'border-rose-400 bg-rose-50'
                  : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50'
              }`}
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
