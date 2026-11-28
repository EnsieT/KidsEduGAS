import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const EMOJIS = ['🍎', '🌟', '🦋', '🚗', '🎈', '🐸', '🌻', '⚡', '💎', '🍄'];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Pattern Lab',
    nextInst: 'Study the pattern! What comes next?',
    midInst: 'Find the missing piece inside the pattern!',
    numInst: 'Look closely at the number pattern! What comes next?',
  },
  'hi-IN': {
    title: 'पैटर्न लैब',
    nextInst: 'पैटर्न को ध्यान से देखें! आगे क्या आएगा?',
    midInst: 'पैटर्न के बीच में गायब हिस्सा खोजें!',
    numInst: 'संख्या पैटर्न को ध्यान से देखें! अगली संख्या क्या है?',
  },
  'gu-IN': {
    title: 'પેટર્ન લેબ',
    nextInst: 'પેટર્ન ધ્યાનથી જુઓ! આગળ શું આવશે?',
    midInst: 'પેટર્નમાં વચ્ચે ખૂટતો ભાગ શોધો!',
    numInst: 'સંખ્યાની પેટર્ન જુઓ! આગળ કઈ સંખ્યા આવશે?',
  },
};

interface PatternQuestion {
  kind: 'next' | 'mid' | 'num';
  seq: (string | null)[];
  answer: string;
  options: string[];
}

const TOTAL_ROUNDS = 6;

function pickDistinctEmojis(n: number): string[] {
  return [...EMOJIS].sort(() => Math.random() - 0.5).slice(0, n);
}

function makeEmojiOptions(answer: string, pool: string[]): string[] {
  const opts = new Set<string>([answer]);
  for (const e of pool) {
    if (opts.size >= 4) break;
    opts.add(e);
  }
  while (opts.size < 4) {
    opts.add(EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
  }
  return Array.from(opts).sort(() => Math.random() - 0.5);
}

function buildPatternQuestions(): PatternQuestion[] {
  const qs: PatternQuestion[] = [];

  // Round 1: ABCABC?
  {
    const [a, b, c, d] = pickDistinctEmojis(4);
    qs.push({
      kind: 'next',
      seq: [a, b, c, a, b, null],
      answer: c,
      options: makeEmojiOptions(c, [a, b, d]),
    });
  }

  // Round 2: AABAAB?
  {
    const [a, b, c, d] = pickDistinctEmojis(4);
    qs.push({
      kind: 'next',
      seq: [a, a, b, a, a, null],
      answer: b,
      options: makeEmojiOptions(b, [a, c, d]),
    });
  }

  // Round 3: ABBABB?
  {
    const [a, b, c, d] = pickDistinctEmojis(4);
    qs.push({
      kind: 'next',
      seq: [a, b, b, a, b, null],
      answer: b,
      options: makeEmojiOptions(b, [a, c, d]),
    });
  }

  // Round 4: Missing middle in ABC pattern
  {
    const [a, b, c, d] = pickDistinctEmojis(4);
    qs.push({
      kind: 'mid',
      seq: [a, b, c, a, null, c],
      answer: b,
      options: makeEmojiOptions(b, [a, c, d]),
    });
  }

  // Round 5: Growing number pattern (+2 or +3)
  {
    const step = Math.random() > 0.5 ? 2 : 3;
    const start = Math.floor(Math.random() * 4) + 2;
    const seqNums = [0, 1, 2, 3].map((i) => String(start + i * step));
    const ans = start + 4 * step;
    const opts = new Set<string>([String(ans), String(ans + 1), String(ans - 1), String(ans + step)]);
    qs.push({
      kind: 'num',
      seq: [...seqNums, null],
      answer: String(ans),
      options: Array.from(opts).sort(() => Math.random() - 0.5),
    });
  }

  // Round 6: Countdown or +5 pattern
  {
    const isCountdown = Math.random() > 0.5;
    const seqNums = isCountdown ? ['12', '10', '8', '6'] : ['5', '10', '15', '20'];
    const ans = isCountdown ? '4' : '25';
    const opts = isCountdown ? ['4', '5', '2', '7'] : ['25', '22', '30', '21'];
    qs.push({
      kind: 'num',
      seq: [...seqNums, null],
      answer: ans,
      options: opts.sort(() => Math.random() - 0.5),
    });
  }

  return qs;
}

export default function Patterns({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [questions] = useState<PatternQuestion[]>(() => buildPatternQuestions());
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const q = questions[round];
  const instruction =
    q.kind === 'num' ? t.numInst : q.kind === 'mid' ? t.midInst : t.nextInst;

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, language, instruction]);

  const handleOptionClick = (opt: string) => {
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

      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-4">
        <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap bg-slate-50 border border-slate-200 px-5 sm:px-8 py-6 rounded-3xl shadow-xs">
          {q.seq.map((item, i) => (
            <motion.div
              key={`${round}-${i}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className={`w-13 h-13 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center ${
                item === null
                  ? 'bg-teal-50 border-2 border-dashed border-teal-500 text-teal-600 text-3xl font-extrabold'
                  : q.kind === 'num'
                    ? 'bg-white border border-slate-200 text-slate-900 text-2xl sm:text-3xl font-extrabold font-mono-num shadow-xs'
                    : 'bg-white border border-slate-200 text-3xl sm:text-5xl shadow-xs'
              }`}
            >
              {item ?? '?'}
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 w-full max-w-xl">
          {q.options.map((opt) => (
            <motion.button
              key={opt}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleOptionClick(opt)}
              className={`h-20 sm:h-24 rounded-2xl border-2 shadow-sm flex items-center justify-center cursor-pointer transition-colors ${
                q.kind === 'num' ? 'text-3xl sm:text-4xl font-extrabold font-mono-num' : 'text-4xl sm:text-5xl'
              } ${
                wrongOpt === opt
                  ? 'bg-rose-50 border-rose-400 text-rose-700'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50'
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
