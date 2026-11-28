import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Trash2, Undo2, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';

type Direction = 'U' | 'D' | 'L' | 'R';

interface Pos {
  r: number;
  c: number;
}

interface Level {
  id: number;
  name: { en: string; hi: string; gu: string };
  gridSize: number;
  start: Pos;
  goal: Pos;
  rocks: Pos[];
  stars: Pos[];
  maxSteps: number;
}

const LEVELS: Level[] = [
  {
    id: 1,
    name: { en: 'First Steps', hi: 'पहला कदम', gu: 'પ્રથમ પગલું' },
    gridSize: 5,
    start: { r: 4, c: 0 },
    goal: { r: 2, c: 3 },
    rocks: [
      { r: 3, c: 0 },
      { r: 2, c: 1 },
      { r: 3, c: 2 },
    ],
    stars: [{ r: 4, c: 2 }],
    maxSteps: 10,
  },
  {
    id: 2,
    name: { en: 'Rock Canyon', hi: 'चट्टान घाटी', gu: 'ખડક ખીણ' },
    gridSize: 5,
    start: { r: 4, c: 0 },
    goal: { r: 0, c: 3 },
    rocks: [
      { r: 3, c: 0 },
      { r: 3, c: 1 },
      { r: 1, c: 1 },
      { r: 2, c: 3 },
      { r: 3, c: 3 },
    ],
    stars: [{ r: 4, c: 2 }],
    maxSteps: 11,
  },
  {
    id: 3,
    name: { en: 'Zig-Zag Garden', hi: 'टेढ़ा-मेढ़ा बगीचा', gu: 'વાંકોચૂંકો બગીચો' },
    gridSize: 5,
    start: { r: 4, c: 4 },
    goal: { r: 0, c: 0 },
    rocks: [
      { r: 3, c: 4 },
      { r: 3, c: 3 },
      { r: 1, c: 2 },
      { r: 1, c: 1 },
      { r: 3, c: 0 },
      { r: 4, c: 0 },
    ],
    stars: [
      { r: 4, c: 2 },
      { r: 2, c: 0 },
    ],
    maxSteps: 12,
  },
  {
    id: 4,
    name: { en: 'The Big U-Turn', hi: 'बड़ा यू-टर्न', gu: 'મોટો યુ-ટર્ન' },
    gridSize: 5,
    start: { r: 0, c: 0 },
    goal: { r: 0, c: 4 },
    rocks: [
      { r: 0, c: 1 },
      { r: 1, c: 1 },
      { r: 0, c: 2 },
      { r: 1, c: 2 },
      { r: 0, c: 3 },
      { r: 3, c: 2 },
    ],
    stars: [
      { r: 2, c: 0 },
      { r: 2, c: 4 },
    ],
    maxSteps: 12,
  },
  {
    id: 5,
    name: { en: 'Master Robot Path', hi: 'मास्टर रोबोट पथ', gu: 'માસ્ટર રોબોટ માર્ગ' },
    gridSize: 5,
    start: { r: 4, c: 0 },
    goal: { r: 0, c: 4 },
    rocks: [
      { r: 4, c: 1 },
      { r: 1, c: 0 },
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 2, c: 3 },
      { r: 4, c: 3 },
      { r: 0, c: 2 },
    ],
    stars: [
      { r: 2, c: 1 },
      { r: 3, c: 4 },
    ],
    maxSteps: 12,
  },
];

const DIR_META: Record<Direction, { symbol: string; color: string; dr: number; dc: number; label: { en: string; hi: string; gu: string } }> = {
  U: { symbol: '↑', color: 'bg-sky-500 border-sky-600', dr: -1, dc: 0, label: { en: 'Up', hi: 'ऊपर', gu: 'ઉપર' } },
  D: { symbol: '↓', color: 'bg-amber-500 border-amber-600', dr: 1, dc: 0, label: { en: 'Down', hi: 'नीचे', gu: 'નીચે' } },
  L: { symbol: '←', color: 'bg-fuchsia-500 border-fuchsia-600', dr: 0, dc: -1, label: { en: 'Left', hi: 'बाएँ', gu: 'ડાબે' } },
  R: { symbol: '→', color: 'bg-emerald-500 border-emerald-600', dr: 0, dc: 1, label: { en: 'Right', hi: 'दाएँ', gu: 'જમણે' } },
};

const posKey = (p: Pos) => `${p.r},${p.c}`;

export default function CodeRobot({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx];

  const [queue, setQueue] = useState<Direction[]>([]);
  const [robotPos, setRobotPos] = useState<Pos>(level.start);
  const [collectedStars, setCollectedStars] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'error' | 'success'>('info');
  const [crashed, setCrashed] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setQueue([]);
    setRobotPos(level.start);
    setCollectedStars([]);
    setIsRunning(false);
    setActiveStep(null);
    setStatusMsg(null);
    setCrashed(false);
    return clearTimers;
  }, [levelIdx]);

  const instruction =
    language === 'en-IN'
      ? 'Build a code program with arrows to guide Robo to the battery!'
      : language === 'hi-IN'
        ? 'रोबो को बैटरी तक पहुँचाने के लिए तीर के कोड जोड़ें और चलाएँ!'
        : 'રોબોને બેટરી સુધી પહોંચાડવા તીરના કોડ ઉમેરો અને ચલાવો!';

  const addCommand = (dir: Direction) => {
    if (isRunning || queue.length >= level.maxSteps) return;
    playSfx('pop');
    setQueue((prev) => [...prev, dir]);
    setStatusMsg(null);
  };

  const removeCommandAt = (idx: number) => {
    if (isRunning) return;
    playSfx('pop');
    setQueue((prev) => prev.filter((_, i) => i !== idx));
  };

  const undoCommand = () => {
    if (isRunning || queue.length === 0) return;
    playSfx('pop');
    setQueue((prev) => prev.slice(0, -1));
  };

  const clearQueue = () => {
    if (isRunning) return;
    playSfx('pop');
    setQueue([]);
    setRobotPos(level.start);
    setCollectedStars([]);
    setStatusMsg(null);
    setCrashed(false);
  };

  const resetRobotOnly = () => {
    clearTimers();
    setIsRunning(false);
    setActiveStep(null);
    setRobotPos(level.start);
    setCollectedStars([]);
    setCrashed(false);
  };

  const runProgram = () => {
    if (isRunning || queue.length === 0) return;
    clearTimers();
    setIsRunning(true);
    setRobotPos(level.start);
    setCollectedStars([]);
    setCrashed(false);
    setStatusMsg(null);

    let currR = level.start.r;
    let currC = level.start.c;
    const picked = new Set<string>();
    const rockSet = new Set(level.rocks.map(posKey));
    const starSet = new Set(level.stars.map(posKey));

    let failedAt: { step: number; reason: 'wall' | 'rock' } | null = null;
    let reachedGoalAt: number | null = null;

    const steps: { pos: Pos; starKey?: string; stepIdx: number }[] = [];

    for (let i = 0; i < queue.length; i++) {
      const d = DIR_META[queue[i]];
      const nr = currR + d.dr;
      const nc = currC + d.dc;

      if (nr < 0 || nr >= level.gridSize || nc < 0 || nc >= level.gridSize) {
        failedAt = { step: i, reason: 'wall' };
        break;
      }
      if (rockSet.has(`${nr},${nc}`)) {
        failedAt = { step: i, reason: 'rock' };
        break;
      }

      currR = nr;
      currC = nc;
      const key = `${currR},${currC}`;
      const gotStar = starSet.has(key) && !picked.has(key) ? key : undefined;
      if (gotStar) picked.add(gotStar);

      steps.push({ pos: { r: currR, c: currC }, starKey: gotStar, stepIdx: i });

      if (currR === level.goal.r && currC === level.goal.c) {
        reachedGoalAt = i;
        break;
      }
    }

    const stepDelay = 340;

    steps.forEach((st, idx) => {
      const t = window.setTimeout(() => {
        setActiveStep(st.stepIdx);
        setRobotPos(st.pos);
        if (st.starKey) {
          playSfx('coin');
          setCollectedStars((prev) => [...prev, st.starKey!]);
        } else {
          playSfx('step');
        }
      }, idx * stepDelay);
      timersRef.current.push(t);
    });

    const endTime = steps.length * stepDelay + 120;

    if (reachedGoalAt !== null) {
      const t = window.setTimeout(() => {
        setActiveStep(null);
        setIsRunning(false);
        setStatusTone('success');
        const bonusStars = picked.size;
        const points = 15 + bonusStars * 5;
        onScore?.(points);
        playFeedback(true, language);
        import('canvas-confetti').then((confetti) => {
          confetti.default({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        });
        setStatusMsg(
          language === 'en-IN'
            ? `Battery charged! +${points} stars!`
            : language === 'hi-IN'
              ? `बैटरी चार्ज हो गई! +${points} सितारे!`
              : `બેટરી ચાર્જ થઈ! +${points} સ્ટાર્સ!`
        );

        const nextTimer = window.setTimeout(() => {
          if (levelIdx + 1 < LEVELS.length) {
            setLevelIdx((prev) => prev + 1);
          } else {
            onComplete();
          }
        }, 1450);
        timersRef.current.push(nextTimer);
      }, endTime);
      timersRef.current.push(t);
    } else if (failedAt !== null) {
      const failStepNum = failedAt.step + 1;
      const reason = failedAt.reason;
      const t = window.setTimeout(() => {
        setActiveStep(failedAt!.step);
        setCrashed(true);
        playSfx('wrong');
        setStatusTone('error');
        const msg =
          reason === 'rock'
            ? language === 'en-IN'
              ? `Oops! Hit a rock on step ${failStepNum}. Fix your code and run again!`
              : language === 'hi-IN'
                ? `अरे! कदम ${failStepNum} पर चट्टान आ गई। कोड बदलकर फिर चलाएँ!`
                : `અરે! પગલું ${failStepNum} પર પથ્થર આવ્યો. કોડ સુધારીને ફરી ચલાવો!`
            : language === 'en-IN'
              ? `Oops! Reached the edge on step ${failStepNum}. Edit your code and try again!`
              : language === 'hi-IN'
                ? `अरे! कदम ${failStepNum} पर सीमा आ गई। कोड सुधारें!`
                : `અરે! પગલું ${failStepNum} પર કિનારી આવી. કોડ સુધારો!`;
        setStatusMsg(msg);
        playAudio(msg, language);

        const resetT = window.setTimeout(() => {
          setIsRunning(false);
          setActiveStep(null);
          setRobotPos(level.start);
          setCollectedStars([]);
          setCrashed(false);
        }, 1250);
        timersRef.current.push(resetT);
      }, endTime);
      timersRef.current.push(t);
    } else {
      const t = window.setTimeout(() => {
        playSfx('wrong');
        setStatusTone('error');
        const msg =
          language === 'en-IN'
            ? 'Almost there! Robo stopped early — add a few more arrows!'
            : language === 'hi-IN'
              ? 'लगभग पहुँच गए! रोबो जल्दी रुक गया — थोड़े और तीर जोड़ें!'
              : 'લગભગ પહોંચી ગયા! રોબો વહેલો અટક્યો — થોડા વધુ તીર ઉમેરો!';
        setStatusMsg(msg);
        playAudio(msg, language);

        const resetT = window.setTimeout(() => {
          setIsRunning(false);
          setActiveStep(null);
          setRobotPos(level.start);
          setCollectedStars([]);
        }, 1200);
        timersRef.current.push(resetT);
      }, endTime);
      timersRef.current.push(t);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <ActivityHeader
        title={
          language === 'en-IN'
            ? 'Code the Robot'
            : language === 'hi-IN'
              ? 'रोबोट कोडिंग'
              : 'રોબોટ કોડિંગ'
        }
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={{ current: levelIdx + 1, total: LEVELS.length }}
      />

      {/* Level selector strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          {LEVELS.map((lvl, idx) => (
            <button
              key={lvl.id}
              onClick={() => !isRunning && setLevelIdx(idx)}
              disabled={isRunning}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                idx === levelIdx
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              L{lvl.id} · {language === 'en-IN' ? lvl.name.en : language === 'hi-IN' ? lvl.name.hi : lvl.name.gu}
            </button>
          ))}
        </div>
        <span className="text-xs font-bold text-slate-500 font-mono-num">
          {queue.length} / {level.maxSteps} {language === 'en-IN' ? 'steps' : language === 'hi-IN' ? 'कदम' : 'પગલાં'}
        </span>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
        {/* Left: 5x5 Robot Grid */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[360px] aspect-square bg-gradient-to-br from-sky-100 via-indigo-50 to-emerald-100 p-3 rounded-3xl border-2 border-indigo-200 shadow-sm grid grid-cols-5 gap-2">
            {Array.from({ length: level.gridSize * level.gridSize }).map((_, idx) => {
              const r = Math.floor(idx / level.gridSize);
              const c = idx % level.gridSize;
              const key = `${r},${c}`;
              const isRobot = robotPos.r === r && robotPos.c === c;
              const isGoal = level.goal.r === r && level.goal.c === c;
              const isRock = level.rocks.some((p) => p.r === r && p.c === c);
              const isStar = level.stars.some((p) => p.r === r && p.c === c) && !collectedStars.includes(key);
              const isStart = level.start.r === r && level.start.c === c;

              return (
                <div
                  key={key}
                  className={`relative rounded-xl flex items-center justify-center text-3xl sm:text-4xl border-2 select-none transition-colors ${
                    isRock
                      ? 'bg-slate-200/90 border-slate-300'
                      : isGoal
                        ? 'bg-emerald-100 border-emerald-400'
                        : isStart
                          ? 'bg-indigo-100/70 border-indigo-200'
                          : 'bg-white/95 border-white shadow-2xs'
                  }`}
                >
                  {isRock && <span aria-label="Rock obstacle">🪨</span>}
                  {isGoal && !isRobot && <span aria-label="Battery goal">🔋</span>}
                  {isStar && !isRobot && <span className="text-2xl sm:text-3xl" aria-label="Bonus star">⭐</span>}
                  {isRobot && (
                    <motion.span
                      layoutId="robo-sprite"
                      animate={crashed ? { x: [-6, 6, -5, 5, 0] } : { scale: [1, 1.08, 1] }}
                      transition={{ duration: 0.28 }}
                      className="z-10 drop-shadow-xs"
                      aria-label="Robot"
                    >
                      {crashed ? '😵' : '🤖'}
                    </motion.span>
                  )}
                </div>
              );
            })}
          </div>

          {statusMsg && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 w-full max-w-[360px] px-4 py-3 rounded-2xl text-sm font-bold text-center border-2 ${
                statusTone === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {statusMsg}
            </motion.div>
          )}
        </div>

        {/* Right: Code Blocks & Controls */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Program Queue */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-extrabold text-slate-800">
                {language === 'en-IN' ? 'Your Code Program' : language === 'hi-IN' ? 'आपका कोड प्रोग्राम' : 'તમારો કોડ પ્રોગ્રામ'}
              </h3>
              <span className="text-xs font-medium text-slate-500">
                {language === 'en-IN' ? 'Tap a block to remove' : language === 'hi-IN' ? 'हटाने के लिए ब्लॉक दबाएँ' : 'દૂર કરવા બ્લોક દબાવો'}
              </span>
            </div>

            <div className="min-h-[88px] flex flex-wrap gap-2 items-center">
              {queue.length === 0 ? (
                <p className="text-sm font-medium text-slate-400 w-full text-center py-4">
                  {language === 'en-IN'
                    ? 'Tap the arrow buttons below to add commands!'
                    : language === 'hi-IN'
                      ? 'कमांड जोड़ने के लिए नीचे तीर बटन दबाएँ!'
                      : 'કમાન્ડ ઉમેરવા નીચેના તીર બટનો દબાવો!'}
                </p>
              ) : (
                queue.map((dir, idx) => {
                  const meta = DIR_META[dir];
                  const isActive = activeStep === idx;
                  return (
                    <button
                      key={`${dir}-${idx}`}
                      onClick={() => removeCommandAt(idx)}
                      disabled={isRunning}
                      className={`h-11 px-3 rounded-xl text-white font-extrabold text-base border-b-4 flex items-center gap-1.5 transition-all cursor-pointer ${
                        meta.color
                      } ${isActive ? 'ring-4 ring-amber-300 scale-110' : 'hover:opacity-90'}`}
                    >
                      <span className="text-[11px] font-mono-num opacity-80">{idx + 1}</span>
                      <span>{meta.symbol}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Direction Palette */}
          <div className="grid grid-cols-4 gap-2.5">
            {(
              [
                { dir: 'U' as Direction, Icon: ArrowUp },
                { dir: 'D' as Direction, Icon: ArrowDown },
                { dir: 'L' as Direction, Icon: ArrowLeft },
                { dir: 'R' as Direction, Icon: ArrowRight },
              ]
            ).map(({ dir, Icon }) => {
              const meta = DIR_META[dir];
              return (
                <button
                  key={dir}
                  onClick={() => addCommand(dir)}
                  disabled={isRunning || queue.length >= level.maxSteps}
                  className={`py-3.5 px-2 rounded-2xl text-white font-extrabold border-b-4 flex flex-col items-center justify-center gap-1 shadow-xs active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-45 ${meta.color}`}
                >
                  <Icon size={24} strokeWidth={3} />
                  <span className="text-xs">
                    {language === 'en-IN' ? meta.label.en : language === 'hi-IN' ? meta.label.hi : meta.label.gu}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={runProgram}
              disabled={isRunning || queue.length === 0}
              className="flex-1 min-w-[160px] py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white rounded-2xl font-extrabold text-base shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Play size={20} className="fill-white" />
              {language === 'en-IN' ? 'Run Program' : language === 'hi-IN' ? 'कोड चलाएँ' : 'પ્રોગ્રામ ચલાવો'}
            </button>
            <button
              onClick={undoCommand}
              disabled={isRunning || queue.length === 0}
              className="py-3.5 px-4 bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              aria-label="Undo last step"
            >
              <Undo2 size={18} />
              <span className="hidden sm:inline">{language === 'en-IN' ? 'Undo' : language === 'hi-IN' ? 'वापस' : 'પૂર્વવત્'}</span>
            </button>
            <button
              onClick={clearQueue}
              disabled={isRunning || queue.length === 0}
              className="py-3.5 px-4 bg-rose-50 hover:bg-rose-100 disabled:opacity-45 text-rose-700 border border-rose-200 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              aria-label="Clear all steps"
            >
              <Trash2 size={18} />
              <span className="hidden sm:inline">{language === 'en-IN' ? 'Clear' : language === 'hi-IN' ? 'साफ़' : 'સાફ'}</span>
            </button>
            {isRunning && (
              <button
                onClick={resetRobotOnly}
                className="py-3.5 px-4 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
