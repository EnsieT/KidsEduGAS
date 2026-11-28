import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Volume2, RotateCcw } from 'lucide-react';

const SPELL_WORDS = [
  { word: 'FROG', emoji: '🐸', hint: 'A green hopper' },
  { word: 'STAR', emoji: '⭐', hint: 'Shines at night' },
  { word: 'CAKE', emoji: '🎂', hint: 'Birthday treat' },
  { word: 'FISH', emoji: '🐟', hint: 'Swims in water' },
  { word: 'MOON', emoji: '🌙', hint: 'Glows in the sky' },
  { word: 'DUCK', emoji: '🦆', hint: 'Says quack' },
  { word: 'TREE', emoji: '🌳', hint: 'Has green leaves' },
  { word: 'SHIP', emoji: '🚢', hint: 'Sails on the sea' },
  { word: 'LION', emoji: '🦁', hint: 'King of the jungle' },
  { word: 'BEAR', emoji: '🐻', hint: 'Loves honey' },
  { word: 'SUN', emoji: '☀️', hint: 'Bright and warm' },
  { word: 'HAT', emoji: '🎩', hint: 'Worn on your head' },
];

const RHYMES = [
  {
    base: 'CAT',
    baseEmoji: '🐱',
    answer: 'HAT',
    options: [
      { word: 'HAT', emoji: '🎩' },
      { word: 'DOG', emoji: '🐶' },
      { word: 'SUN', emoji: '☀️' },
      { word: 'BUS', emoji: '🚌' },
    ],
  },
  {
    base: 'CAKE',
    baseEmoji: '🎂',
    answer: 'SNAKE',
    options: [
      { word: 'SNAKE', emoji: '🐍' },
      { word: 'FROG', emoji: '🐸' },
      { word: 'MILK', emoji: '🥛' },
      { word: 'BOOK', emoji: '📖' },
    ],
  },
  {
    base: 'STAR',
    baseEmoji: '⭐',
    answer: 'CAR',
    options: [
      { word: 'CAR', emoji: '🚗' },
      { word: 'MOON', emoji: '🌙' },
      { word: 'TREE', emoji: '🌳' },
      { word: 'FISH', emoji: '🐟' },
    ],
  },
  {
    base: 'BEE',
    baseEmoji: '🐝',
    answer: 'TREE',
    options: [
      { word: 'TREE', emoji: '🌳' },
      { word: 'BEAR', emoji: '🐻' },
      { word: 'BIRD', emoji: '🐦' },
      { word: 'DUCK', emoji: '🦆' },
    ],
  },
  {
    base: 'FROG',
    baseEmoji: '🐸',
    answer: 'DOG',
    options: [
      { word: 'DOG', emoji: '🐶' },
      { word: 'PIG', emoji: '🐷' },
      { word: 'ANT', emoji: '🐜' },
      { word: 'OWL', emoji: '🦉' },
    ],
  },
  {
    base: 'MOUSE',
    baseEmoji: '🐭',
    answer: 'HOUSE',
    options: [
      { word: 'HOUSE', emoji: '🏠' },
      { word: 'CHEESE', emoji: '🧀' },
      { word: 'HORSE', emoji: '🐴' },
      { word: 'BOAT', emoji: '⛵' },
    ],
  },
];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Word Builder',
    spellInst: 'Tap the letters in order to spell the word!',
    rhymeInst: (base: string) => `Which word rhymes with ${base}?`,
    modes: { spell: 'Spell It', rhyme: 'Rhyming Words' },
    hear: 'Hear Word',
    clear: 'Reset Letters',
  },
  'hi-IN': {
    title: 'शब्द निर्माण',
    spellInst: 'सही स्पेलिंग बनाने के लिए अक्षरों को क्रम से चुनें!',
    rhymeInst: (base: string) => `कौन सा शब्द ${base} से तुकबंदी करता है?`,
    modes: { spell: 'स्पेलिंग बनाएँ', rhyme: 'तुकबंदी शब्द' },
    hear: 'शब्द सुनें',
    clear: 'फिर से लिखें',
  },
  'gu-IN': {
    title: 'શબ્દ બનાવો',
    spellInst: 'સાચો સ્પેલિંગ બનાવવા અક્ષરો ક્રમમાં દબાવો!',
    rhymeInst: (base: string) => `કયો શબ્દ ${base} સાથે પ્રાસ મેળવે છે?`,
    modes: { spell: 'સ્પેલિંગ બનાવો', rhyme: 'પ્રાસવાળા શબ્દો' },
    hear: 'શબ્દ સાંભળો',
    clear: 'ફરીથી ગોઠવો',
  },
};

const TOTAL_ROUNDS = 5;

export default function WordMatch({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<'spell' | 'rhyme'>('spell');
  const [spellList] = useState(() => [...SPELL_WORDS].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS));
  const [rhymeList] = useState(() =>
    [...RHYMES]
      .sort(() => Math.random() - 0.5)
      .slice(0, TOTAL_ROUNDS)
      .map((r) => ({ ...r, options: [...r.options].sort(() => Math.random() - 0.5) }))
  );
  const [round, setRound] = useState(0);
  const [tiles, setTiles] = useState<{ id: number; char: string; used: boolean }[]>([]);
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [wrongRhyme, setWrongRhyme] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const t = TRANSLATIONS[language];
  const currentSpell = spellList[round];
  const currentRhyme = rhymeList[round];
  const instruction = mode === 'spell' ? t.spellInst : t.rhymeInst(currentRhyme.base);

  useEffect(() => {
    if (mode === 'spell' && currentSpell) {
      const letters = currentSpell.word.split('');
      // Add 1 extra distractor letter for a gentle age 5-6 challenge
      const alphabet = 'AEIOURSTLNMPB';
      let extra = alphabet[Math.floor(Math.random() * alphabet.length)];
      while (letters.includes(extra)) {
        extra = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      const scrambled = [...letters, extra]
        .sort(() => Math.random() - 0.5)
        .map((char, idx) => ({ id: idx, char, used: false }));
      setTiles(scrambled);
      setPickedIds([]);
      playAudio(currentSpell.word.toLowerCase(), 'en-IN');
    } else if (mode === 'rhyme' && currentRhyme) {
      setWrongRhyme(null);
      playAudio(instruction, language);
    }
  }, [mode, round, currentSpell, currentRhyme, language, instruction]);

  const handleModeSwitch = (next: 'spell' | 'rhyme') => {
    setMode(next);
    setRound(0);
    setLocked(false);
    setWrongRhyme(null);
  };

  const advance = () => {
    setLocked(true);
    confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
    playFeedback(true, language);
    if (onScore) onScore(15);

    const nextRound = round + 1;
    setTimeout(() => {
      if (nextRound >= TOTAL_ROUNDS) {
        onComplete();
      } else {
        setRound(nextRound);
        setLocked(false);
      }
    }, 1200);
  };

  const handleTileTap = (tileId: number) => {
    if (locked) return;
    const tile = tiles.find((x) => x.id === tileId);
    if (!tile || tile.used || pickedIds.length >= currentSpell.word.length) return;

    const nextPicked = [...pickedIds, tileId];
    setPickedIds(nextPicked);
    setTiles((prev) => prev.map((x) => (x.id === tileId ? { ...x, used: true } : x)));
    playAudio(tile.char.toLowerCase(), 'en-IN');

    if (nextPicked.length === currentSpell.word.length) {
      const built = nextPicked.map((id) => tiles.find((x) => x.id === id)?.char ?? '').join('');
      if (built === currentSpell.word) {
        advance();
      } else {
        setTimeout(() => {
          playFeedback(false, language);
          setPickedIds([]);
          setTiles((prev) => prev.map((x) => ({ ...x, used: false })));
        }, 500);
      }
    }
  };

  const handleSlotTap = (slotIdx: number) => {
    if (locked) return;
    const removedId = pickedIds[slotIdx];
    if (removedId === undefined) return;
    setPickedIds((prev) => prev.filter((_, i) => i !== slotIdx));
    setTiles((prev) => prev.map((x) => (x.id === removedId ? { ...x, used: false } : x)));
  };

  const handleRhymeTap = (word: string) => {
    if (locked) return;
    if (word === currentRhyme.answer) {
      advance();
    } else {
      setWrongRhyme(word);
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
          {(['spell', 'rhyme'] as const).map((m) => (
            <button
              key={m}
              onClick={() => handleModeSwitch(m)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
      </div>

      {mode === 'spell' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-7 py-2">
          <div className="flex flex-col items-center gap-3">
            <motion.div
              key={currentSpell.word}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-32 h-32 sm:w-40 sm:h-40 bg-slate-50 border border-slate-200 rounded-3xl flex items-center justify-center text-7xl sm:text-8xl shadow-xs"
            >
              {currentSpell.emoji}
            </motion.div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => playAudio(currentSpell.word.toLowerCase(), 'en-IN')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-semibold text-sm hover:bg-amber-100 cursor-pointer"
              >
                <Volume2 size={16} />
                {t.hear}
              </button>
              <button
                onClick={() => {
                  setPickedIds([]);
                  setTiles((prev) => prev.map((x) => ({ ...x, used: false })));
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200 cursor-pointer"
              >
                <RotateCcw size={15} />
                {t.clear}
              </button>
            </div>
          </div>

          {/* Letter Slots */}
          <div className="flex gap-2.5 sm:gap-4">
            {currentSpell.word.split('').map((_, idx) => {
              const id = pickedIds[idx];
              const char = id !== undefined ? tiles.find((x) => x.id === id)?.char : '';
              return (
                <button
                  key={idx}
                  onClick={() => handleSlotTap(idx)}
                  className={`w-14 h-16 sm:w-18 sm:h-20 rounded-2xl border-2 text-3xl sm:text-4xl font-extrabold flex items-center justify-center transition-colors cursor-pointer ${
                    char
                      ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
                  }`}
                >
                  {char || '_'}
                </button>
              );
            })}
          </div>

          {/* Letter Bank */}
          <div className="flex flex-wrap justify-center gap-3">
            {tiles.map((tile) => (
              <motion.button
                key={tile.id}
                whileHover={tile.used ? {} : { scale: 1.06 }}
                whileTap={tile.used ? {} : { scale: 0.94 }}
                disabled={tile.used}
                onClick={() => handleTileTap(tile.id)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-2xl sm:text-3xl font-extrabold border-2 shadow-xs transition-all ${
                  tile.used
                    ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-amber-400 hover:bg-amber-50 cursor-pointer'
                }`}
              >
                {tile.char}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-8 py-2">
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-8 py-5 rounded-3xl">
            <span className="text-6xl">{currentRhyme.baseEmoji}</span>
            <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-wide">
              {currentRhyme.base}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
            {currentRhyme.options.map((opt) => (
              <motion.button
                key={opt.word}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleRhymeTap(opt.word)}
                className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 bg-white shadow-sm cursor-pointer transition-colors ${
                  wrongRhyme === opt.word
                    ? 'border-rose-400 bg-rose-50'
                    : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                <span className="text-5xl">{opt.emoji}</span>
                <span className="text-xl font-extrabold text-slate-800">{opt.word}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
