import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface MazeLevel {
  grid: number[][]; // 0 = open, 1 = wall
  start: { x: number; y: number };
  end: { x: number; y: number };
  keyPos?: { x: number; y: number };
  gatePos?: { x: number; y: number };
  stars: { x: number; y: number }[];
  player: string;
  target: string;
  instEn: string;
  instHi: string;
  instGu: string;
}

const LEVELS: MazeLevel[] = [
  {
    grid: [
      [0, 0, 0, 0, 1, 0, 0, 0],
      [1, 1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0, 0],
    ],
    start: { x: 0, y: 0 },
    end: { x: 7, y: 7 },
    stars: [{ x: 3, y: 0 }, { x: 1, y: 4 }, { x: 6, y: 5 }],
    player: '🦊',
    target: '🏠',
    instEn: 'Guide the fox through the 8x8 forest maze and collect stars!',
    instHi: 'लोमड़ी को जंगल के रास्ते घर पहुँचाएँ और सितारे इकट्ठा करें!',
    instGu: 'શિયાળને જંગલની ભૂલભુલામણીમાંથી ઘરે પહોંચાડો!',
  },
  {
    grid: [
      [0, 1, 0, 0, 0, 1, 0, 0],
      [0, 1, 0, 1, 0, 1, 0, 1],
      [0, 0, 0, 1, 0, 0, 0, 1],
      [1, 1, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 1, 1, 1, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 1, 0, 0, 1, 0],
    ],
    start: { x: 0, y: 0 },
    end: { x: 7, y: 7 },
    keyPos: { x: 0, y: 6 },
    gatePos: { x: 7, y: 6 },
    stars: [{ x: 4, y: 0 }, { x: 4, y: 5 }],
    player: '🚀',
    target: '🌕',
    instEn: 'Grab the key first to unlock the space gate and reach the Moon!',
    instHi: 'चाँद तक पहुँचने के लिए पहले चाबी लेकर दरवाज़ा खोलें!',
    instGu: 'ચંદ્ર સુધી પહોંચવા પહેલા ચાવી લઈને દરવાજો ખોલો!',
  },
  {
    grid: [
      [0, 0, 1, 0, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 1, 0, 1],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [0, 1, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [1, 1, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 1, 1],
      [0, 1, 0, 0, 0, 0, 0, 0],
    ],
    start: { x: 0, y: 0 },
    end: { x: 7, y: 7 },
    keyPos: { x: 6, y: 0 },
    gatePos: { x: 6, y: 7 },
    stars: [{ x: 0, y: 4 }, { x: 7, y: 3 }],
    player: '🤿',
    target: '💎',
    instEn: 'Swim for the golden key, unlock the gate, and find the treasure!',
    instHi: 'चाबी ढूँढें, दरवाज़ा खोलें और खज़ाना पाएँ!',
    instGu: 'ચાવી શોધો, દરવાજો ખોલો અને ખજાનો મેળવો!',
  },
  {
    grid: [
      [0, 0, 0, 1, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
    ],
    start: { x: 0, y: 0 },
    end: { x: 7, y: 7 },
    keyPos: { x: 7, y: 1 },
    gatePos: { x: 7, y: 6 },
    stars: [{ x: 0, y: 4 }, { x: 4, y: 6 }],
    player: '🤖',
    target: '🔋',
    instEn: 'Collect the key to power open the gate and recharge the robot!',
    instHi: 'रोबोट को चार्ज करने के लिए पहले चाबी लें और दरवाज़ा खोलें!',
    instGu: 'રોબોટને ચાર્જ કરવા પહેલા ચાવી લો અને દરવાજો ખોલો!',
  },
];

const TRANSLATIONS = {
  'en-IN': { title: 'Maze Quest 8×8', lockedMsg: 'Find the key first!', steps: 'Steps', keyStatus: 'Key' },
  'hi-IN': { title: 'भूलभुलैया 8×8', lockedMsg: 'पहले चाबी खोजें!', steps: 'कदम', keyStatus: 'चाबी' },
  'gu-IN': { title: 'ભૂલભુલામણી 8×8', lockedMsg: 'પહેલા ચાવી શોધો!', steps: 'પગલાં', keyStatus: 'ચાવી' },
};

export default function Maze({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [pos, setPos] = useState(LEVELS[0].start);
  const [hasKey, setHasKey] = useState(false);
  const [collectedStars, setCollectedStars] = useState<string[]>([]);
  const [steps, setSteps] = useState(0);
  const [completedLevel, setCompletedLevel] = useState(false);

  const t = TRANSLATIONS[language];
  const level = LEVELS[levelIdx];
  const instruction = language === 'hi-IN' ? level.instHi : language === 'gu-IN' ? level.instGu : level.instEn;

  useEffect(() => {
    setPos(level.start);
    setHasKey(!level.keyPos);
    setCollectedStars([]);
    setSteps(0);
    setCompletedLevel(false);
    playAudio(instruction, language);
  }, [levelIdx, level, language, instruction]);

  const move = useCallback(
    (dx: number, dy: number) => {
      if (completedLevel) return;
      const nx = pos.x + dx;
      const ny = pos.y + dy;
      if (nx < 0 || nx >= 8 || ny < 0 || ny >= 8) return;
      if (level.grid[ny][nx] === 1) return;

      // Check locked gate
      if (level.gatePos && nx === level.gatePos.x && ny === level.gatePos.y && !hasKey) {
        playAudio(t.lockedMsg, language);
        return;
      }

      setPos({ x: nx, y: ny });
      setSteps((s) => s + 1);

      if (level.keyPos && nx === level.keyPos.x && ny === level.keyPos.y && !hasKey) {
        setHasKey(true);
        playAudio('Key collected!', 'en-IN');
      }

      const starKey = `${nx}-${ny}`;
      if (level.stars.some((st) => st.x === nx && st.y === ny) && !collectedStars.includes(starKey)) {
        setCollectedStars((prev) => [...prev, starKey]);
        if (onScore) onScore(5);
      }

      if (nx === level.end.x && ny === level.end.y) {
        setCompletedLevel(true);
        confetti({ particleCount: 130, spread: 80, origin: { y: 0.6 } });
        playFeedback(true, language);
        if (onScore) onScore(15);

        setTimeout(() => {
          if (levelIdx + 1 >= LEVELS.length) {
            onComplete();
          } else {
            setLevelIdx((i) => i + 1);
          }
        }, 1500);
      }
    },
    [completedLevel, pos, level, hasKey, collectedStars, language, t.lockedMsg, onScore, levelIdx, onComplete]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); move(0, -1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move(0, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1, 0); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1, 0); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={{ current: levelIdx + 1, total: LEVELS.length }}
      />

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 py-2">
        <div className="bg-slate-50 p-3 rounded-3xl border border-slate-200 shadow-xs">
          <div className="grid grid-cols-8 gap-1 w-[300px] h-[300px] sm:w-[384px] sm:h-[384px]">
            {level.grid.map((row, y) =>
              row.map((cell, x) => {
                const isPlayer = pos.x === x && pos.y === y;
                const isEnd = level.end.x === x && level.end.y === y;
                const isKey = level.keyPos && level.keyPos.x === x && level.keyPos.y === y && !hasKey;
                const isGate = level.gatePos && level.gatePos.x === x && level.gatePos.y === y && !hasKey;
                const isStar = level.stars.some((st) => st.x === x && st.y === y) && !collectedStars.includes(`${x}-${y}`);

                return (
                  <div
                    key={`${x}-${y}`}
                    className={`rounded-md flex items-center justify-center text-xl sm:text-2xl select-none ${
                      cell === 1
                        ? 'bg-emerald-700'
                        : isGate
                          ? 'bg-amber-200 border border-amber-400'
                          : 'bg-emerald-100/70'
                    }`}
                  >
                    {isPlayer
                      ? level.player
                      : isGate
                        ? '🚪'
                        : isKey
                          ? '🔑'
                          : isEnd
                            ? level.target
                            : isStar
                              ? '⭐'
                              : ''}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-5 text-sm font-bold text-slate-600 font-mono-num">
            <span>{t.steps}: {steps}</span>
            <span>⭐ {collectedStars.length}/{level.stars.length}</span>
            {level.keyPos && <span>{t.keyStatus}: {hasKey ? '🔑' : '—'}</span>}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div />
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => move(0, -1)} className="w-15 h-15 bg-white rounded-2xl shadow-xs flex items-center justify-center text-emerald-700 border-2 border-slate-200 hover:border-emerald-400 cursor-pointer" aria-label="Up"><ArrowUp size={28} /></motion.button>
            <div />
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => move(-1, 0)} className="w-15 h-15 bg-white rounded-2xl shadow-xs flex items-center justify-center text-emerald-700 border-2 border-slate-200 hover:border-emerald-400 cursor-pointer" aria-label="Left"><ArrowLeft size={28} /></motion.button>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => move(0, 1)} className="w-15 h-15 bg-white rounded-2xl shadow-xs flex items-center justify-center text-emerald-700 border-2 border-slate-200 hover:border-emerald-400 cursor-pointer" aria-label="Down"><ArrowDown size={28} /></motion.button>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => move(1, 0)} className="w-15 h-15 bg-white rounded-2xl shadow-xs flex items-center justify-center text-emerald-700 border-2 border-slate-200 hover:border-emerald-400 cursor-pointer" aria-label="Right"><ArrowRight size={28} /></motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
