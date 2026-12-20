import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { RotateCcw } from 'lucide-react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';

type Mode = 'numbers' | 'letters' | 'colors';

interface BalloonItem {
  id: string;
  label: string;
  value: string;
  colorClass: string;
  knotClass: string;
  isTarget: boolean;
  xPercent: number;
  delay: number;
  duration: number;
}

const TOTAL_ROUNDS = 6;

const BALLOON_STYLES = [
  { bg: 'bg-rose-500 border-rose-600 text-white', knot: 'border-t-rose-600' },
  { bg: 'bg-sky-500 border-sky-600 text-white', knot: 'border-t-sky-600' },
  { bg: 'bg-amber-400 border-amber-500 text-slate-900', knot: 'border-t-amber-500' },
  { bg: 'bg-emerald-500 border-emerald-600 text-white', knot: 'border-t-emerald-600' },
  { bg: 'bg-violet-500 border-violet-600 text-white', knot: 'border-t-violet-600' },
  { bg: 'bg-pink-500 border-pink-600 text-white', knot: 'border-t-pink-600' },
];

const COLOR_TARGETS = [
  { value: 'red', en: 'Red', hi: 'लाल', gu: 'લાલ', bg: 'bg-red-500 border-red-600 text-white', knot: 'border-t-red-600' },
  { value: 'blue', en: 'Blue', hi: 'नीला', gu: 'વાદળી', bg: 'bg-blue-500 border-blue-600 text-white', knot: 'border-t-blue-600' },
  { value: 'green', en: 'Green', hi: 'हरा', gu: 'લીલો', bg: 'bg-emerald-500 border-emerald-600 text-white', knot: 'border-t-emerald-600' },
  { value: 'yellow', en: 'Yellow', hi: 'पीला', gu: 'પીળો', bg: 'bg-yellow-400 border-yellow-500 text-slate-900', knot: 'border-t-yellow-500' },
  { value: 'purple', en: 'Purple', hi: 'बैंगनी', gu: 'જાંબલી', bg: 'bg-purple-500 border-purple-600 text-white', knot: 'border-t-purple-600' },
  { value: 'orange', en: 'Orange', hi: 'नारंगी', gu: 'નારંગી', bg: 'bg-orange-500 border-orange-600 text-white', knot: 'border-t-orange-600' },
  { value: 'pink', en: 'Pink', hi: 'गुलाबी', gu: 'ગુલાબી', bg: 'bg-pink-400 border-pink-500 text-slate-900', knot: 'border-t-pink-500' },
];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Balloon Pop',
    instruction: (target: string) => `Pop all the "${target}" balloons!`,
    modes: { numbers: 'Numbers', letters: 'Letters', colors: 'Colors' },
    remaining: (n: number) => `${n} left to pop`,
    replay: 'Play Again',
  },
  'hi-IN': {
    title: 'गुब्बारे फोड़ें',
    instruction: (target: string) => `सभी "${target}" गुब्बारे फोड़ें!`,
    modes: { numbers: 'संख्या', letters: 'अक्षर', colors: 'रंग' },
    remaining: (n: number) => `${n} और बचे हैं`,
    replay: 'फिर से खेलें',
  },
  'gu-IN': {
    title: 'ફુગ્ગા ફોડો',
    instruction: (target: string) => `બધા "${target}" ફુગ્ગા ફોડો!`,
    modes: { numbers: 'સંખ્યા', letters: 'અક્ષરો', colors: 'રંગો' },
    remaining: (n: number) => `${n} બાકી છે`,
    replay: 'ફરીથી રમો',
  },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function BalloonPop({ language, onComplete, onBack, onScore }: ActivityProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<Mode>('numbers');
  const [round, setRound] = useState(0);
  const [targetLabel, setTargetLabel] = useState('');
  const [balloons, setBalloons] = useState<BalloonItem[]>([]);
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const setupRound = useCallback(
    (nextMode: Mode, roundIndex: number) => {
      const targetCount = 2;
      const distractorCount = 4;
      const slots = shuffle([8, 22, 37, 52, 67, 81]);
      let nextBalloons: BalloonItem[] = [];
      let spokenTarget = '';

      if (nextMode === 'numbers') {
        const pool = shuffle(Array.from({ length: 20 }, (_, i) => String(i + 1)));
        const target = pool[0];
        const distractors = pool.slice(1, 1 + distractorCount);
        spokenTarget = target;
        const raw = shuffle([
          ...Array.from({ length: targetCount }, () => ({ label: target, value: target, isTarget: true })),
          ...distractors.map((d) => ({ label: d, value: d, isTarget: false })),
        ]);
        nextBalloons = raw.map((item, idx) => {
          const style = BALLOON_STYLES[(idx + roundIndex) % BALLOON_STYLES.length];
          return {
            id: `b-${roundIndex}-${idx}-${item.value}`,
            label: item.label,
            value: item.value,
            colorClass: style.bg,
            knotClass: style.knot,
            isTarget: item.isTarget,
            xPercent: slots[idx],
            delay: idx * 0.12,
            duration: 3.4 + (idx % 3) * 0.55,
          };
        });
      } else if (nextMode === 'letters') {
        const letters = shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
        const target = letters[0];
        const distractors = letters.slice(1, 1 + distractorCount);
        spokenTarget = target;
        const raw = shuffle([
          ...Array.from({ length: targetCount }, () => ({ label: target, value: target, isTarget: true })),
          ...distractors.map((d) => ({ label: d, value: d, isTarget: false })),
        ]);
        nextBalloons = raw.map((item, idx) => {
          const style = BALLOON_STYLES[(idx + roundIndex) % BALLOON_STYLES.length];
          return {
            id: `b-${roundIndex}-${idx}-${item.value}`,
            label: item.label,
            value: item.value,
            colorClass: style.bg,
            knotClass: style.knot,
            isTarget: item.isTarget,
            xPercent: slots[idx],
            delay: idx * 0.12,
            duration: 3.3 + (idx % 3) * 0.5,
          };
        });
      } else {
        const colors = shuffle(COLOR_TARGETS);
        const target = colors[0];
        const distractors = colors.slice(1, 1 + distractorCount);
        const labelKey = language === 'en-IN' ? 'en' : language === 'hi-IN' ? 'hi' : 'gu';
        spokenTarget = target[labelKey];
        const raw = shuffle([
          ...Array.from({ length: targetCount }, () => ({ ...target, isTarget: true })),
          ...distractors.map((d) => ({ ...d, isTarget: false })),
        ]);
        nextBalloons = raw.map((item, idx) => ({
          id: `b-${roundIndex}-${idx}-${item.value}`,
          label: item[labelKey],
          value: item.value,
          colorClass: item.bg,
          knotClass: item.knot,
          isTarget: item.isTarget,
          xPercent: slots[idx],
          delay: idx * 0.12,
          duration: 3.5 + (idx % 3) * 0.55,
        }));
      }

      setTargetLabel(spokenTarget);
      setBalloons(nextBalloons);
      setPoppedIds([]);
      setWrongId(null);
      playAudio(t.instruction(spokenTarget), language);
    },
    [language, t]
  );

  useEffect(() => {
    setRound(0);
    setIsDone(false);
    setupRound(mode, 0);
  }, [mode, language, setupRound]);

  const remainingTargets = balloons.filter((b) => b.isTarget && !poppedIds.includes(b.id)).length;

  const handlePop = (balloon: BalloonItem) => {
    if (poppedIds.includes(balloon.id) || isDone) return;

    if (balloon.isTarget) {
      playSfx('pop');
      const nextPopped = [...poppedIds, balloon.id];
      setPoppedIds(nextPopped);
      onScore?.(5);

      const left = balloons.filter((b) => b.isTarget && !nextPopped.includes(b.id)).length;
      if (left === 0) {
        playFeedback(true, language);
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
        setTimeout(() => {
          if (round + 1 >= TOTAL_ROUNDS) {
            setIsDone(true);
            playSfx('win');
            onComplete();
          } else {
            const nextRound = round + 1;
            setRound(nextRound);
            setupRound(mode, nextRound);
          }
        }, 700);
      }
    } else {
      playFeedback(false, language);
      setWrongId(balloon.id);
      setTimeout(() => setWrongId((prev) => (prev === balloon.id ? null : prev)), 450);
    }
  };

  return (
    <div>
      <ActivityHeader
        title={t.title}
        instruction={t.instruction(targetLabel)}
        language={language}
        onBack={onBack}
        progress={{ current: Math.min(round + (isDone ? 1 : 0), TOTAL_ROUNDS), total: TOTAL_ROUNDS }}
      />

      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        {(['numbers', 'letters', 'colors'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-4 py-2 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
              mode === m
                ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.modes[m]}
          </button>
        ))}
      </div>

      <div className="bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 border-2 border-sky-200 rounded-3xl p-4 sm:p-6 shadow-inner">
        <div className="flex items-center justify-between gap-3 mb-4 px-2">
          <div className="inline-flex items-center gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2 shadow-sm">
            <span className="text-sm font-semibold text-slate-500">
              {language === 'en-IN' ? 'Target:' : language === 'hi-IN' ? 'लक्ष्य:' : 'લક્ષ્ય:'}
            </span>
            <span className="text-2xl font-black text-indigo-700">{targetLabel}</span>
          </div>
          <span className="text-sm font-bold text-sky-800 bg-white/80 px-3 py-1.5 rounded-full border border-sky-200">
            {t.remaining(remainingTargets)}
          </span>
        </div>

        <div className="relative h-72 sm:h-80 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200/60 to-transparent">
          <AnimatePresence>
            {balloons.map((b) => {
              const isPopped = poppedIds.includes(b.id);
              const isWrong = wrongId === b.id;
              if (isPopped) return null;
              return (
                <motion.button
                  key={b.id}
                  type="button"
                  onClick={() => handlePop(b)}
                  initial={{ scale: 0.4, opacity: 0, y: 80 }}
                  animate={{
                    scale: isWrong ? [1, 0.9, 1.05, 1] : 1,
                    opacity: 1,
                    y: [0, -14, 0, -8, 0],
                    x: isWrong ? [0, -8, 8, -5, 0] : 0,
                  }}
                  exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.16 } }}
                  transition={{
                    y: { repeat: Infinity, duration: b.duration, ease: 'easeInOut', delay: b.delay },
                    scale: { duration: 0.25 },
                    opacity: { duration: 0.25 },
                  }}
                  style={{ left: `${b.xPercent}%`, top: '26%' }}
                  aria-label={`Balloon ${b.label}`}
                  className="absolute -translate-x-1/2 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 select-none"
                >
                  <div
                    className={`w-16 h-20 sm:w-20 sm:h-24 rounded-full border-2 shadow-lg flex items-center justify-center font-black transition-transform active:scale-90 ${b.colorClass} ${
                      mode === 'colors' ? 'text-xs sm:text-sm px-1 text-center leading-tight' : 'text-2xl sm:text-3xl'
                    }`}
                  >
                    <span className="drop-shadow-sm">{b.label}</span>
                  </div>
                  <div className={`w-0 h-0 border-l-[6px] border-r-[6px] border-l-transparent border-r-transparent border-t-[8px] -mt-0.5 ${b.knotClass}`} />
                  <div className="w-0.5 h-12 bg-slate-400/70 rounded-full" />
                </motion.button>
              );
            })}
          </AnimatePresence>

          {isDone && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-xs">
              <button
                onClick={() => {
                  setRound(0);
                  setIsDone(false);
                  setupRound(mode, 0);
                }}
                className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-md hover:bg-indigo-700 inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw size={18} />
                {t.replay}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
