import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Lightbulb } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Math Lab',
    addInst: 'Add the numbers together!',
    subInst: 'Subtract to find how many are left!',
    missInst: 'Find the missing number to make the equation true!',
    showHint: 'Show Counters',
    hideHint: 'Hide Counters',
    modes: { mixed: 'Mix (All)', add: 'Addition', sub: 'Subtraction' },
  },
  'hi-IN': {
    title: 'गणित लैब',
    addInst: 'संख्याओं को जोड़ें!',
    subInst: 'घटाकर पता करें कितने बचे!',
    missInst: 'सही समीकरण के लिए गायब संख्या खोजें!',
    showHint: 'बिंदु दिखाएँ',
    hideHint: 'बिंदु छिपाएँ',
    modes: { mixed: 'मिश्रित', add: 'जोड़ (+)', sub: 'घटाव (−)' },
  },
  'gu-IN': {
    title: 'ગણિત લેબ',
    addInst: 'સંખ્યાઓનો સરવાળો કરો!',
    subInst: 'બાદબાકી કરીને જવાબ શોધો!',
    missInst: 'ખૂટતી સંખ્યા શોધો!',
    showHint: 'ટપકાં બતાવો',
    hideHint: 'ટપકાં છુપાવો',
    modes: { mixed: 'મિશ્ર', add: 'સરવાળો (+)', sub: 'બાદબાકી (−)' },
  },
};

type Mode = 'mixed' | 'add' | 'sub';

interface Problem {
  kind: 'add' | 'sub' | 'missing';
  a: number;
  b: number;
  result: number;
  answer: number;
  options: number[];
}

const TOTAL_ROUNDS = 6;

function makeOptions(answer: number): number[] {
  const opts = new Set<number>([answer]);
  for (const d of [-2, -1, 1, 2, 3, -3].sort(() => Math.random() - 0.5)) {
    if (opts.size >= 4) break;
    if (answer + d >= 0 && answer + d <= 20) opts.add(answer + d);
  }
  while (opts.size < 4) {
    opts.add(Math.floor(Math.random() * 20) + 1);
  }
  return Array.from(opts).sort(() => Math.random() - 0.5);
}

function generateProblem(mode: Mode, roundIdx: number): Problem {
  let kind: 'add' | 'sub' | 'missing' = 'add';
  if (mode === 'add') {
    kind = roundIdx >= 4 ? 'missing' : 'add';
  } else if (mode === 'sub') {
    kind = 'sub';
  } else {
    if (roundIdx === 0 || roundIdx === 1) kind = 'add';
    else if (roundIdx === 2 || roundIdx === 3) kind = 'sub';
    else kind = 'missing';
  }

  if (kind === 'add') {
    const a = Math.floor(Math.random() * 10) + 3; // 3..12
    const b = Math.floor(Math.random() * Math.min(8, 20 - a)) + 2; // sum <= 20
    const result = a + b;
    return { kind, a, b, result, answer: result, options: makeOptions(result) };
  }

  if (kind === 'sub') {
    const a = Math.floor(Math.random() * 11) + 8; // 8..18
    const b = Math.floor(Math.random() * (a - 2)) + 2; // 2..a-1
    const result = a - b;
    return { kind, a, b, result, answer: result, options: makeOptions(result) };
  }

  // Missing addend: a + ? = result
  const a = Math.floor(Math.random() * 8) + 3; // 3..10
  const b = Math.floor(Math.random() * 8) + 2; // 2..9
  const result = a + b;
  return { kind: 'missing', a, b, result, answer: b, options: makeOptions(b) };
}

export default function MathActivity({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<Mode>('mixed');
  const [round, setRound] = useState(0);
  const [problem, setProblem] = useState<Problem>(() => generateProblem('mixed', 0));
  const [showHint, setShowHint] = useState(false);
  const [locked, setLocked] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const t = TRANSLATIONS[language];

  const instruction =
    problem.kind === 'add' ? t.addInst : problem.kind === 'sub' ? t.subInst : t.missInst;

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, mode, language, instruction]);

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setRound(0);
    setProblem(generateProblem(nextMode, 0));
    setShowHint(false);
    setWrongOpt(null);
    setLocked(false);
  };

  const handleOptionClick = (opt: number) => {
    if (locked) return;
    if (opt === problem.answer) {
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
          setProblem(generateProblem(mode, nextRound));
          setShowHint(false);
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

      <div className="flex justify-center mb-4">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['mixed', 'add', 'sub'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 sm:gap-6 text-5xl sm:text-7xl font-extrabold font-mono-num text-slate-900 bg-slate-50 px-6 sm:px-12 py-6 rounded-3xl border border-slate-200 shadow-xs">
            <span>{problem.a}</span>
            <span className="text-indigo-600">{problem.kind === 'sub' ? '−' : '+'}</span>
            <span className={problem.kind === 'missing' ? 'text-indigo-600 border-b-4 border-indigo-400 px-2' : ''}>
              {problem.kind === 'missing' ? '?' : problem.b}
            </span>
            <span className="text-slate-400">=</span>
            <span className={problem.kind !== 'missing' ? 'text-indigo-600 border-b-4 border-indigo-400 px-2' : ''}>
              {problem.kind === 'missing' ? problem.result : '?'}
            </span>
          </div>

          <button
            onClick={() => setShowHint((h) => !h)}
            className="flex items-center gap-2 text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <Lightbulb size={16} />
            {showHint ? t.hideHint : t.showHint}
          </button>

          {showHint && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center justify-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 max-w-xl"
            >
              {problem.kind === 'add' && (
                <>
                  <div className="flex flex-wrap gap-1.5 max-w-[180px] justify-center">
                    {Array.from({ length: problem.a }).map((_, i) => (
                      <span key={i} className="w-4 h-4 rounded-full bg-indigo-500" />
                    ))}
                  </div>
                  <span className="font-bold text-slate-400 text-xl">+</span>
                  <div className="flex flex-wrap gap-1.5 max-w-[180px] justify-center">
                    {Array.from({ length: problem.b }).map((_, i) => (
                      <span key={i} className="w-4 h-4 rounded-full bg-emerald-500" />
                    ))}
                  </div>
                </>
              )}
              {problem.kind === 'sub' && (
                <div className="flex flex-wrap gap-2 max-w-md justify-center">
                  {Array.from({ length: problem.a }).map((_, i) => {
                    const crossed = i >= problem.a - problem.b;
                    return (
                      <span
                        key={i}
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                          crossed ? 'bg-rose-100 text-rose-600 border border-rose-300' : 'bg-indigo-500'
                        }`}
                      >
                        {crossed ? '×' : ''}
                      </span>
                    );
                  })}
                </div>
              )}
              {problem.kind === 'missing' && (
                <div className="flex flex-wrap gap-2 max-w-md justify-center">
                  {Array.from({ length: problem.result }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-5 h-5 rounded-full ${
                        i < problem.a ? 'bg-indigo-500' : 'border-2 border-dashed border-amber-500 bg-amber-50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 w-full max-w-xl">
          {problem.options.map((opt) => {
            const isWrong = wrongOpt === opt;
            return (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleOptionClick(opt)}
                className={`h-20 sm:h-24 rounded-2xl text-3xl sm:text-4xl font-extrabold font-mono-num border-2 shadow-sm transition-colors cursor-pointer ${
                  isWrong
                    ? 'bg-rose-50 border-rose-400 text-rose-700'
                    : 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700'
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
