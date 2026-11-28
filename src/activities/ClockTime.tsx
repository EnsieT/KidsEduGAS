import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Check, RotateCcw } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Clock Explorer',
    readInst: 'Look at the clock! What time does it show?',
    setInst: (timeStr: string) => `Set the clock hands to ${timeStr}!`,
    addHour: '+1 Hour',
    addHalf: '+30 Min',
    check: 'Check Time',
    reset: 'Reset',
    hourHand: 'Short hand = Hour',
    minHand: 'Long hand = Minutes',
  },
  'hi-IN': {
    title: 'घड़ी सीखें',
    readInst: 'घड़ी देखें! कितना समय हुआ है?',
    setInst: (timeStr: string) => `घड़ी में ${timeStr} बजाएँ!`,
    addHour: '+1 घंटा',
    addHalf: '+30 मिनट',
    check: 'जाँचें',
    reset: 'रीसेट',
    hourHand: 'छोटी सुई = घंटा',
    minHand: 'बड़ी सुई = मिनट',
  },
  'gu-IN': {
    title: 'ઘડિયાળ શીખો',
    readInst: 'ઘડિયાળ જુઓ! કેટલા વાગ્યા છે?',
    setInst: (timeStr: string) => `ઘડિયાળમાં ${timeStr} વગાડો!`,
    addHour: '+1 કલાક',
    addHalf: '+30 મિનિટ',
    check: 'ચકાસો',
    reset: 'રીસેટ',
    hourHand: 'નાનો કાંટો = કલાક',
    minHand: 'મોટો કાંટો = મિનિટ',
  },
};

interface ClockQuestion {
  mode: 'read' | 'set';
  hour: number; // 1..12
  minute: 0 | 30;
  options: string[];
}

const TOTAL_ROUNDS = 6;

function formatTime(h: number, m: 0 | 30): string {
  return `${h}:${m === 0 ? '00' : '30'}`;
}

function createClockQuestion(roundIdx: number): ClockQuestion {
  const mode: 'read' | 'set' = roundIdx < 4 ? 'read' : 'set';
  const hour = Math.floor(Math.random() * 12) + 1;
  const minute: 0 | 30 = roundIdx === 0 ? 0 : Math.random() > 0.4 ? 30 : 0;
  const answer = formatTime(hour, minute);

  const opts = new Set<string>([answer]);
  while (opts.size < 4) {
    const h = Math.floor(Math.random() * 12) + 1;
    const m: 0 | 30 = Math.random() > 0.5 ? 30 : 0;
    opts.add(formatTime(h, m));
  }
  return { mode, hour, minute, options: Array.from(opts).sort(() => Math.random() - 0.5) };
}

function AnalogClock({ hour, minute }: { hour: number; minute: 0 | 30 }) {
  const minuteAngle = minute * 6; // 0 or 180
  const hourAngle = ((hour % 12) + minute / 60) * 30;

  return (
    <svg viewBox="0 0 220 220" className="w-56 h-56 sm:w-64 sm:h-64 drop-shadow-sm">
      <circle cx="110" cy="110" r="102" fill="#ffffff" stroke="#1e293b" strokeWidth="6" />
      <circle cx="110" cy="110" r="94" fill="#f8fafc" />

      {Array.from({ length: 12 }).map((_, idx) => {
        const num = idx + 1;
        const angleRad = ((num * 30 - 90) * Math.PI) / 180;
        const tx = 110 + Math.cos(angleRad) * 74;
        const ty = 110 + Math.sin(angleRad) * 74;
        const tickX1 = 110 + Math.cos(angleRad) * 88;
        const tickY1 = 110 + Math.sin(angleRad) * 88;
        const tickX2 = 110 + Math.cos(angleRad) * 94;
        const tickY2 = 110 + Math.sin(angleRad) * 94;
        return (
          <g key={num}>
            <line x1={tickX1} y1={tickY1} x2={tickX2} y2={tickY2} stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <text
              x={tx}
              y={ty + 6}
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill="#1e293b"
              className="font-mono-num select-none"
            >
              {num}
            </text>
          </g>
        );
      })}

      {/* Minute hand (blue, long) */}
      <g transform={`rotate(${minuteAngle} 110 110)`}>
        <line x1="110" y1="110" x2="110" y2="38" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
      </g>

      {/* Hour hand (rose, short) */}
      <g transform={`rotate(${hourAngle} 110 110)`}>
        <line x1="110" y1="110" x2="110" y2="58" stroke="#e11d48" strokeWidth="8" strokeLinecap="round" />
      </g>

      <circle cx="110" cy="110" r="7" fill="#0f172a" />
    </svg>
  );
}

export default function ClockTime({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [round, setRound] = useState(0);
  const [question, setQuestion] = useState<ClockQuestion>(() => createClockQuestion(0));
  const [userHour, setUserHour] = useState(12);
  const [userMinute, setUserMinute] = useState<0 | 30>(0);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const t = TRANSLATIONS[language];
  const targetStr = formatTime(question.hour, question.minute);
  const instruction = question.mode === 'read' ? t.readInst : t.setInst(targetStr);

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, language, instruction]);

  const advance = () => {
    setLocked(true);
    setWrongOpt(null);
    confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
    playFeedback(true, language);
    if (onScore) onScore(15);

    const nextRound = round + 1;
    setTimeout(() => {
      if (nextRound >= TOTAL_ROUNDS) {
        onComplete();
      } else {
        const nextQ = createClockQuestion(nextRound);
        setRound(nextRound);
        setQuestion(nextQ);
        setUserHour(12);
        setUserMinute(0);
        setLocked(false);
      }
    }, 1200);
  };

  const handleOptionClick = (opt: string) => {
    if (locked) return;
    if (opt === targetStr) {
      advance();
    } else {
      setWrongOpt(opt);
      playFeedback(false, language);
    }
  };

  const addOneHour = () => {
    setUserHour((h) => (h % 12) + 1);
  };

  const addThirtyMin = () => {
    if (userMinute === 0) {
      setUserMinute(30);
    } else {
      setUserMinute(0);
      setUserHour((h) => (h % 12) + 1);
    }
  };

  const checkSetTime = () => {
    if (locked) return;
    if (userHour === question.hour && userMinute === question.minute) {
      advance();
    } else {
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

      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-2">
        <div className="flex items-center gap-6 text-xs sm:text-sm font-semibold text-slate-600">
          <span className="flex items-center gap-2">
            <span className="w-3 h-1.5 bg-rose-600 rounded-full inline-block" />
            {t.hourHand}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-4 h-1 bg-blue-600 rounded-full inline-block" />
            {t.minHand}
          </span>
        </div>

        <AnalogClock
          hour={question.mode === 'read' ? question.hour : userHour}
          minute={question.mode === 'read' ? question.minute : userMinute}
        />

        {question.mode === 'read' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-xl">
            {question.options.map((opt) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleOptionClick(opt)}
                className={`h-16 sm:h-20 rounded-2xl text-2xl sm:text-3xl font-extrabold font-mono-num border-2 shadow-sm transition-colors cursor-pointer ${
                  wrongOpt === opt
                    ? 'bg-rose-50 border-rose-400 text-rose-700'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                {opt}
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 w-full max-w-md">
            <div className="text-3xl sm:text-4xl font-extrabold font-mono-num text-indigo-700 bg-indigo-50 border border-indigo-200 px-8 py-3 rounded-2xl">
              {targetStr}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={addOneHour}
                className="px-5 py-3 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 rounded-xl font-bold text-base cursor-pointer transition-colors"
              >
                {t.addHour}
              </button>
              <button
                onClick={addThirtyMin}
                className="px-5 py-3 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-xl font-bold text-base cursor-pointer transition-colors"
              >
                {t.addHalf}
              </button>
              <button
                onClick={() => {
                  setUserHour(12);
                  setUserMinute(0);
                }}
                className="p-3 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors"
                aria-label={t.reset}
              >
                <RotateCcw size={20} />
              </button>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={checkSetTime}
              className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Check size={22} />
              {t.check}
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
