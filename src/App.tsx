import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from './types';
import { playAudio, playSfx, toggleMute, isMuted as initialMuteState } from './lib/audio';
import {
  loadProfile,
  saveProfile,
  loadActivityStats,
  saveActivityStats,
  loadStreak,
  touchStreak,
  clearAllProgress,
  getTodayKey,
  type ExplorerProfile,
  type ActivityStat,
  type StreakData,
} from './lib/progress';
import { Star, X, ShoppingBag, Volume2, VolumeX, Home, Check, BarChart3, Flame, LayoutGrid, GalleryHorizontal } from 'lucide-react';
import { ProfileModal } from './components/ProfileModal';
import { ParentCornerModal } from './components/ParentCornerModal';

import Counting from './activities/Counting';
import Shapes from './activities/Shapes';
import Animals from './activities/Animals';
import Alphabet from './activities/Alphabet';
import MathActivity from './activities/Math';
import ClockTime from './activities/ClockTime';
import Patterns from './activities/Patterns';
import OddOneOut from './activities/OddOneOut';
import Memory from './activities/Memory';
import Maze from './activities/Maze';
import ColorByNumber from './activities/ColorByNumber';
import Jigsaw from './activities/Jigsaw';
import MusicMaker from './activities/MusicMaker';
import WordMatch from './activities/WordMatch';
import Colors from './activities/Colors';
import SizeSorting from './activities/SizeSorting';
import SillySentences from './activities/SillySentences';
import Tracing from './activities/Tracing';
import ShadowMatch from './activities/ShadowMatch';
import HideAndSeek from './activities/HideAndSeek';
import BuildAMonster from './activities/BuildAMonster';
import SpotTheDifference from './activities/SpotTheDifference';
import FreeDraw from './activities/FreeDraw';
import CodeRobot from './activities/CodeRobot';
import ToyShop from './activities/ToyShop';
import SeasonsCalendar from './activities/SeasonsCalendar';
import FiveSenses from './activities/FiveSenses';
import WildlifeDetective from './activities/WildlifeDetective';
import BalloonPop from './activities/BalloonPop';
import WhatsMissing from './activities/WhatsMissing';

const CATEGORIES = [
  { id: 'all', en: 'All', hi: 'सभी', gu: 'બધા', activeClass: 'bg-indigo-600 text-white border-indigo-700' },
  { id: 'math', en: 'Math & Time', hi: 'गणित और समय', gu: 'ગણિત અને સમય', activeClass: 'bg-blue-600 text-white border-blue-700' },
  { id: 'reading', en: 'Reading & Writing', hi: 'पढ़ना-लिखना', gu: 'વાંચન-લેખન', activeClass: 'bg-fuchsia-600 text-white border-fuchsia-700' },
  { id: 'discovery', en: 'Science & Discovery', hi: 'विज्ञान', gu: 'વિજ્ઞાન', activeClass: 'bg-emerald-600 text-white border-emerald-700' },
  { id: 'logic', en: 'Logic & Puzzles', hi: 'तर्क पहेलियाँ', gu: 'તર્ક કોયડા', activeClass: 'bg-orange-500 text-white border-orange-600' },
  { id: 'creative', en: 'Creative Studio', hi: 'रचनात्मक', gu: 'સર્જનાત્મક', activeClass: 'bg-violet-600 text-white border-violet-700' },
];

const ACTIVITIES = [
  // Math & Time
  { id: 'toyshop', category: 'math', emoji: '🪙', accent: 'bg-amber-500', cardTint: 'bg-amber-50/95 border-amber-200 hover:border-amber-400 hover:bg-amber-100/80', en: 'Toy Shop Math', hi: 'खिलौने की दुकान', gu: 'રમકડાની દુકાન', subEn: 'New · Pay with coins & make change in ₹ or $', component: ToyShop },
  { id: 'balloonpop', category: 'math', emoji: '🎈', accent: 'bg-rose-500', cardTint: 'bg-rose-50/95 border-rose-200 hover:border-rose-400 hover:bg-rose-100/80', en: 'Balloon Pop', hi: 'गुब्बारे फोड़ें', gu: 'ફુગ્ગા ફોડો', subEn: 'New · Pop matching numbers, letters & colors', component: BalloonPop },
  { id: 'clock', category: 'math', emoji: '🕒', accent: 'bg-blue-500', cardTint: 'bg-blue-50/95 border-blue-200 hover:border-blue-400 hover:bg-blue-100/80', en: 'Clock Explorer', hi: 'घड़ी सीखें', gu: 'ઘડિયાળ શીખો', subEn: 'Read & set o’clock and half-past times', component: ClockTime },
  { id: 'math', category: 'math', emoji: '➕', accent: 'bg-indigo-500', cardTint: 'bg-indigo-50/95 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-100/80', en: 'Math Lab', hi: 'गणित लैब', gu: 'ગણિત લેબ', subEn: 'Add, subtract & missing numbers to 20', component: MathActivity },
  { id: 'counting', category: 'math', emoji: '🔟', accent: 'bg-rose-500', cardTint: 'bg-rose-50/95 border-rose-200 hover:border-rose-400 hover:bg-rose-100/80', en: 'Numbers & Tens', hi: 'संख्या और दहाई', gu: 'સંખ્યા અને દશક', subEn: 'Ten-frames 11–20 & skip counting', component: Counting },
  { id: 'patterns', category: 'math', emoji: '🔁', accent: 'bg-teal-500', cardTint: 'bg-teal-50/95 border-teal-200 hover:border-teal-400 hover:bg-teal-100/80', en: 'Pattern Lab', hi: 'पैटर्न लैब', gu: 'પેટર્ન લેબ', subEn: 'ABC, AAB & growing number sequences', component: Patterns },
  { id: 'sizes', category: 'math', emoji: '📏', accent: 'bg-sky-500', cardTint: 'bg-sky-50/95 border-sky-200 hover:border-sky-400 hover:bg-sky-100/80', en: 'Order by Size', hi: 'आकार का क्रम', gu: 'કદ મુજબ ગોઠવો', subEn: 'Sort 4 objects smallest to biggest', component: SizeSorting },

  // Reading & Writing
  { id: 'alphabet', category: 'reading', emoji: '🔤', accent: 'bg-fuchsia-500', cardTint: 'bg-fuchsia-50/95 border-fuchsia-200 hover:border-fuchsia-400 hover:bg-fuchsia-100/80', en: 'Phonics & Letters', hi: 'ध्वनि और अक्षर', gu: 'અવાજ અને અક્ષરો', subEn: 'Beginning blends, ending sounds & A–Z', component: Alphabet },
  { id: 'wordmatch', category: 'reading', emoji: '📖', accent: 'bg-amber-500', cardTint: 'bg-amber-50/95 border-amber-200 hover:border-amber-400 hover:bg-amber-100/80', en: 'Word Builder', hi: 'शब्द निर्माण', gu: 'શબ્દ બનાવો', subEn: 'Spell 3–4 letter words & rhyming pairs', component: WordMatch },
  { id: 'tracing', category: 'reading', emoji: '✍️', accent: 'bg-pink-500', cardTint: 'bg-pink-50/95 border-pink-200 hover:border-pink-400 hover:bg-pink-100/80', en: 'Handwriting Studio', hi: 'लेखन अभ्यास', gu: 'લેખન અભ્યાસ', subEn: 'Primary-line lowercase, words & 10–20', component: Tracing },
  { id: 'silly', category: 'reading', emoji: '📝', accent: 'bg-orange-500', cardTint: 'bg-orange-50/95 border-orange-200 hover:border-orange-400 hover:bg-orange-100/80', en: 'Sentence Studio', hi: 'वाक्य स्टूडियो', gu: 'વાક્ય સ્ટુડિયો', subEn: 'Unscramble sentences & 4-part stories', component: SillySentences },

  // Science & Discovery
  { id: 'wildlife', category: 'discovery', emoji: '🦁', accent: 'bg-emerald-600', cardTint: 'bg-emerald-50/95 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100/80', en: 'Wildlife Detective', hi: 'वन्यजीव जासूस', gu: 'વન્યજીવ જાસૂસ', subEn: 'New · Guess animals, birds & fish by clues, sounds & partial photos', component: WildlifeDetective },
  { id: 'seasons', category: 'discovery', emoji: '🌦️', accent: 'bg-sky-500', cardTint: 'bg-sky-50/95 border-sky-200 hover:border-sky-400 hover:bg-sky-100/80', en: 'Seasons & Calendar', hi: 'मौसम और कैलेंडर', gu: 'ઋતુઓ અને કેલેન્ડર', subEn: 'Weather dressing, days of week & months', component: SeasonsCalendar },
  { id: 'senses', category: 'discovery', emoji: '🥗', accent: 'bg-lime-600', cardTint: 'bg-lime-50/95 border-lime-300 hover:border-lime-400 hover:bg-lime-100/80', en: 'Senses & Nutrition', hi: 'पाँच इंद्रियाँ और पोषण', gu: 'પાંચ ઇન્દ્રિયો અને પોષણ', subEn: '5 senses quiz & healthy meal builder', component: FiveSenses },
  { id: 'animals', category: 'discovery', emoji: '🦒', accent: 'bg-amber-600', cardTint: 'bg-yellow-50/95 border-amber-200 hover:border-amber-400 hover:bg-amber-100/80', en: 'Animal Science', hi: 'जीव विज्ञान', gu: 'પ્રાણી વિજ્ઞાન', subEn: 'Habitats, baby animals & fun facts', component: Animals },
  { id: 'shapes', category: 'discovery', emoji: '⬡', accent: 'bg-emerald-500', cardTint: 'bg-emerald-50/95 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100/80', en: 'Shapes & 3D', hi: 'आकार और 3D', gu: 'આકાર અને 3D', subEn: 'Polygons up to octagon & 3D solids', component: Shapes },
  { id: 'colors', category: 'discovery', emoji: '🧪', accent: 'bg-red-500', cardTint: 'bg-red-50/95 border-red-200 hover:border-red-400 hover:bg-red-100/80', en: 'Color Lab', hi: 'रंग प्रयोगशाला', gu: 'રંગ પ્રયોગશાળા', subEn: 'Mix primary colors & read color words', component: Colors },

  // Logic & Puzzles
  { id: 'coderobot', category: 'logic', emoji: '🤖', accent: 'bg-indigo-600', cardTint: 'bg-indigo-50/95 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-100/80', en: 'Code the Robot', hi: 'रोबोट कोडिंग', gu: 'રોબોટ કોડિંગ', subEn: 'New · Sequence arrow blocks & debug 5 paths', component: CodeRobot },
  { id: 'maze', category: 'logic', emoji: '🗺️', accent: 'bg-emerald-600', cardTint: 'bg-lime-50/95 border-lime-300 hover:border-emerald-400 hover:bg-lime-100/80', en: 'Maze Quest 8×8', hi: 'भूलभुलैया 8×8', gu: 'ભૂલભુલામણી 8×8', subEn: '8×8 mazes with stars, keys & gates', component: Maze },
  { id: 'spotdiff', category: 'logic', emoji: '👀', accent: 'bg-rose-500', cardTint: 'bg-rose-50/95 border-rose-200 hover:border-rose-400 hover:bg-rose-100/80', en: 'Spot Difference', hi: 'अंतर पहचानें', gu: 'તફાવત શોધો', subEn: '10 detailed visual puzzle scenes', component: SpotTheDifference },
  { id: 'hideandseek', category: 'logic', emoji: '🔎', accent: 'bg-green-600', cardTint: 'bg-green-50/95 border-green-200 hover:border-green-400 hover:bg-green-100/80', en: 'Hide & Seek', hi: 'लुका-छिपी', gu: 'સંતાકૂકડી', subEn: 'Spot hidden targets in 6 themed grids', component: HideAndSeek },
  { id: 'memory', category: 'logic', emoji: '🃏', accent: 'bg-cyan-600', cardTint: 'bg-cyan-50/95 border-cyan-200 hover:border-cyan-400 hover:bg-cyan-100/80', en: 'Memory Match', hi: 'याददाश्त का खेल', gu: 'યાદશક્તિની રમત', subEn: 'Word+picture pairs & 16-card master', component: Memory },
  { id: 'whatsmissing', category: 'logic', emoji: '🪄', accent: 'bg-amber-600', cardTint: 'bg-amber-50/95 border-amber-200 hover:border-amber-400 hover:bg-amber-100/80', en: "What's Missing?", hi: 'क्या गायब है?', gu: 'શું ગુમ છે?', subEn: 'New · Memorize & spot the vanished item', component: WhatsMissing },
  { id: 'jigsaw', category: 'logic', emoji: '🧩', accent: 'bg-sky-600', cardTint: 'bg-sky-50/95 border-sky-200 hover:border-sky-400 hover:bg-sky-100/80', en: 'Jigsaw Puzzle', hi: 'जिगसॉ पहेली', gu: 'જીગ્સૉ કોયડો', subEn: '3×3 standard & 4×4 challenge grids', component: Jigsaw },
  { id: 'odd', category: 'logic', emoji: '🕵️', accent: 'bg-orange-500', cardTint: 'bg-orange-50/95 border-orange-200 hover:border-orange-400 hover:bg-orange-100/80', en: 'Odd One Out', hi: 'सबसे अलग खोजें', gu: 'સૌથી અલગ શોધો', subEn: 'Category logic with why-explanations', component: OddOneOut },
  { id: 'shadows', category: 'logic', emoji: '👤', accent: 'bg-indigo-600', cardTint: 'bg-indigo-50/95 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-100/80', en: 'Shadow Detective', hi: 'परछाई जासूस', gu: 'પડછાયા જાસૂસ', subEn: 'Similar & rotated silhouette puzzles', component: ShadowMatch },

  // Creative Studio
  { id: 'freedraw', category: 'creative', emoji: '🖌️', accent: 'bg-pink-500', cardTint: 'bg-pink-50/95 border-pink-200 hover:border-pink-400 hover:bg-pink-100/80', en: 'Art Studio', hi: 'आर्ट स्टूडियो', gu: 'આર્ટ સ્ટુડિયો', subEn: 'Brush, stamps, undo & scene papers', component: FreeDraw },
  { id: 'colornum', category: 'creative', emoji: '🖍️', accent: 'bg-blue-600', cardTint: 'bg-blue-50/95 border-blue-200 hover:border-blue-400 hover:bg-blue-100/80', en: 'Color by Math', hi: 'गणित से रंग भरें', gu: 'ગણિત દ્વારા રંગ', subEn: 'Solve quick math clues to paint', component: ColorByNumber },
  { id: 'monster', category: 'creative', emoji: '👾', accent: 'bg-purple-600', cardTint: 'bg-purple-50/95 border-purple-200 hover:border-purple-400 hover:bg-purple-100/80', en: 'Monster Lab', hi: 'मॉन्स्टर लैब', gu: 'મોન્સ્ટર લેબ', subEn: 'Design, name & give superpowers', component: BuildAMonster },
  { id: 'music', category: 'creative', emoji: '🎹', accent: 'bg-violet-600', cardTint: 'bg-violet-50/95 border-violet-200 hover:border-violet-400 hover:bg-violet-100/80', en: 'Melody Studio', hi: 'संगीत स्टूडियो', gu: 'સંગीत સ્ટુડિયો', subEn: 'Play guided songs or compose free', component: MusicMaker },
];

const BOARD_SCENES = [
  { id: 'park', label: 'Sunny Park', style: 'bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-300 border-sky-300' },
  { id: 'rainbow', label: 'Rainbow', style: 'bg-gradient-to-br from-rose-200 via-amber-100 to-sky-200 border-pink-300' },
  { id: 'ocean', label: 'Ocean Reef', style: 'bg-gradient-to-b from-cyan-300 via-sky-400 to-amber-200 border-cyan-400' },
  { id: 'space', label: 'Outer Space', style: 'bg-gradient-to-b from-indigo-950 via-purple-900 to-slate-900 border-indigo-700' },
];

const STICKERS = [
  { id: 's1', emoji: '🦖', price: 20 },
  { id: 's2', emoji: '🦄', price: 50 },
  { id: 's3', emoji: '🚀', price: 30 },
  { id: 's4', emoji: '👑', price: 100 },
  { id: 's5', emoji: '🎸', price: 40 },
  { id: 's6', emoji: '🍦', price: 10 },
  { id: 's7', emoji: '🎈', price: 15 },
  { id: 's8', emoji: '💎', price: 200 },
  { id: 's9', emoji: '🐶', price: 25 },
  { id: 's10', emoji: '🪐', price: 75 },
  { id: 's11', emoji: '🏎️', price: 60 },
  { id: 's12', emoji: '🍕', price: 15 },
  { id: 's13', emoji: '🤖', price: 80 },
  { id: 's14', emoji: '🦋', price: 35 },
  { id: 's15', emoji: '🎮', price: 90 },
  { id: 's16', emoji: '🏆', price: 150 },
  { id: 's17', emoji: '🌈', price: 45 },
  { id: 's18', emoji: '🔭', price: 65 },
];

export default function App() {
  const [language, setLanguage] = useState<Language>('en-IN');
  const [currentActivity, setCurrentActivity] = useState<string | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [muted, setMuted] = useState(initialMuteState);
  const [unlockedStickers, setUnlockedStickers] = useState<string[]>(() => {
    const saved = localStorage.getItem('edufun_stickers');
    return saved ? JSON.parse(saved) : [];
  });
  const [placedStickers, setPlacedStickers] = useState<{ id: string; emoji: string; x: number; y: number }[]>(() => {
    const saved = localStorage.getItem('edufun_placed');
    return saved ? JSON.parse(saved) : [];
  });
  const [rewardTab, setRewardTab] = useState<'shop' | 'board'>('shop');
  const [score, setScore] = useState<number>(() => {
    const saved = localStorage.getItem('edufun_score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [dailyDate, setDailyDate] = useState(() => localStorage.getItem('edufun_date') || '');
  const [dailyChallenges, setDailyChallenges] = useState<string[]>(() => {
    const saved = localStorage.getItem('edufun_challenges');
    return saved ? JSON.parse(saved) : [];
  });
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() => {
    const saved = localStorage.getItem('edufun_completed');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeCategory, setActiveCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'shelves' | 'grid'>(() => {
    const saved = localStorage.getItem('edufun_view_mode');
    return saved === 'grid' ? 'grid' : 'shelves';
  });
  const [boardScene, setBoardScene] = useState('park');
  const [profile, setProfile] = useState<ExplorerProfile>(loadProfile);
  const [activityStats, setActivityStats] = useState<Record<string, ActivityStat>>(loadActivityStats);
  const [streak, setStreak] = useState<StreakData>(loadStreak);
  const [showProfile, setShowProfile] = useState(false);
  const [showParent, setShowParent] = useState(false);

  useEffect(() => {
    localStorage.setItem('edufun_score', score.toString());
  }, [score]);

  useEffect(() => {
    localStorage.setItem('edufun_stickers', JSON.stringify(unlockedStickers));
  }, [unlockedStickers]);

  useEffect(() => {
    localStorage.setItem('edufun_placed', JSON.stringify(placedStickers));
  }, [placedStickers]);

  useEffect(() => {
    localStorage.setItem('edufun_view_mode', viewMode);
  }, [viewMode]);

  const buySticker = (sticker: (typeof STICKERS)[0]) => {
    if (unlockedStickers.includes(sticker.id)) return;
    if (score >= sticker.price) {
      playSfx('coin');
      setScore((prev) => prev - sticker.price);
      setUnlockedStickers((prev) => [...prev, sticker.id]);
      playAudio('Awesome! New sticker unlocked!', language);
      import('canvas-confetti').then((confetti) => {
        confetti.default({ particleCount: 90, spread: 60, origin: { y: 0.5 } });
      });
    } else {
      playSfx('wrong');
      playAudio('Earn a few more stars to unlock this sticker!', language);
    }
  };

  useEffect(() => {
    const today = new Date().toDateString();
    if (dailyDate !== today) {
      const shuffled = [...ACTIVITIES].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 3).map((a) => a.id);
      setDailyDate(today);
      setDailyChallenges(selected);
      setCompletedChallenges([]);
      localStorage.setItem('edufun_date', today);
      localStorage.setItem('edufun_challenges', JSON.stringify(selected));
      localStorage.setItem('edufun_completed', JSON.stringify([]));
    }
  }, [dailyDate]);

  const handleScore = (points: number) => {
    setScore((prev) => prev + points);
    if (currentActivity) {
      setActivityStats((prev) => {
        const existing = prev[currentActivity] || { completions: 0, starsEarned: 0, lastPlayed: getTodayKey() };
        const updated = {
          ...prev,
          [currentActivity]: {
            ...existing,
            starsEarned: existing.starsEarned + points,
            lastPlayed: getTodayKey(),
          },
        };
        saveActivityStats(updated);
        return updated;
      });
    }
  };

  const handleActivitySelect = (id: string, name: string) => {
    playSfx('pop');
    playAudio(`Let's play ${name}`, language);
    setCurrentActivity(id);
    setShowCompletion(false);
  };

  const handleSaveProfile = (next: ExplorerProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const handleResetProgress = () => {
    clearAllProgress();
    setScore(0);
    setActivityStats({});
    setStreak({ count: 0, lastDate: '' });
    setUnlockedStickers([]);
    setPlacedStickers([]);
    setCompletedChallenges([]);
    playSfx('pop');
  };

  const handleComplete = () => {
    let bonus = false;
    if (currentActivity) {
      setActivityStats((prev) => {
        const existing = prev[currentActivity] || { completions: 0, starsEarned: 0, lastPlayed: getTodayKey() };
        const updated = {
          ...prev,
          [currentActivity]: {
            ...existing,
            completions: existing.completions + 1,
            lastPlayed: getTodayKey(),
          },
        };
        saveActivityStats(updated);
        return updated;
      });
      setStreak((prev) => touchStreak(prev));
    }

    if (currentActivity && dailyChallenges.includes(currentActivity) && !completedChallenges.includes(currentActivity)) {
      const newCompleted = [...completedChallenges, currentActivity];
      setCompletedChallenges(newCompleted);
      localStorage.setItem('edufun_completed', JSON.stringify(newCompleted));
      if (newCompleted.length === 3) {
        bonus = true;
        handleScore(50);
      }
    }

    playSfx('win');
    import('canvas-confetti').then((confetti) => {
      confetti.default({
        particleCount: bonus ? 320 : 180,
        spread: bonus ? 140 : 90,
        origin: { y: 0.35 },
        colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9'],
      });
    });
    playAudio(bonus ? 'All daily quests completed! Bonus 50 stars!' : 'Activity completed! Great job!', language);
    setShowCompletion(true);
  };

  const ActiveComponent = ACTIVITIES.find((a) => a.id === currentActivity)?.component;
  const filteredActivities = ACTIVITIES.filter((a) => activeCategory === 'all' || a.category === activeCategory);

  return (
    <div className="min-h-screen bg-notebook-grid text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      <div className="max-w-6xl landscape:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 landscape:py-2.5 min-h-screen flex flex-col">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4 mb-6 pb-4 landscape:mb-2.5 landscape:pb-2 border-b border-slate-200/90">
          <button
            onClick={() => {
              setCurrentActivity(null);
              setShowCompletion(false);
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
            aria-label="Go to EduFun Home"
          >
            <span className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition-colors">
              <Home size={20} />
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 font-display">
              Edu<span className="text-indigo-600">Fun</span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={() => {
                playSfx('pop');
                setShowProfile(true);
              }}
              className="h-10 px-2.5 sm:px-3 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 rounded-xl text-slate-800 font-bold text-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Open explorer profile"
            >
              <span className="text-lg leading-none">{profile.avatar}</span>
              <span className="hidden md:inline max-w-[96px] truncate">{profile.name}</span>
              {streak.count > 0 && (
                <>
                  <span className="text-slate-300 hidden md:inline" aria-hidden="true">·</span>
                  <span className="flex items-center gap-0.5 text-orange-600 font-mono-num text-xs font-extrabold">
                    <Flame size={14} className="fill-orange-500 text-orange-500" />
                    {streak.count}
                  </span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                playSfx('pop');
                setShowParent(true);
              }}
              className="w-10 h-10 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Parent Progress Corner"
              title="Parent Progress Corner"
            >
              <BarChart3 size={18} />
            </button>

            <button
              onClick={() => setMuted(toggleMute())}
              className="w-10 h-10 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer"
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>

            <button
              onClick={() => {
                playSfx('pop');
                setShowRewards(true);
              }}
              className="h-10 px-3 sm:px-3.5 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 rounded-xl text-slate-800 font-bold text-sm flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag size={16} className="text-indigo-600" />
              <span className="hidden sm:inline">
                {language === 'en-IN' ? 'Stickers' : language === 'hi-IN' ? 'स्टिकर' : 'સ્ટીકર'}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <Star size={15} className="text-amber-500 fill-amber-500" />
              <span className="font-mono-num text-slate-900">{score}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            {!currentActivity ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col gap-6 pb-12"
              >
                {/* Compact Explorer Header + Language Switcher */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                      <span>{language === 'en-IN' ? 'Ages 5–6 Explorer Edition' : language === 'hi-IN' ? '5–6 वर्ष के बच्चों के लिए' : '5–6 વર્ષના બાળકો માટે'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{ACTIVITIES.length} {language === 'en-IN' ? 'Activities' : language === 'hi-IN' ? 'गतिविधियाँ' : 'પ્રવૃત્તિઓ'}</span>
                      {streak.count > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num text-orange-600 font-bold">
                            🔥 {streak.count} {language === 'en-IN' ? 'day streak' : language === 'hi-IN' ? 'दिन की स्ट्रीक' : 'દિવસની સ્ટ્રીક'}
                          </span>
                        </>
                      )}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      {language === 'en-IN'
                        ? `Hi ${profile.name}! What shall we master today?`
                        : language === 'hi-IN'
                          ? `नमस्ते ${profile.name}! आज क्या सीखें?`
                          : `નમસ્તે ${profile.name}! આજે શું શીખીએ?`}
                    </h1>
                  </div>

                  {/* Language Segmented Control */}
                  <div className="inline-flex bg-slate-200/70 p-1 rounded-xl self-start md:self-auto shrink-0">
                    {(['en-IN', 'hi-IN', 'gu-IN'] as Language[]).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          language === lang
                            ? 'bg-white text-indigo-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lang === 'en-IN' ? 'English' : lang === 'hi-IN' ? 'हिंदी' : 'ગુજરાતી'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clickable Daily Quests Strip */}
                <section className="bg-gradient-to-r from-amber-50 via-white to-sky-50 rounded-2xl p-4 sm:p-5 border-2 border-amber-200 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {language === 'en-IN' ? "Today's 3 Quests" : language === 'hi-IN' ? 'आज के 3 मिशन' : 'આજના 3 મિશન'}
                    </h2>
                    <span className="text-xs font-bold text-amber-800 font-mono-num">
                      {completedChallenges.length} / 3 {language === 'en-IN' ? 'Done (+50 ★ bonus)' : language === 'hi-IN' ? 'पूर्ण (+50 ★)' : 'પૂર્ણ (+50 ★)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {dailyChallenges.map((id) => {
                      const activity = ACTIVITIES.find((a) => a.id === id);
                      if (!activity) return null;
                      const isCompleted = completedChallenges.includes(id);
                      const title = language === 'en-IN' ? activity.en : language === 'hi-IN' ? activity.hi : activity.gu;
                      return (
                        <button
                          key={id}
                          onClick={() => handleActivitySelect(activity.id, title)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                            isCompleted
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-amber-200/80 hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-800 shadow-2xs'
                          }`}
                        >
                          <span className="text-2xl shrink-0">{activity.emoji}</span>
                          <span className={`font-bold text-sm flex-1 truncate ${isCompleted ? 'line-through opacity-75' : ''}`}>
                            {title}
                          </span>
                          {isCompleted && (
                            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                              <Check size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Category Filter Tabs + Shelves/Grid Toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar flex-1">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer border-2 ${
                          activeCategory === cat.id
                            ? `${cat.activeClass} shadow-sm`
                            : 'bg-white/90 text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                        }`}
                      >
                        {language === 'en-IN' ? cat.en : language === 'hi-IN' ? cat.hi : cat.gu}
                      </button>
                    ))}
                  </div>

                  {activeCategory === 'all' && (
                    <div className="inline-flex bg-white/90 p-1 rounded-xl border-2 border-slate-200 self-end sm:self-auto shrink-0 shadow-2xs">
                      <button
                        onClick={() => setViewMode('shelves')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                          viewMode === 'shelves' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                        aria-label="Shelf view"
                      >
                        <GalleryHorizontal size={15} />
                        <span>{language === 'en-IN' ? 'Shelves' : language === 'hi-IN' ? 'शेल्फ़' : 'શેલ્ફ'}</span>
                      </button>
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                          viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                        aria-label="Grid view"
                      >
                        <LayoutGrid size={15} />
                        <span>{language === 'en-IN' ? 'Grid' : language === 'hi-IN' ? 'ग्रिड' : 'ગ્રિડ'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Activity Icon Shelves (Default on All) OR Bouncy App-Icon Grid */}
                {activeCategory === 'all' && viewMode === 'shelves' ? (
                  <div className="space-y-6">
                    {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                      const catItems = ACTIVITIES.filter((a) => a.category === cat.id);
                      const catLabel = language === 'en-IN' ? cat.en : language === 'hi-IN' ? cat.hi : cat.gu;
                      return (
                        <section key={cat.id} className="space-y-2.5">
                          <div className="flex items-center justify-between px-1">
                            <button
                              onClick={() => setActiveCategory(cat.id)}
                              className="inline-flex items-center gap-2 cursor-pointer group"
                            >
                              <span className={`${cat.activeClass} px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold border-b-2 shadow-2xs group-hover:scale-105 transition-transform`}>
                                {catLabel}
                              </span>
                              <span className="text-xs font-bold text-slate-500 font-mono-num">
                                {catItems.length}
                              </span>
                            </button>
                            <span className="text-xs font-semibold text-slate-400">
                              {language === 'en-IN' ? 'Swipe →' : language === 'hi-IN' ? 'स्वाइप →' : 'સ્વાઇપ →'}
                            </span>
                          </div>

                          <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-3 pt-2 px-1 snap-x snap-mandatory hide-scrollbar">
                            {catItems.map((activity, idx) => {
                              const title = language === 'en-IN' ? activity.en : language === 'hi-IN' ? activity.hi : activity.gu;
                              const stat = activityStats[activity.id];
                              const isNew = activity.subEn.startsWith('New');
                              return (
                                <motion.button
                                  key={activity.id}
                                  whileHover={{ y: -6, scale: 1.05, rotate: idx % 2 === 0 ? -2.5 : 2.5 }}
                                  whileTap={{ scale: 0.92, rotate: 0 }}
                                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                  onClick={() => handleActivitySelect(activity.id, title)}
                                  className="snap-start shrink-0 w-[124px] sm:w-[142px] flex flex-col items-center text-center gap-2.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 rounded-3xl p-2"
                                  title={activity.subEn}
                                >
                                  <div className={`relative w-20 h-20 sm:w-24 sm:h-24 ${activity.accent} rounded-[26px] flex items-center justify-center text-4xl sm:text-5xl text-white shadow-lg border-b-4 border-black/15 ring-4 ring-white overflow-visible`}>
                                    <span className="absolute inset-0 rounded-[24px] bg-gradient-to-b from-white/30 via-transparent to-black/10 pointer-events-none" />
                                    <span className="relative drop-shadow-sm group-hover:scale-110 transition-transform">{activity.emoji}</span>
                                    {isNew && (
                                      <span className="absolute -top-2 -left-2 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md border-2 border-white tracking-wide">
                                        NEW
                                      </span>
                                    )}
                                    {stat && stat.completions > 0 && (
                                      <span className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-900 text-[11px] font-black px-2 py-0.5 rounded-full shadow-md border-2 border-white font-mono-num">
                                        ★{stat.completions}
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-extrabold text-xs sm:text-sm text-slate-900 leading-tight line-clamp-2 px-0.5">
                                    {title}
                                  </span>
                                </motion.button>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5 pt-2">
                    {filteredActivities.map((activity, idx) => {
                      const title = language === 'en-IN' ? activity.en : language === 'hi-IN' ? activity.hi : activity.gu;
                      const stat = activityStats[activity.id];
                      const isNew = activity.subEn.startsWith('New');
                      return (
                        <motion.button
                          key={activity.id}
                          whileHover={{ y: -6, scale: 1.05, rotate: idx % 2 === 0 ? -2.5 : 2.5 }}
                          whileTap={{ scale: 0.92, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                          onClick={() => handleActivitySelect(activity.id, title)}
                          className={`${activity.cardTint} rounded-3xl p-4 border-2 border-b-4 hover:shadow-lg transition-shadow flex flex-col items-center text-center gap-2.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`}
                          title={activity.subEn}
                        >
                          <div className={`relative w-20 h-20 ${activity.accent} rounded-[24px] flex items-center justify-center text-4xl text-white shadow-md border-b-4 border-black/15 ring-4 ring-white`}>
                            <span className="absolute inset-0 rounded-[22px] bg-gradient-to-b from-white/30 via-transparent to-black/10 pointer-events-none" />
                            <span className="relative drop-shadow-sm group-hover:scale-110 transition-transform">{activity.emoji}</span>
                            {isNew && (
                              <span className="absolute -top-2 -left-2 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md border-2 border-white tracking-wide">
                                NEW
                              </span>
                            )}
                            {stat && stat.completions > 0 && (
                              <span className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-900 text-[11px] font-black px-2 py-0.5 rounded-full shadow-md border-2 border-white font-mono-num">
                                ★{stat.completions}
                              </span>
                            )}
                          </div>
                          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight line-clamp-2">
                            {title}
                          </h3>
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            ) : showCompletion ? (
              <motion.div
                key="completion"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 bg-white rounded-3xl p-8 shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center min-h-[480px]"
              >
                <div className="text-7xl mb-6">🏆</div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
                  {language === 'en-IN' ? 'Mission Accomplished!' : language === 'hi-IN' ? 'गतिविधि पूरी हुई!' : 'પ્રવૃત્તિ પૂર્ણ!'}
                </h2>
                <p className="text-lg text-slate-600 mb-8 font-medium">
                  {language === 'en-IN'
                    ? 'You earned stars for your Sticker Collection.'
                    : language === 'hi-IN'
                      ? 'आपको अपने स्टिकर संग्रह के लिए सितारे मिले!'
                      : 'તમે તમારા સ્ટીકર સંગ્રહ માટે સ્ટાર્સ કમાવ્યા!'}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setShowCompletion(false);
                      setCurrentActivity(null);
                    }}
                    className="bg-indigo-600 text-white px-7 py-3.5 rounded-xl text-base font-bold shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
                  >
                    {language === 'en-IN' ? 'Back to Activities' : language === 'hi-IN' ? 'और खेलें' : 'વધુ રમો'}
                  </button>
                  <button
                    onClick={() => {
                      setShowCompletion(false);
                      setCurrentActivity(null);
                      setShowRewards(true);
                    }}
                    className="bg-white border border-slate-200 text-slate-700 px-6 py-3.5 rounded-xl text-base font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {language === 'en-IN' ? 'Visit Sticker Shop' : language === 'hi-IN' ? 'स्टिकर की दुकान' : 'સ્ટીકર દુકાન'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="activity"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1 bg-white rounded-3xl p-4 sm:p-6 landscape:p-3 landscape:sm:p-5 shadow-sm border border-slate-200 flex flex-col min-h-[320px] sm:min-h-[460px] landscape:min-h-0"
              >
                {ActiveComponent && (
                  <ActiveComponent
                    language={language}
                    onComplete={handleComplete}
                    onBack={() => setCurrentActivity(null)}
                    onScore={handleScore}
                    score={score}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Sticker Shop & Board Modal */}
        <AnimatePresence>
          {showRewards && (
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
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      {language === 'en-IN' ? 'Sticker Collection' : language === 'hi-IN' ? 'स्टिकर की दुकान' : 'સ્ટીકર દુકાન'}
                    </h2>
                    <p className="text-sm font-medium text-slate-500 mt-0.5 font-mono-num">
                      {language === 'en-IN' ? 'Balance:' : language === 'hi-IN' ? 'सितारे:' : 'સ્ટાર્સ:'} ★ {score}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowRewards(false)}
                    className="text-slate-500 hover:text-slate-900 bg-slate-100 p-2.5 rounded-xl cursor-pointer"
                    aria-label="Close sticker shop"
                  >
                    <X size={22} />
                  </button>
                </div>

                <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1 mb-6">
                  <button
                    onClick={() => setRewardTab('shop')}
                    className={`px-5 py-2 rounded-lg font-bold text-sm cursor-pointer ${
                      rewardTab === 'shop' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {language === 'en-IN' ? 'Shop' : language === 'hi-IN' ? 'दुकान' : 'દુકાન'}
                  </button>
                  <button
                    onClick={() => setRewardTab('board')}
                    className={`px-5 py-2 rounded-lg font-bold text-sm cursor-pointer ${
                      rewardTab === 'board' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {language === 'en-IN' ? 'My Sticker Board' : language === 'hi-IN' ? 'मेरा बोर्ड' : 'મારું બોર્ડ'}
                  </button>
                </div>

                {rewardTab === 'shop' ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3.5">
                    {STICKERS.map((sticker) => {
                      const isUnlocked = unlockedStickers.includes(sticker.id);
                      const canAfford = score >= sticker.price;
                      return (
                        <button
                          key={sticker.id}
                          onClick={() => buySticker(sticker)}
                          className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-1.5 border-2 transition-all ${
                            isUnlocked
                              ? 'bg-emerald-50 border-emerald-200'
                              : canAfford
                                ? 'bg-white border-slate-200 hover:border-indigo-400 cursor-pointer shadow-xs'
                                : 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <span className={`text-4xl ${!isUnlocked ? 'grayscale opacity-50' : ''}`}>
                            {sticker.emoji}
                          </span>
                          <span className="text-xs font-bold font-mono-num text-slate-600">
                            {isUnlocked ? 'Owned' : `★ ${sticker.price}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-2 overflow-x-auto p-2.5 bg-slate-50 rounded-2xl border border-slate-200">
                      {unlockedStickers.length === 0 ? (
                        <p className="text-slate-500 text-sm font-medium p-2 text-center w-full">
                          {language === 'en-IN' ? 'Unlock stickers in the Shop tab to place them here!' : language === 'hi-IN' ? 'पहले दुकान से स्टिकर खरीदें!' : 'પહેલા દુકાનમાંથી સ્ટીકર ખરીદો!'}
                        </p>
                      ) : (
                        unlockedStickers.map((id) => {
                          const sticker = STICKERS.find((s) => s.id === id);
                          if (!sticker) return null;
                          return (
                            <button
                              key={id}
                              onClick={() =>
                                setPlacedStickers((prev) => [
                                  ...prev,
                                  { id: Math.random().toString(), emoji: sticker.emoji, x: 40, y: 40 },
                                ])
                              }
                              className="text-3xl bg-white p-2 rounded-xl border border-slate-200 hover:border-indigo-400 cursor-pointer shrink-0"
                            >
                              {sticker.emoji}
                            </button>
                          );
                        })
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {BOARD_SCENES.map((scene) => (
                        <button
                          key={scene.id}
                          onClick={() => setBoardScene(scene.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            boardScene === scene.id
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {scene.label}
                        </button>
                      ))}
                    </div>

                    <div
                      className={`relative w-full h-[360px] rounded-2xl border-2 overflow-hidden shadow-inner ${
                        BOARD_SCENES.find((s) => s.id === boardScene)?.style ?? BOARD_SCENES[0].style
                      }`}
                    >
                      {placedStickers.map((sticker) => (
                        <motion.div
                          key={sticker.id}
                          drag
                          dragMomentum={false}
                          initial={{ scale: 0.5 }}
                          animate={{ scale: 1 }}
                          className="absolute text-5xl cursor-grab active:cursor-grabbing select-none drop-shadow-sm"
                          style={{ x: sticker.x, y: sticker.y }}
                          onDragEnd={(_, info) => {
                            setPlacedStickers((prev) =>
                              prev.map((s) =>
                                s.id === sticker.id ? { ...s, x: s.x + info.offset.x, y: s.y + info.offset.y } : s
                              )
                            );
                          }}
                        >
                          {sticker.emoji}
                        </motion.div>
                      ))}
                      {placedStickers.length > 0 && (
                        <button
                          onClick={() => setPlacedStickers([])}
                          className="absolute bottom-3 right-3 bg-white/90 text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer shadow-xs"
                        >
                          {language === 'en-IN' ? 'Clear Board' : language === 'hi-IN' ? 'बोर्ड साफ़ करें' : 'બોર્ડ સાફ કરો'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Explorer Profile Modal */}
        <AnimatePresence>
          {showProfile && (
            <ProfileModal
              language={language}
              profile={profile}
              score={score}
              streak={streak}
              stats={activityStats}
              activities={ACTIVITIES}
              unlockedStickerCount={unlockedStickers.length}
              onSave={handleSaveProfile}
              onClose={() => setShowProfile(false)}
            />
          )}
        </AnimatePresence>

        {/* Parent Progress Corner Modal */}
        <AnimatePresence>
          {showParent && (
            <ParentCornerModal
              language={language}
              activities={ACTIVITIES}
              stats={activityStats}
              score={score}
              streak={streak}
              onResetProgress={handleResetProgress}
              onClose={() => setShowParent(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
