import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';

interface Item {
  emoji: string;
  en: string;
  hi: string;
  gu: string;
}

const THEMES: Record<string, Item[]> = {
  animals: [
    { emoji: '🦁', en: 'Lion', hi: 'शेर', gu: 'સિંહ' },
    { emoji: '🐘', en: 'Elephant', hi: 'हाथी', gu: 'હાથી' },
    { emoji: '🦒', en: 'Giraffe', hi: 'जिराफ़', gu: 'જિરાફ' },
    { emoji: '🐧', en: 'Penguin', hi: 'पेंगुइन', gu: 'પેંગ્વિન' },
    { emoji: '🦊', en: 'Fox', hi: 'लोमड़ी', gu: 'શિયાળ' },
    { emoji: '🐢', en: 'Turtle', hi: 'कछुआ', gu: 'કાચબો' },
    { emoji: '🦋', en: 'Butterfly', hi: 'तितली', gu: 'પતંગિયું' },
    { emoji: '🐬', en: 'Dolphin', hi: 'डॉल्फ़िन', gu: 'ડોલ્ફિન' },
  ],
  fruits: [
    { emoji: '🍎', en: 'Apple', hi: 'सेब', gu: 'સફરજન' },
    { emoji: '🍌', en: 'Banana', hi: 'केला', gu: 'કેળું' },
    { emoji: '🥭', en: 'Mango', hi: 'आम', gu: 'કેરી' },
    { emoji: '🍓', en: 'Strawberry', hi: 'स्ट्रॉबेरी', gu: 'સ્ટ્રોબેરી' },
    { emoji: '🍇', en: 'Grapes', hi: 'अंगूर', gu: 'દ્રાક્ષ' },
    { emoji: '🍉', en: 'Watermelon', hi: 'तरबूज़', gu: 'તડબૂચ' },
    { emoji: '🍍', en: 'Pineapple', hi: 'अनानास', gu: 'અનાનસ' },
    { emoji: '🍊', en: 'Orange', hi: 'संतरा', gu: 'નારંગી' },
  ],
  toys: [
    { emoji: '🚀', en: 'Rocket', hi: 'रॉकेट', gu: 'રોકેટ' },
    { emoji: '🧸', en: 'Teddy', hi: 'टेडी', gu: 'ટેડી' },
    { emoji: '🚂', en: 'Train', hi: 'ट्रेन', gu: 'ટ્રેન' },
    { emoji: '🎈', en: 'Balloon', hi: 'गुब्बारा', gu: 'ફુગ્ગો' },
    { emoji: '🎨', en: 'Paint', hi: 'रंग', gu: 'રંગ' },
    { emoji: '⚽', en: 'Ball', hi: 'गेंद', gu: 'દડો' },
    { emoji: '🪁', en: 'Kite', hi: 'पतंग', gu: 'પતંગ' },
    { emoji: '🎸', en: 'Guitar', hi: 'गिटार', gu: 'ગિટાર' },
  ],
  vehicles: [
    { emoji: '🚗', en: 'Car', hi: 'कार', gu: 'કાર' },
    { emoji: '🚌', en: 'Bus', hi: 'बस', gu: 'બસ' },
    { emoji: '✈️', en: 'Airplane', hi: 'हवाई जहाज़', gu: 'વિમાન' },
    { emoji: '🚁', en: 'Helicopter', hi: 'हेलीकॉप्टर', gu: 'હેલિકોપ્ટર' },
    { emoji: '🚲', en: 'Bicycle', hi: 'साइकिल', gu: 'સાયકલ' },
    { emoji: '🚢', en: 'Ship', hi: 'जहाज़', gu: 'વહાણ' },
    { emoji: '🚒', en: 'Fire Truck', hi: 'दमकल', gu: 'ફાયર ટ્રક' },
    { emoji: '🚜', en: 'Tractor', hi: 'ट्रैक्टर', gu: 'ટ્રેક્ટર' },
  ],
};

const THEME_KEYS = Object.keys(THEMES);
const TOTAL_ROUNDS = 6;

const TRANSLATIONS = {
  'en-IN': {
    title: "What's Missing?",
    memorize: 'Remember all these items!',
    guess: 'Which item disappeared?',
    ready: 'Hide One Now!',
    countdown: (s: number) => `Hiding in ${s}s...`,
    correct: (name: string) => `Yes! ${name} disappeared!`,
    replay: 'Play Again',
  },
  'hi-IN': {
    title: 'क्या गायब है?',
    memorize: 'इन सभी चीज़ों को याद रखें!',
    guess: 'कौन सी चीज़ गायब हो गई?',
    ready: 'अब एक छिपाएँ!',
    countdown: (s: number) => `${s} सेकंड में छिपेगा...`,
    correct: (name: string) => `सही! ${name} गायब था!`,
    replay: 'फिर से खेलें',
  },
  'gu-IN': {
    title: 'શું ગુમ છે?',
    memorize: 'આ બધી વસ્તુઓ યાદ રાખો!',
    guess: 'કઈ વસ્તુ ગાયબ થઈ ગઈ?',
    ready: 'હવે એક છુપાવો!',
    countdown: (s: number) => `${s} સેકન્ડમાં છુપાશે...`,
    correct: (name: string) => `સાચું! ${name} ગાયબ હતું!`,
    replay: 'ફરીથી રમો',
  },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function WhatsMissing({ language, onComplete, onBack, onScore }: ActivityProps) {
  const t = TRANSLATIONS[language];
  const labelKey = language === 'en-IN' ? 'en' : language === 'hi-IN' ? 'hi' : 'gu';

  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'memorize' | 'guess' | 'revealed'>('memorize');
  const [countdown, setCountdown] = useState(4);
  const [items, setItems] = useState<Item[]>([]);
  const [missingItem, setMissingItem] = useState<Item | null>(null);
  const [options, setOptions] = useState<Item[]>([]);
  const [wrongEmoji, setWrongEmoji] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const setupRound = useCallback(
    (roundIndex: number) => {
      const themeKey = THEME_KEYS[roundIndex % THEME_KEYS.length];
      const pool = shuffle(THEMES[themeKey]);
      const count = roundIndex < 2 ? 4 : roundIndex < 4 ? 5 : 6;
      const shown = pool.slice(0, count);
      const missing = shown[Math.floor(Math.random() * shown.length)];
      const extraDistractors = pool.slice(count, count + 1);
      const otherShown = shuffle(shown.filter((i) => i.emoji !== missing.emoji)).slice(0, 2);
      const choices = shuffle([missing, ...otherShown, ...extraDistractors]);

      setItems(shown);
      setMissingItem(missing);
      setOptions(choices);
      setPhase('memorize');
      setCountdown(4);
      setWrongEmoji(null);
      playAudio(t.memorize, language);
    },
    [language, t.memorize]
  );

  useEffect(() => {
    setRound(0);
    setIsDone(false);
    setupRound(0);
  }, [language, setupRound]);

  useEffect(() => {
    if (phase !== 'memorize') return;
    if (countdown <= 0) {
      setPhase('guess');
      playSfx('step');
      playAudio(t.guess, language);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, countdown, language, t.guess]);

  const handleGuess = (choice: Item) => {
    if (phase !== 'guess' || !missingItem || isDone) return;

    if (choice.emoji === missingItem.emoji) {
      setPhase('revealed');
      playFeedback(true, language);
      playAudio(t.correct(missingItem[labelKey]), language);
      confetti({ particleCount: 50, spread: 65, origin: { y: 0.6 } });
      onScore?.(10);

      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          setIsDone(true);
          playSfx('win');
          onComplete();
        } else {
          const next = round + 1;
          setRound(next);
          setupRound(next);
        }
      }, 1100);
    } else {
      playFeedback(false, language);
      setWrongEmoji(choice.emoji);
      setTimeout(() => setWrongEmoji((prev) => (prev === choice.emoji ? null : prev)), 450);
    }
  };

  return (
    <div>
      <ActivityHeader
        title={t.title}
        instruction={phase === 'memorize' ? t.memorize : t.guess}
        language={language}
        onBack={onBack}
        progress={{ current: Math.min(round + (isDone ? 1 : 0), TOTAL_ROUNDS), total: TOTAL_ROUNDS }}
      />

      <div className="bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-center gap-3 mb-5">
          {phase === 'memorize' ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 bg-white px-4 py-1.5 rounded-full border border-amber-200 shadow-xs">
                <Eye size={16} />
                {t.countdown(countdown)}
              </span>
              <button
                onClick={() => setCountdown(0)}
                className="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-full cursor-pointer"
              >
                {t.ready}
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-800 bg-white px-4 py-1.5 rounded-full border border-indigo-200 shadow-xs">
              <EyeOff size={16} />
              {phase === 'revealed' && missingItem ? t.correct(missingItem[labelKey]) : t.guess}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto mb-6">
          {items.map((item) => {
            const isHidden = phase === 'guess' && missingItem?.emoji === item.emoji;
            const isRevealed = phase === 'revealed' && missingItem?.emoji === item.emoji;
            return (
              <motion.div
                key={item.emoji}
                layout
                animate={{
                  scale: isRevealed ? [1, 1.12, 1] : 1,
                }}
                transition={{ duration: 0.35 }}
                className={`h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center shadow-sm transition-colors ${
                  isHidden
                    ? 'bg-indigo-50 border-dashed border-indigo-400 text-indigo-400'
                    : isRevealed
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-white border-amber-200 text-slate-800'
                }`}
              >
                {isHidden ? (
                  <span className="text-4xl font-black">?</span>
                ) : (
                  <>
                    <span className="text-4xl sm:text-5xl mb-1">{item.emoji}</span>
                    <span className="text-xs sm:text-sm font-bold">{item[labelKey]}</span>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>

        {phase !== 'memorize' && !isDone && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            {options.map((opt) => {
              const isWrong = wrongEmoji === opt.emoji;
              const isRight = phase === 'revealed' && missingItem?.emoji === opt.emoji;
              return (
                <motion.button
                  key={opt.emoji}
                  type="button"
                  onClick={() => handleGuess(opt)}
                  animate={isWrong ? { x: [0, -6, 6, -4, 0] } : {}}
                  transition={{ duration: 0.25 }}
                  className={`p-3 rounded-2xl border-2 font-bold flex flex-col items-center gap-1 cursor-pointer transition-all shadow-xs ${
                    isRight
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : isWrong
                        ? 'bg-rose-100 border-rose-400 text-rose-800'
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-slate-800'
                  }`}
                >
                  <span className="text-3xl">{opt.emoji}</span>
                  <span className="text-xs sm:text-sm">{opt[labelKey]}</span>
                </motion.button>
              );
            })}
          </div>
        )}

        {isDone && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => {
                setRound(0);
                setIsDone(false);
                setupRound(0);
              }}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-md hover:bg-indigo-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={18} />
              {t.replay}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
