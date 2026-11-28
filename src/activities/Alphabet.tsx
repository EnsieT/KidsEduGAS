import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Volume2 } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Phonics & Letters',
    blendInst: 'What sound does this word START with?',
    endInst: 'What letter does this word END with?',
    orderInst: 'Which letter is missing in alphabetical order?',
    hearWord: 'Hear Word',
  },
  'hi-IN': {
    title: 'ध्वनि और अक्षर',
    blendInst: 'यह अंग्रेजी शब्द किस ध्वनि से शुरू होता है?',
    endInst: 'यह शब्द किस अक्षर पर ख़त्म होता है?',
    orderInst: 'वर्णमाला क्रम में कौन सा अक्षर गायब है?',
    hearWord: 'शब्द सुनें',
  },
  'gu-IN': {
    title: 'અવાજ અને અક્ષરો',
    blendInst: 'આ અંગ્રેજી શબ્દ કયા અવાજથી શરૂ થાય છે?',
    endInst: 'આ શબ્દ કયા અક્ષર પર પૂરો થાય છે?',
    orderInst: 'મૂળાક્ષરોના ક્રમમાં કયો અક્ષર ખૂટે છે?',
    hearWord: 'શબ્દ સાંભળો',
  },
};

const START_BLENDS = [
  { word: 'Ship', emoji: '🚢', answer: 'SH', options: ['SH', 'CH', 'TR', 'FL'] },
  { word: 'Cheese', emoji: '🧀', answer: 'CH', options: ['CH', 'SH', 'ST', 'BR'] },
  { word: 'Frog', emoji: '🐸', answer: 'FR', options: ['FR', 'TR', 'PL', 'GR'] },
  { word: 'Train', emoji: '🚂', answer: 'TR', options: ['TR', 'CR', 'BR', 'DR'] },
  { word: 'Star', emoji: '⭐', answer: 'ST', options: ['ST', 'SP', 'SN', 'SK'] },
  { word: 'Crown', emoji: '👑', answer: 'CR', options: ['CR', 'TR', 'FR', 'BL'] },
  { word: 'Cloud', emoji: '☁️', answer: 'CL', options: ['CL', 'FL', 'PL', 'SL'] },
  { word: 'Whale', emoji: '🐳', answer: 'WH', options: ['WH', 'SH', 'TH', 'CH'] },
];

const END_SOUNDS = [
  { word: 'Cat', emoji: '🐱', answer: 'T', options: ['T', 'D', 'P', 'N'] },
  { word: 'Bus', emoji: '🚌', answer: 'S', options: ['S', 'Z', 'T', 'B'] },
  { word: 'Dog', emoji: '🐶', answer: 'G', options: ['G', 'K', 'D', 'M'] },
  { word: 'Sun', emoji: '☀️', answer: 'N', options: ['N', 'M', 'S', 'R'] },
  { word: 'Cup', emoji: '☕', answer: 'P', options: ['P', 'B', 'T', 'C'] },
  { word: 'Fox', emoji: '🦊', answer: 'X', options: ['X', 'S', 'K', 'Z'] },
];

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

type Question =
  | { kind: 'blend'; word: string; emoji: string; answer: string; options: string[] }
  | { kind: 'end'; word: string; emoji: string; answer: string; options: string[] }
  | { kind: 'order'; seq: (string | null)[]; answer: string; options: string[] };

const TOTAL_ROUNDS = 6;

function createQuestions(): Question[] {
  const blends: Question[] = [...START_BLENDS]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((b) => ({ kind: 'blend', ...b, options: [...b.options].sort(() => Math.random() - 0.5) }));

  const ends: Question[] = [...END_SOUNDS]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((e) => ({ kind: 'end', ...e, options: [...e.options].sort(() => Math.random() - 0.5) }));

  const orders: Question[] = [];
  for (let i = 0; i < 2; i++) {
    const startIdx = Math.floor(Math.random() * 20) + 1; // B..U
    const missPos = Math.floor(Math.random() * 2) + 1; // 1 or 2
    const slice = ALPHA.slice(startIdx, startIdx + 4);
    const answer = slice[missPos];
    const seq = slice.map((ch, idx) => (idx === missPos ? null : ch));
    const opts = new Set<string>([answer]);
    while (opts.size < 4) {
      const randIdx = Math.max(0, Math.min(25, startIdx + Math.floor(Math.random() * 9) - 3));
      opts.add(ALPHA[randIdx]);
    }
    orders.push({ kind: 'order', seq, answer, options: Array.from(opts).sort(() => Math.random() - 0.5) });
  }

  return [...blends, ...ends, ...orders];
}

export default function Alphabet({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [questions] = useState<Question[]>(() => createQuestions());
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const q = questions[round];
  const instruction =
    q.kind === 'blend' ? t.blendInst : q.kind === 'end' ? t.endInst : t.orderInst;

  useEffect(() => {
    if (q.kind === 'order') {
      playAudio(instruction, language);
    } else {
      playAudio(`${instruction} ${q.word}`, language);
    }
  }, [round, language, instruction, q]);

  const handleSelect = (opt: string) => {
    if (locked) return;
    if (opt === q.answer) {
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
      setWrongOpt(opt);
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
        progress={{ current: round + 1, total: TOTAL_ROUNDS }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-8 py-4">
        {q.kind !== 'order' ? (
          <div className="flex flex-col items-center gap-4">
            <motion.div
              key={q.word}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-50 border border-slate-200 rounded-3xl px-10 py-6 flex flex-col items-center gap-3 shadow-xs"
            >
              <span className="text-7xl sm:text-8xl">{q.emoji}</span>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-widest text-slate-800 font-mono-num">
                {q.kind === 'blend'
                  ? `__${q.word.slice(2).toUpperCase()}`
                  : `${q.word.slice(0, -1).toUpperCase()}_`}
              </span>
            </motion.div>
            <button
              onClick={() => playAudio(q.word, 'en-IN')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-700 font-semibold text-sm hover:bg-fuchsia-100 cursor-pointer"
            >
              <Volume2 size={16} />
              {t.hearWord}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
            {q.seq.map((letter, idx) => (
              <div
                key={idx}
                className={`w-16 h-16 sm:w-22 sm:h-22 rounded-2xl flex items-center justify-center text-3xl sm:text-5xl font-extrabold ${
                  letter === null
                    ? 'bg-fuchsia-50 border-2 border-dashed border-fuchsia-500 text-fuchsia-600'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                }`}
              >
                {letter ?? '?'}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 w-full max-w-xl">
          {q.options.map((opt) => (
            <motion.button
              key={opt}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleSelect(opt)}
              className={`h-20 sm:h-24 rounded-2xl text-3xl sm:text-4xl font-extrabold border-2 shadow-sm transition-colors cursor-pointer ${
                wrongOpt === opt
                  ? 'bg-rose-50 border-rose-400 text-rose-700'
                  : 'bg-white border-slate-200 text-fuchsia-700 hover:border-fuchsia-400 hover:bg-fuchsia-50'
              }`}
            >
              {opt}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
