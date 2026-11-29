import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Trophy, Flame, Star, Check, Award, Lock, ChevronRight } from 'lucide-react';
import { AVATAR_OPTIONS, ExplorerProfile, ActivityStat, StreakData } from '../lib/progress';
import { Language } from '../types';
import { playSfx } from '../lib/audio';

interface ActivityCategoryRef {
  id: string;
  category: string;
}

interface ProfileModalProps {
  language: Language;
  profile: ExplorerProfile;
  score: number;
  streak: StreakData;
  stats: Record<string, ActivityStat>;
  activities: ActivityCategoryRef[];
  unlockedStickerCount: number;
  onSave: (profile: ExplorerProfile) => void;
  onClose: () => void;
}

type BadgeShape = 'shield' | 'sunburst' | 'hex' | 'medal' | 'diamond' | 'compass';

interface DigitalBadge {
  id: string;
  shape: BadgeShape;
  emoji: string;
  gradientFrom: string;
  gradientTo: string;
  ringColor: string;
  cardTint: string;
  title: { en: string; hi: string; gu: string };
  desc: { en: string; hi: string; gu: string };
  current: number;
  target: number;
  unit: { en: string; hi: string; gu: string };
}

function BadgeEmblem({
  shape,
  emoji,
  gradientFrom,
  gradientTo,
  unlocked,
  id,
}: {
  shape: BadgeShape;
  emoji: string;
  gradientFrom: string;
  gradientTo: string;
  unlocked: boolean;
  id: string;
}) {
  const gradId = `badge-grad-${id}`;
  const fill = unlocked ? `url(#${gradId})` : '#e2e8f0';
  const stroke = unlocked ? '#ffffff' : '#cbd5e1';

  return (
    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-sm ${!unlocked ? 'opacity-70' : ''}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradientFrom} />
            <stop offset="100%" stopColor={gradientTo} />
          </linearGradient>
        </defs>

        {shape === 'shield' && (
          <path
            d="M50 6 L88 20 L84 56 C82 74 68 87 50 95 C32 87 18 74 16 56 L12 20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {shape === 'hex' && (
          <polygon
            points="50,5 90,27 90,73 50,95 10,73 10,27"
            fill={fill}
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {shape === 'diamond' && (
          <polygon
            points="50,5 94,50 50,95 6,50"
            fill={fill}
            stroke={stroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {shape === 'sunburst' && (
          <polygon
            points="50,4 61,17 78,12 81,29 96,38 87,53 94,69 78,76 74,92 58,87 50,98 42,87 26,92 22,76 6,69 13,53 4,38 19,29 22,12 39,17"
            fill={fill}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}

        {shape === 'medal' && (
          <>
            <path d="M34 62 L24 94 L42 84 L48 94 L50 72 Z" fill={unlocked ? gradientTo : '#cbd5e1'} />
            <path d="M66 62 L76 94 L58 84 L52 94 L50 72 Z" fill={unlocked ? gradientFrom : '#cbd5e1'} />
            <circle cx="50" cy="44" r="34" fill={fill} stroke={stroke} strokeWidth="4" />
            <circle cx="50" cy="44" r="26" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeDasharray="4 4" />
          </>
        )}

        {shape === 'compass' && (
          <>
            <circle cx="50" cy="50" r="42" fill={fill} stroke={stroke} strokeWidth="4" />
            <polygon
              points="50,11 58,42 89,50 58,58 50,89 42,58 11,50 42,42"
              fill="rgba(255,255,255,0.28)"
            />
          </>
        )}
      </svg>

      <span
        className={`absolute text-3xl select-none transition-transform ${
          shape === 'medal' ? '-translate-y-1.5' : ''
        } ${!unlocked ? 'grayscale opacity-45' : ''}`}
      >
        {emoji}
      </span>

      {!unlocked && (
        <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-slate-700 text-white flex items-center justify-center border-2 border-white">
          <Lock size={11} />
        </span>
      )}
    </div>
  );
}

const ALL_SUBJECTS = ['math', 'reading', 'discovery', 'logic', 'creative'] as const;

export function ProfileModal({
  language,
  profile,
  score,
  streak,
  stats,
  activities,
  unlockedStickerCount,
  onSave,
  onClose,
}: ProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'badges'>('profile');
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [highlightedBadge, setHighlightedBadge] = useState<string | null>(null);

  const totalCompletions = Object.values(stats).reduce((sum, s) => sum + s.completions, 0);
  const trackedStars = Object.values(stats).reduce((sum, s) => sum + s.starsEarned, 0);
  const totalStarsEarned = Math.max(score, trackedStars);

  const completionsBySubject = (cat: string) =>
    activities
      .filter((a) => a.category === cat)
      .reduce((sum, a) => sum + (stats[a.id]?.completions || 0), 0);

  const masteredSubjectsCount = ALL_SUBJECTS.filter((cat) => completionsBySubject(cat) > 0).length;
  const mathSessions = completionsBySubject('math');
  const readingSessions = completionsBySubject('reading');
  const logicSessions = completionsBySubject('logic');
  const creativeSessions = completionsBySubject('creative');

  const badges: DigitalBadge[] = [
    {
      id: 'first-mission',
      shape: 'medal',
      emoji: '🌟',
      gradientFrom: '#34d399',
      gradientTo: '#059669',
      ringColor: 'border-emerald-300',
      cardTint: 'bg-emerald-50/80 border-emerald-200',
      title: { en: 'First Mission', hi: 'पहला मिशन', gu: 'પ્રથમ મિશન' },
      desc: { en: 'Finish your very first activity', hi: 'अपनी पहली गतिविधि पूरी करें', gu: 'તમારી પહેલી પ્રવૃત્તિ પૂર્ણ કરો' },
      current: Math.min(totalCompletions, 1),
      target: 1,
      unit: { en: 'done', hi: 'पूर्ण', gu: 'પૂર્ણ' },
    },
    {
      id: 'streak-10',
      shape: 'sunburst',
      emoji: '🔥',
      gradientFrom: '#fb923c',
      gradientTo: '#dc2626',
      ringColor: 'border-orange-300',
      cardTint: 'bg-orange-50/85 border-orange-200',
      title: { en: '10-Day Streak', hi: '10 दिन की स्ट्रीक', gu: '10 દિવસની સ્ટ્રીક' },
      desc: { en: 'Play and learn 10 days in a row', hi: 'लगातार 10 दिन खेलें और सीखें', gu: 'સતત 10 દિવસ રમો અને શીખો' },
      current: Math.min(streak.count, 10),
      target: 10,
      unit: { en: 'days', hi: 'दिन', gu: 'દિવસ' },
    },
    {
      id: 'stars-100',
      shape: 'shield',
      emoji: '👑',
      gradientFrom: '#fbbf24',
      gradientTo: '#d97706',
      ringColor: 'border-amber-300',
      cardTint: 'bg-amber-50/85 border-amber-200',
      title: { en: '100 Stars Earned', hi: '100 सितारे जीते', gu: '100 સ્ટાર્સ કમાયા' },
      desc: { en: 'Earn 100 total stars across activities', hi: 'सभी खेलों में कुल 100 सितारे कमाएँ', gu: 'બધી પ્રવૃત્તિઓમાં કુલ 100 સ્ટાર્સ કમાઓ' },
      current: Math.min(totalStarsEarned, 100),
      target: 100,
      unit: { en: 'stars', hi: 'सितारे', gu: 'સ્ટાર્સ' },
    },
    {
      id: 'all-subjects',
      shape: 'compass',
      emoji: '🧭',
      gradientFrom: '#6366f1',
      gradientTo: '#ec4899',
      ringColor: 'border-indigo-300',
      cardTint: 'bg-indigo-50/85 border-indigo-200',
      title: { en: 'All Subjects Mastered', hi: 'सभी विषय पारंगत', gu: 'બધા વિષયોમાં નિપુણ' },
      desc: { en: 'Complete an activity in all 5 subjects', hi: 'सभी 5 विषयों में कम से कम 1 खेल पूरा करें', gu: 'બધા 5 વિષયોમાં ઓછામાં ઓછી 1 પ્રવૃત્તિ પૂર્ણ કરો' },
      current: masteredSubjectsCount,
      target: ALL_SUBJECTS.length,
      unit: { en: 'subjects', hi: 'विषय', gu: 'વિષયો' },
    },
    {
      id: 'streak-3',
      shape: 'diamond',
      emoji: '⚡',
      gradientFrom: '#facc15',
      gradientTo: '#f97316',
      ringColor: 'border-yellow-300',
      cardTint: 'bg-yellow-50/85 border-yellow-200',
      title: { en: '3-Day Spark', hi: '3 दिन की चिंगारी', gu: '3 દિવસની સ્ટ્રીક' },
      desc: { en: 'Keep your learning streak for 3 days', hi: 'लगातार 3 दिन पढ़ाई का सिलसिला रखें', gu: 'સતત 3 દિવસ શીખવાની ટેવ રાખો' },
      current: Math.min(streak.count, 3),
      target: 3,
      unit: { en: 'days', hi: 'दिन', gu: 'દિવસ' },
    },
    {
      id: 'math-whiz',
      shape: 'hex',
      emoji: '🧮',
      gradientFrom: '#38bdf8',
      gradientTo: '#2563eb',
      ringColor: 'border-sky-300',
      cardTint: 'bg-sky-50/85 border-sky-200',
      title: { en: 'Math & Money Whiz', hi: 'गणित उस्ताद', gu: 'ગણિત નિષ્ણાત' },
      desc: { en: 'Complete 3 Math & Time missions', hi: 'गणित और समय के 3 मिशन पूरे करें', gu: 'ગણિત અને સમયના 3 મિશન પૂર્ણ કરો' },
      current: Math.min(mathSessions, 3),
      target: 3,
      unit: { en: 'missions', hi: 'मिशन', gu: 'મિશન' },
    },
    {
      id: 'reading-star',
      shape: 'shield',
      emoji: '📚',
      gradientFrom: '#e879f9',
      gradientTo: '#c026d3',
      ringColor: 'border-fuchsia-300',
      cardTint: 'bg-fuchsia-50/85 border-fuchsia-200',
      title: { en: 'Word Explorer', hi: 'शब्द खोजी', gu: 'શબ્દ સંશોધક' },
      desc: { en: 'Complete 3 Reading & Writing missions', hi: 'पढ़ना-लिखना के 3 मिशन पूरे करें', gu: 'વાંચન-લેખનના 3 મિશન પૂર્ણ કરો' },
      current: Math.min(readingSessions, 3),
      target: 3,
      unit: { en: 'missions', hi: 'मिशन', gu: 'મિશન' },
    },
    {
      id: 'logic-coder',
      shape: 'hex',
      emoji: '🤖',
      gradientFrom: '#2dd4bf',
      gradientTo: '#0d9488',
      ringColor: 'border-teal-300',
      cardTint: 'bg-teal-50/85 border-teal-200',
      title: { en: 'Code & Logic Ace', hi: 'तर्क और कोडिंग स्टार', gu: 'તર્ક અને કોડિંગ સ્ટાર' },
      desc: { en: 'Complete 3 Logic & Puzzles missions', hi: 'तर्क पहेलियों के 3 मिशन पूरे करें', gu: 'તર્ક કોયડાના 3 મિશન પૂર્ણ કરો' },
      current: Math.min(logicSessions, 3),
      target: 3,
      unit: { en: 'missions', hi: 'मिशन', gu: 'મિશન' },
    },
    {
      id: 'creative-collector',
      shape: 'medal',
      emoji: '🎨',
      gradientFrom: '#a78bfa',
      gradientTo: '#7c3aed',
      ringColor: 'border-violet-300',
      cardTint: 'bg-violet-50/85 border-violet-200',
      title: { en: 'Creative & Sticker Pro', hi: 'कला और स्टिकर प्रो', gu: 'કલા અને સ્ટીકર પ્રો' },
      desc: { en: 'Unlock 3 stickers or finish 3 creative games', hi: '3 स्टिकर अनलॉक करें या 3 रचनात्मक खेल खेलें', gu: '3 સ્ટીકર અનલોક કરો અથવા 3 સર્જનાત્મક રમત રમો' },
      current: Math.min(Math.max(unlockedStickerCount, creativeSessions), 3),
      target: 3,
      unit: { en: 'unlocked', hi: 'अनलॉक', gu: 'અનલોક' },
    },
  ];

  const unlockedBadgesCount = badges.filter((b) => b.current >= b.target).length;
  const badgePct = Math.round((unlockedBadgesCount / badges.length) * 100);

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
        className="bg-white rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-indigo-600 text-white text-2xl flex items-center justify-center shrink-0">
              {avatar}
            </span>
            <div className="min-w-0">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 truncate">
                {language === 'en-IN' ? 'Explorer Profile' : language === 'hi-IN' ? 'मेरी प्रोफ़ाइल' : 'મારી પ્રોફાઇલ'}
              </h2>
              <p className="text-xs font-semibold text-slate-500 font-mono-num">
                {unlockedBadgesCount} / {badges.length}{' '}
                {language === 'en-IN' ? 'badges earned' : language === 'hi-IN' ? 'बैज अर्जित' : 'બેજ મેળવ્યા'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer shrink-0"
            aria-label="Close profile"
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile / Badges Tab Switcher */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1 mb-6">
          <button
            onClick={() => {
              playSfx('pop');
              setActiveTab('profile');
            }}
            className={`px-5 py-2 rounded-lg font-bold text-sm cursor-pointer transition-colors whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en-IN' ? 'Profile' : language === 'hi-IN' ? 'प्रोफ़ाइल' : 'પ્રોફાઇલ'}
          </button>
          <button
            onClick={() => {
              playSfx('pop');
              setActiveTab('badges');
            }}
            className={`px-5 py-2 rounded-lg font-bold text-sm cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'badges' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award size={16} />
            <span>{language === 'en-IN' ? 'Badges' : language === 'hi-IN' ? 'बैज' : 'બેજ'}</span>
            <span className="font-mono-num text-xs opacity-80">
              {unlockedBadgesCount}/{badges.length}
            </span>
          </button>
        </div>

        {activeTab === 'profile' ? (
          <div>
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
                  <span className="text-xs font-bold">
                    {language === 'en-IN' ? 'Total Stars' : language === 'hi-IN' ? 'कुल सितारे' : 'કુલ સ્ટાર્સ'}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900">{totalStarsEarned}</div>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-center">
                <div className="flex items-center justify-center gap-1 text-orange-600 mb-1">
                  <Flame size={16} />
                  <span className="text-xs font-bold">
                    {language === 'en-IN' ? 'Day Streak' : language === 'hi-IN' ? 'दिन स्ट्रीक' : 'દિવસ સ્ટ્રીક'}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900">{streak.count}</div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
                  <Trophy size={16} />
                  <span className="text-xs font-bold">
                    {language === 'en-IN' ? 'Completed' : language === 'hi-IN' ? 'पूर्ण' : 'પૂર્ણ'}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono-num text-slate-900">{totalCompletions}</div>
              </div>
            </div>

            {/* Shortcut to Badges Tab */}
            <button
              onClick={() => {
                playSfx('pop');
                setActiveTab('badges');
              }}
              className="w-full mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-indigo-50 border-2 border-indigo-200 hover:border-indigo-400 transition-all flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-amber-400 text-white flex items-center justify-center shrink-0">
                  <Award size={22} />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900">
                    {language === 'en-IN'
                      ? 'Explore Your Digital Badges'
                      : language === 'hi-IN'
                        ? 'अपने डिजिटल बैज देखें'
                        : 'તમારા ડિજિટલ બેજ જુઓ'}
                  </div>
                  <div className="text-xs font-medium text-slate-600 font-mono-num">
                    {unlockedBadgesCount} / {badges.length}{' '}
                    {language === 'en-IN' ? 'unlocked · 10-day streak, 100 stars & more' : language === 'hi-IN' ? 'अनलॉक · 10-दिन स्ट्रीक, 100 सितारे और अधिक' : 'અનલોક · 10-દિવસ સ્ટ્રીક, 100 સ્ટાર્સ અને વધુ'}
                  </div>
                </div>
              </div>
              <ChevronRight size={20} className="text-indigo-600 shrink-0" />
            </button>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Check size={18} />
                {language === 'en-IN' ? 'Save Profile' : language === 'hi-IN' ? 'सेव करें' : 'સાચવો'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Badges Collection Summary Bar */}
            <div className="bg-gradient-to-r from-indigo-50 via-white to-amber-50 border border-indigo-100 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-extrabold text-slate-900">
                  {language === 'en-IN'
                    ? 'Milestone Badge Showcase'
                    : language === 'hi-IN'
                      ? 'माइलस्टोन बैज संग्रह'
                      : 'માઇલસ્ટોન બેજ સંગ્રહ'}
                </span>
                <span className="text-sm font-extrabold text-indigo-700 font-mono-num">
                  {unlockedBadgesCount} / {badges.length} ({badgePct}%)
                </span>
              </div>
              <div className="h-3 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(badgePct, unlockedBadgesCount > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>

            {/* Unique Digital Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {badges.map((badge) => {
                const unlocked = badge.current >= badge.target;
                const pct = Math.min(100, Math.round((badge.current / badge.target) * 100));
                const title = language === 'en-IN' ? badge.title.en : language === 'hi-IN' ? badge.title.hi : badge.title.gu;
                const desc = language === 'en-IN' ? badge.desc.en : language === 'hi-IN' ? badge.desc.hi : badge.desc.gu;
                const unit = language === 'en-IN' ? badge.unit.en : language === 'hi-IN' ? badge.unit.hi : badge.unit.gu;
                const isPopped = highlightedBadge === badge.id;

                return (
                  <motion.button
                    key={badge.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      playSfx(unlocked ? 'correct' : 'pop');
                      setHighlightedBadge(badge.id);
                    }}
                    className={`rounded-2xl p-4 border-2 text-center flex flex-col items-center gap-2.5 transition-all cursor-pointer ${
                      unlocked
                        ? `${badge.cardTint} shadow-xs`
                        : 'bg-slate-50/90 border-slate-200 hover:border-slate-300'
                    } ${isPopped ? 'ring-2 ring-indigo-400' : ''}`}
                  >
                    <BadgeEmblem
                      id={badge.id}
                      shape={badge.shape}
                      emoji={badge.emoji}
                      gradientFrom={badge.gradientFrom}
                      gradientTo={badge.gradientTo}
                      unlocked={unlocked}
                    />

                    <div className="w-full">
                      <h3 className={`text-sm font-extrabold leading-snug ${unlocked ? 'text-slate-900' : 'text-slate-700'}`}>
                        {title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5 leading-snug">
                        {desc}
                      </p>
                    </div>

                    <div className="w-full mt-auto pt-1">
                      {unlocked ? (
                        <div className="text-xs font-extrabold text-emerald-700 flex items-center justify-center gap-1">
                          <Check size={14} strokeWidth={3} />
                          {language === 'en-IN' ? 'Badge Earned' : language === 'hi-IN' ? 'बैज अर्जित' : 'બેજ મેળવ્યો'}
                        </div>
                      ) : (
                        <div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden mb-1">
                            <div
                              className="h-full bg-indigo-500 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[11px] font-bold text-slate-500 font-mono-num">
                            {badge.current} / {badge.target} {unit}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
