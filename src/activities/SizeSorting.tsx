import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Order by Size',
    ascInst: 'Tap ALL 4 items in order from SMALLEST to BIGGEST!',
    descInst: 'Tap ALL 4 items in order from BIGGEST to SMALLEST!',
    smallest: 'Smallest',
    biggest: 'Biggest',
  },
  'hi-IN': {
    title: 'आकार का क्रम',
    ascInst: 'सभी 4 चीज़ों को सबसे छोटे से सबसे बड़े क्रम में चुनें!',
    descInst: 'सभी 4 चीज़ों को सबसे बड़े से सबसे छोटे क्रम में चुनें!',
    smallest: 'सबसे छोटा',
    biggest: 'सबसे बड़ा',
  },
  'gu-IN': {
    title: 'કદ મુજબ ગોઠવો',
    ascInst: 'બધી 4 વસ્તુઓને સૌથી નાનાથી સૌથી મોટા ક્રમમાં ગોઠવો!',
    descInst: 'બધી 4 વસ્તુઓને સૌથી મોટાથી સૌથી નાના ક્રમમાં ગોઠવો!',
    smallest: 'સૌથી નાનું',
    biggest: 'સૌથી મોટું',
  },
};

interface SortItem {
  id: string;
  emoji: string;
  label: string;
  rank: number; // 1 = smallest, 4 = biggest
  scale: number;
}

const REAL_WORLD_SETS: Omit<SortItem, 'id' | 'scale'>[][] = [
  [
    { emoji: '🐜', label: 'Ant', rank: 1 },
    { emoji: '🐭', label: 'Mouse', rank: 2 },
    { emoji: '🐶', label: 'Dog', rank: 3 },
    { emoji: '🐘', label: 'Elephant', rank: 4 },
  ],
  [
    { emoji: '🚲', label: 'Bicycle', rank: 1 },
    { emoji: '🚗', label: 'Car', rank: 2 },
    { emoji: '🚌', label: 'Bus', rank: 3 },
    { emoji: '✈️', label: 'Airplane', rank: 4 },
  ],
  [
    { emoji: '🫐', label: 'Berry', rank: 1 },
    { emoji: '🍎', label: 'Apple', rank: 2 },
    { emoji: '🍍', label: 'Pineapple', rank: 3 },
    { emoji: '🍉', label: 'Watermelon', rank: 4 },
  ],
  [
    { emoji: '🌱', label: 'Sprout', rank: 1 },
    { emoji: '🌷', label: 'Flower', rank: 2 },
    { emoji: '🌳', label: 'Tree', rank: 3 },
    { emoji: '🏔️', label: 'Mountain', rank: 4 },
  ],
];

const VISUAL_EMOJIS = ['🚀', '⭐', '🧸', '🦋', '🏀', '🎈'];

interface SortRound {
  direction: 'asc' | 'desc';
  isRealWorld: boolean;
  items: SortItem[];
}

const TOTAL_ROUNDS = 5;

function buildRounds(): SortRound[] {
  const realSets = [...REAL_WORLD_SETS].sort(() => Math.random() - 0.5).slice(0, 3);
  const rounds: SortRound[] = [];

  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const direction: 'asc' | 'desc' = i % 2 === 0 ? 'asc' : 'desc';
    if (i < 3) {
      const set = realSets[i];
      const items: SortItem[] = set
        .map((x, idx) => ({ ...x, id: `r-${i}-${idx}`, scale: 1 }))
        .sort(() => Math.random() - 0.5);
      rounds.push({ direction, isRealWorld: true, items });
    } else {
      const emoji = VISUAL_EMOJIS[Math.floor(Math.random() * VISUAL_EMOJIS.length)];
      const scales = [0.65, 0.85, 1.1, 1.38];
      const items: SortItem[] = scales
        .map((sc, idx) => ({ id: `v-${i}-${idx}`, emoji, label: '', rank: idx + 1, scale: sc }))
        .sort(() => Math.random() - 0.5);
      rounds.push({ direction, isRealWorld: false, items });
    }
  }
  return rounds;
}

export default function SizeSorting({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [rounds] = useState<SortRound[]>(() => buildRounds());
  const [roundIdx, setRoundIdx] = useState(0);
  const [placed, setPlaced] = useState<SortItem[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const t = TRANSLATIONS[language];
  const current = rounds[roundIdx];
  const instruction = current.direction === 'asc' ? t.ascInst : t.descInst;

  useEffect(() => {
    playAudio(instruction, language);
  }, [roundIdx, language, instruction]);

  const handlePick = (item: SortItem) => {
    if (locked || placed.some((p) => p.id === item.id)) return;

    const expectedRank = current.direction === 'asc' ? placed.length + 1 : 4 - placed.length;
    if (item.rank === expectedRank) {
      const nextPlaced = [...placed, item];
      setPlaced(nextPlaced);
      setWrongId(null);

      if (nextPlaced.length === 4) {
        setLocked(true);
        confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
        playFeedback(true, language);
        if (onScore) onScore(15);

        const nextRound = roundIdx + 1;
        setTimeout(() => {
          if (nextRound >= TOTAL_ROUNDS) {
            onComplete();
          } else {
            setRoundIdx(nextRound);
            setPlaced([]);
            setLocked(false);
          }
        }, 1200);
      } else {
        playAudio(String(nextPlaced.length), 'en-IN');
      }
    } else {
      setWrongId(item.id);
      playFeedback(false, language);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={{ current: roundIdx + 1, total: TOTAL_ROUNDS }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-8 py-4">
        {/* Ordered slots */}
        <div className="w-full max-w-2xl bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5">
          <div className="flex justify-between text-xs font-bold text-slate-500 mb-3 px-1">
            <span>{current.direction === 'asc' ? `1 · ${t.smallest}` : `1 · ${t.biggest}`}</span>
            <span>{current.direction === 'asc' ? `4 · ${t.biggest}` : `4 · ${t.smallest}`}</span>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {[0, 1, 2, 3].map((slotIdx) => {
              const item = placed[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`h-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-colors ${
                    item
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-white border-dashed border-slate-300'
                  }`}
                >
                  {item ? (
                    <>
                      <span
                        className="leading-none"
                        style={{ fontSize: current.isRealWorld ? '2.5rem' : `${item.scale * 2.1}rem` }}
                      >
                        {item.emoji}
                      </span>
                      {item.label && <span className="text-xs font-bold text-emerald-800">{item.label}</span>}
                    </>
                  ) : (
                    <span className="text-xl font-extrabold text-slate-300 font-mono-num">{slotIdx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Remaining items to pick */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 w-full max-w-2xl">
          {current.items.map((item) => {
            const isPlaced = placed.some((p) => p.id === item.id);
            const isWrong = wrongId === item.id;
            return (
              <motion.button
                key={item.id}
                whileHover={isPlaced ? {} : { scale: 1.04 }}
                whileTap={isPlaced ? {} : { scale: 0.96 }}
                disabled={isPlaced}
                onClick={() => handlePick(item)}
                className={`h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                  isPlaced
                    ? 'bg-slate-100 border-slate-200 opacity-30 cursor-default'
                    : isWrong
                      ? 'bg-rose-50 border-rose-400 cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 shadow-sm cursor-pointer'
                }`}
              >
                <span
                  className="leading-none"
                  style={{ fontSize: current.isRealWorld ? '3rem' : `${item.scale * 2.4}rem` }}
                >
                  {item.emoji}
                </span>
                {item.label && <span className="text-sm font-bold text-slate-700">{item.label}</span>}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
