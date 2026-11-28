import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const EMOJIS = ['🍎', '⭐', '🦋', '🚗', '🍓', '🐝', '⚽', '🌸'];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Numbers & Tens',
    tenFrame: 'Count the tens and ones! How many in all?',
    skipCount: (step: number) => `Skip count by ${step}s! What number comes next?`,
    missing: 'Look at the number line! Which number is missing?',
    tensLabel: 'Ten-Frame (10)',
    onesLabel: 'Extra Ones',
  },
  'hi-IN': {
    title: 'संख्या और दहाई',
    tenFrame: 'दहाई और इकाई गिनें! कुल कितने हैं?',
    skipCount: (step: number) => `${step} के अंतर से गिनें! अगली संख्या क्या है?`,
    missing: 'संख्या रेखा देखें! कौन सी संख्या गायब है?',
    tensLabel: 'दस का समूह (10)',
    onesLabel: 'बची हुई इकाई',
  },
  'gu-IN': {
    title: 'સંખ્યા અને દશક',
    tenFrame: 'દશક અને એકમ ગણો! કુલ કેટલા છે?',
    skipCount: (step: number) => `${step} ના કૂદકા મારીને ગણો! આગળની સંખ્યા કઈ છે?`,
    missing: 'સંખ્યા રેખા જુઓ! કઈ સંખ્યા ખૂટે છે?',
    tensLabel: 'દસનું જૂથ (10)',
    onesLabel: 'વધારાના એકમ',
  },
};

type Question =
  | { type: 'tenFrame'; count: number; emoji: string; options: number[]; answer: number }
  | { type: 'skipCount'; step: number; seq: number[]; emoji: string; options: number[]; answer: number }
  | { type: 'missing'; seq: (number | null)[]; options: number[]; answer: number };

const TOTAL_ROUNDS = 6;

function buildOptions(answer: number, min: number, max: number, step = 1): number[] {
  const opts = new Set<number>([answer]);
  const offsets = [-2 * step, -step, step, 2 * step, 3 * step, -3 * step];
  for (const off of offsets.sort(() => Math.random() - 0.5)) {
    if (opts.size >= 4) break;
    const candidate = answer + off;
    if (candidate >= min && candidate <= max) opts.add(candidate);
  }
  while (opts.size < 4) {
    opts.add(Math.floor(Math.random() * (max - min + 1)) + min);
  }
  return Array.from(opts).sort(() => Math.random() - 0.5);
}

function createQuestion(roundIdx: number): Question {
  const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  if (roundIdx < 2) {
    const count = Math.floor(Math.random() * 10) + 11; // 11 to 20
    return { type: 'tenFrame', count, emoji, options: buildOptions(count, 10, 22, 1), answer: count };
  }
  if (roundIdx < 4) {
    const step = roundIdx === 2 ? 2 : 5;
    const startMult = Math.floor(Math.random() * 3) + 1;
    const seq = [0, 1, 2, 3].map(i => (startMult + i) * step);
    const answer = (startMult + 4) * step;
    return { type: 'skipCount', step, seq, emoji, options: buildOptions(answer, step, answer + step * 3, step), answer };
  }
  const start = Math.floor(Math.random() * 20) + 8; // 8..27
  const missingIdx = Math.floor(Math.random() * 3) + 1; // 1..3
  const full = [0, 1, 2, 3, 4].map(i => start + i);
  const answer = full[missingIdx];
  const seq = full.map((n, i) => (i === missingIdx ? null : n));
  return { type: 'missing', seq, options: buildOptions(answer, Math.max(1, start - 2), start + 6, 1), answer };
}

export default function Counting({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [round, setRound] = useState(0);
  const [question, setQuestion] = useState<Question>(() => createQuestion(0));
  const [locked, setLocked] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const t = TRANSLATIONS[language];

  const instruction =
    question.type === 'tenFrame'
      ? t.tenFrame
      : question.type === 'skipCount'
        ? t.skipCount(question.step)
        : t.missing;

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, language, instruction]);

  const handleOptionClick = (opt: number) => {
    if (locked) return;
    if (opt === question.answer) {
      setLocked(true);
      setWrongOpt(null);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      playFeedback(true, language);
      if (onScore) onScore(10);

      const nextRound = round + 1;
      setTimeout(() => {
        if (nextRound >= TOTAL_ROUNDS) {
          onComplete();
        } else {
          setRound(nextRound);
          setQuestion(createQuestion(nextRound));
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
        {question.type === 'tenFrame' && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full max-w-2xl">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500 text-center mb-3">{t.tensLabel}</p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="w-11 h-11 sm:w-13 sm:h-13 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-2xl sm:text-3xl shadow-xs"
                  >
                    {question.emoji}
                  </motion.div>
                ))}
              </div>
            </div>

            <span className="text-3xl font-extrabold text-indigo-500">+</span>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500 text-center mb-3">{t.onesLabel}</p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-11 h-11 sm:w-13 sm:h-13 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-2xl sm:text-3xl shadow-xs"
                  >
                    {i < question.count - 10 ? (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.04 }}>
                        {question.emoji}
                      </motion.span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {question.type === 'skipCount' && (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 max-w-3xl">
            {question.seq.map((num, idx) => (
              <motion.div
                key={idx}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: idx * 0.08 }}
                className="flex flex-col items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 min-w-[76px]"
              >
                <div className="flex flex-wrap justify-center gap-0.5 max-w-[68px] text-lg leading-none">
                  {Array.from({ length: question.step }).map((_, j) => (
                    <span key={j}>{question.emoji}</span>
                  ))}
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-mono-num">
                  {num}
                </span>
              </motion.div>
            ))}
            <div className="flex flex-col items-center justify-center bg-indigo-50 border-2 border-dashed border-indigo-400 rounded-2xl px-5 py-4 min-w-[76px]">
              <span className="text-3xl font-extrabold text-indigo-600 font-mono-num">?</span>
            </div>
          </div>
        )}

        {question.type === 'missing' && (
          <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap max-w-2xl">
            {question.seq.map((n, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.06 }}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-extrabold font-mono-num ${
                  n === null
                    ? 'bg-indigo-50 border-2 border-dashed border-indigo-500 text-indigo-600'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                }`}
              >
                {n === null ? '?' : n}
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-xl">
          {question.options.map((opt) => {
            const isWrong = wrongOpt === opt;
            return (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleOptionClick(opt)}
                className={`h-20 sm:h-24 text-3xl sm:text-4xl font-extrabold font-mono-num rounded-2xl border-2 shadow-sm transition-colors cursor-pointer ${
                  isWrong
                    ? 'bg-rose-50 border-rose-400 text-rose-700'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
