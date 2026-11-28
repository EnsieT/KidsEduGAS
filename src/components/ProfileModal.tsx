import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Trophy, Flame, Star, Check } from 'lucide-react';
import { AVATAR_OPTIONS, ExplorerProfile, ActivityStat, StreakData } from '../lib/progress';
import { Language } from '../types';
import { playSfx } from '../lib/audio';

interface ProfileModalProps {
  language: Language;
  profile: ExplorerProfile;
  score: number;
  streak: StreakData;
  stats: Record<string, ActivityStat>;
  unlockedStickerCount: number;
  onSave: (profile: ExplorerProfile) => void;
  onClose: () => void;
}

export function ProfileModal({
  language,
  profile,
  score,
  streak,
  stats,
  unlockedStickerCount,
  onSave,
  onClose,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);

  const totalCompletions = Object.values(stats).reduce((sum, s) => sum + s.completions, 0);
  const uniquePlayed = Object.values(stats).filter((s) => s.completions > 0).length;

  const trophies = [
    { id: 'first', emoji: '🌟', title: 'First Mission', desc: 'Finish 1 activity', unlocked: totalCompletions >= 1 },
    { id: 'five', emoji: '🚀', title: 'Rising Explorer', desc: 'Finish 5 activities', unlocked: totalCompletions >= 5 },
    { id: 'curious', emoji: '🧭', title: 'Curious Mind', desc: 'Try 5 different games', unlocked: uniquePlayed >= 5 },
    { id: 'streak', emoji: '🔥', title: '3-Day Streak', desc: 'Play 3 days in a row', unlocked: streak.count >= 3 },
    { id: 'stars', emoji: '👑', title: 'Star Champion', desc: 'Earn 100+ stars', unlocked: score >= 100 },
    { id: 'stickers', emoji: '🎨', title: 'Sticker Collector', desc: 'Unlock 3 stickers', unlocked: unlockedStickerCount >= 3 },
  ];

  const handleSave = () => {
    playSfx('correct');
    onSave({ name: name.trim() || 'Explorer', avatar });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 12 }}
        className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {language === 'en-IN' ? 'Explorer Profile' : language === 'hi-IN' ? 'मेरी प्रोफ़ाइल' : 'મારી પ્રોફાઇલ'}
          </h2>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer"
            aria-label="Close profile"
          >
            <X size={20} />
          </button>
        </div>

        {/* Avatar & Name */}
        <div className="bg-gradient-to-r from-indigo-50 via-white to-sky-50 border border-indigo-100 rounded-2xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-indigo-600 text-white text-5xl flex items-center justify-center shadow-sm shrink-0">
              {avatar}
            </div>
            <div className="flex-1 w-full">
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {language === 'en-IN' ? 'Your Explorer Name' : language === 'hi-IN' ? 'आपका नाम' : 'તમારું નામ'}
              </label>
              <input
                type="text"
                maxLength={18}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 focus:border-indigo-500 outline-none rounded-xl font-bold text-lg text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {AVATAR_OPTIONS.map((av) => (
              <button
                key={av}
                onClick={() => {
                  playSfx('pop');
                  setAvatar(av);
                }}
                className={`h-12 rounded-xl text-2xl flex items-center justify-center border-2 transition-all cursor-pointer ${
                  avatar === av
                    ? 'bg-indigo-100 border-indigo-500 scale-105'
                    : 'bg-white border-slate-200 hover:border-indigo-300'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-600 mb-1">
              <Star size={16} className="fill-amber-500" />
              <span className="text-xs font-bold">Stars</span>
            </div>
            <div className="text-2xl font-extrabold font-mono-num text-slate-900">{score}</div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-orange-600 mb-1">
              <Flame size={16} />
              <span className="text-xs font-bold">Day Streak</span>
            </div>
            <div className="text-2xl font-extrabold font-mono-num text-slate-900">{streak.count}</div>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
              <Trophy size={16} />
              <span className="text-xs font-bold">Completed</span>
            </div>
            <div className="text-2xl font-extrabold font-mono-num text-slate-900">{totalCompletions}</div>
          </div>
        </div>

        {/* Trophy Shelf */}
        <div className="mb-6">
          <h3 className="text-base font-extrabold text-slate-900 mb-3">
            {language === 'en-IN' ? 'Trophy Shelf' : language === 'hi-IN' ? 'ट्रॉफी शेल्फ़' : 'ટ્રોફી શેલ્ફ'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {trophies.map((tr) => (
              <div
                key={tr.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                  tr.unlocked
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <span className={`text-3xl ${!tr.unlocked ? 'grayscale' : ''}`}>{tr.emoji}</span>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 truncate">{tr.title}</div>
                  <div className="text-xs font-medium text-slate-500">{tr.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Check size={18} />
            {language === 'en-IN' ? 'Save Profile' : language === 'hi-IN' ? 'सेव करें' : 'સાચવો'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
