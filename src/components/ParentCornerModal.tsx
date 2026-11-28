import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { X, Lock, BarChart3, RotateCcw } from 'lucide-react';
import { ActivityStat, StreakData } from '../lib/progress';
import { Language } from '../types';
import { playSfx } from '../lib/audio';

interface ActivityMeta {
  id: string;
  category: string;
  en: string;
  emoji: string;
}

interface ParentCornerModalProps {
  language: Language;
  activities: ActivityMeta[];
  stats: Record<string, ActivityStat>;
  score: number;
  streak: StreakData;
  onResetProgress: () => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, { name: string; color: string }> = {
  math: { name: 'Math & Time', color: 'bg-blue-500' },
  reading: { name: 'Reading & Writing', color: 'bg-fuchsia-500' },
  discovery: { name: 'Science & Discovery', color: 'bg-emerald-500' },
  logic: { name: 'Logic & Puzzles', color: 'bg-orange-500' },
  creative: { name: 'Creative Studio', color: 'bg-violet-500' },
};

export function ParentCornerModal({
  activities,
  stats,
  score,
  streak,
  onResetProgress,
  onClose,
}: ParentCornerModalProps) {
  const [gate] = useState(() => {
    const a = Math.floor(Math.random() * 5) + 4; // 4..8
    const b = Math.floor(Math.random() * 5) + 3; // 3..7
    return { a, b, answer: a * b };
  });
  const [input, setInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [gateError, setGateError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (parseInt(input.trim(), 10) === gate.answer) {
      playSfx('pop');
      setUnlocked(true);
      setGateError(false);
    } else {
      playSfx('wrong');
      setGateError(true);
    }
  };

  const categoryBreakdown = Object.entries(CATEGORY_LABELS).map(([catId, info]) => {
    const catActivities = activities.filter((a) => a.category === catId);
    const completions = catActivities.reduce((sum, a) => sum + (stats[a.id]?.completions || 0), 0);
    const stars = catActivities.reduce((sum, a) => sum + (stats[a.id]?.starsEarned || 0), 0);
    const explored = catActivities.filter((a) => (stats[a.id]?.completions || 0) > 0).length;
    return { catId, ...info, completions, stars, explored, total: catActivities.length };
  });

  const totalCompletions = categoryBreakdown.reduce((s, c) => s + c.completions, 0);
  const sortedByPractice = [...categoryBreakdown].sort((a, b) => b.completions - a.completions);
  const strongest = sortedByPractice[0];
  const needsFocus = [...categoryBreakdown].sort((a, b) => a.completions - b.completions)[0];

  const recentActivities = Object.entries(stats)
    .filter(([, st]) => st.completions > 0)
    .sort((a, b) => (b[1].lastPlayed || '').localeCompare(a[1].lastPlayed || ''))
    .slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 12 }}
        className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center">
              {unlocked ? <BarChart3 size={20} /> : <Lock size={20} />}
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Parent Progress Corner</h2>
              <p className="text-xs font-medium text-slate-500">Ages 5–6 Learning Insights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer"
            aria-label="Close parent corner"
          >
            <X size={20} />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center max-w-sm mx-auto">
            <p className="text-sm font-semibold text-slate-600 mb-3">
              Grown-up check: Solve to open the progress report
            </p>
            <div className="text-3xl font-extrabold font-mono-num text-slate-900 mb-4">
              {gate.a} × {gate.b} = ?
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setGateError(false);
              }}
              placeholder="Enter answer"
              className="w-full px-4 py-3 bg-white border-2 border-slate-200 focus:border-indigo-500 outline-none rounded-xl text-center text-xl font-extrabold font-mono-num mb-3"
              autoFocus
            />
            {gateError && (
              <p className="text-xs font-bold text-rose-600 mb-3">That’s not right — try again.</p>
            )}
            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-base cursor-pointer"
            >
              Unlock Report
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-semibold text-slate-500">Sessions Finished</div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">{totalCompletions}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-semibold text-slate-500">Current Streak</div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">{streak.count} days</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-semibold text-slate-500">Star Bank</div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">★ {score}</div>
              </div>
            </div>

            {/* Strengths & Suggested Focus */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-emerald-700">Strongest Area</div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {totalCompletions > 0 ? strongest.name : 'Play a game to track'}
                </div>
                {totalCompletions > 0 && (
                  <p className="text-xs text-slate-600 mt-1">
                    {strongest.completions} completed · {strongest.explored}/{strongest.total} games tried
                  </p>
                )}
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-amber-800">Recommended Next Focus</div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">{needsFocus.name}</div>
                <p className="text-xs text-slate-600 mt-1">
                  {needsFocus.explored}/{needsFocus.total} activities explored so far
                </p>
              </div>
            </div>

            {/* Category Progress Bars */}
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">Progress by Curriculum Area</h3>
              <div className="flex flex-col gap-3">
                {categoryBreakdown.map((cat) => {
                  const pct = Math.round((cat.explored / Math.max(1, cat.total)) * 100);
                  return (
                    <div key={cat.catId}>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>{cat.name}</span>
                        <span className="font-mono-num text-slate-500">
                          {cat.explored}/{cat.total} games · {cat.completions} sessions · ★ {cat.stars}
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${cat.color}`}
                          style={{ width: `${Math.max(pct, cat.completions > 0 ? 12 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            {recentActivities.length > 0 && (
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 mb-2">Recently Mastered</h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  {recentActivities.map(([id, st]) => {
                    const meta = activities.find((a) => a.id === id);
                    if (!meta) return null;
                    return (
                      <div key={id} className="flex items-center justify-between px-4 py-2.5 bg-white text-sm">
                        <span className="font-bold text-slate-800 flex items-center gap-2">
                          <span>{meta.emoji}</span>
                          {meta.en}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 font-mono-num">
                          {st.completions}× done · ★ {st.starsEarned}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reset Progress */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  Reset All Progress
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-rose-700">Clear stars, stickers & stats?</span>
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
