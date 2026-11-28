import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

const PAIRS_POOL = [
  { key: 'dog', emoji: '🐶', word: 'Dog' },
  { key: 'cat', emoji: '🐱', word: 'Cat' },
  { key: 'fox', emoji: '🦊', word: 'Fox' },
  { key: 'owl', emoji: '🦉', word: 'Owl' },
  { key: 'frog', emoji: '🐸', word: 'Frog' },
  { key: 'lion', emoji: '🦁', word: 'Lion' },
  { key: 'bear', emoji: '🐻', word: 'Bear' },
  { key: 'duck', emoji: '🦆', word: 'Duck' },
  { key: 'fish', emoji: '🐟', word: 'Fish' },
  { key: 'bee', emoji: '🐝', word: 'Bee' },
];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Memory Match',
    instruction: 'Flip two cards to find every matching pair!',
    wordInst: 'Match each picture card with its English word card!',
    moves: 'Moves',
    modes: { word: 'Word + Picture (12)', medium: '6 Pairs (12)', master: 'Master (16)' },
  },
  'hi-IN': {
    title: 'याददाश्त का खेल',
    instruction: 'सभी सही जोड़े खोजने के लिए कार्ड पलटें!',
    wordInst: 'चित्र को उसके सही अंग्रेजी शब्द से मिलाएँ!',
    moves: 'चालें',
    modes: { word: 'शब्द + चित्र (12)', medium: '6 जोड़े (12)', master: 'मास्टर (16)' },
  },
  'gu-IN': {
    title: 'યાદશક્તિની રમત',
    instruction: 'બધી સાચી જોડીઓ શોધવા કાર્ડ ફેરવો!',
    wordInst: 'ચિત્રને તેના સાચા અંગ્રેજી શબ્દ સાથે મેળવો!',
    moves: 'ચાલ',
    modes: { word: 'શબ્દ + ચિત્ર (12)', medium: '6 જોડી (12)', master: 'માસ્ટર (16)' },
  },
};

type MemoryMode = 'word' | 'medium' | 'master';

interface Card {
  id: number;
  pairKey: string;
  display: string;
  isWord: boolean;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function Memory({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<MemoryMode>('word');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const t = TRANSLATIONS[language];

  const instruction = mode === 'word' ? t.wordInst : t.instruction;

  const generateDeck = useCallback((m: MemoryMode) => {
    const pairCount = m === 'master' ? 8 : 6;
    const picked = [...PAIRS_POOL].sort(() => Math.random() - 0.5).slice(0, pairCount);
    const raw: Omit<Card, 'id'>[] = [];
    for (const p of picked) {
      raw.push({ pairKey: p.key, display: p.emoji, isWord: false, isFlipped: false, isMatched: false });
      raw.push({
        pairKey: p.key,
        display: m === 'word' ? p.word : p.emoji,
        isWord: m === 'word',
        isFlipped: false,
        isMatched: false,
      });
    }
    const shuffled = raw.sort(() => Math.random() - 0.5).map((c, idx) => ({ ...c, id: idx }));
    setCards(shuffled);
    setFlippedIndices([]);
    setIsLocked(false);
    setMoves(0);
  }, []);

  useEffect(() => {
    generateDeck(mode);
    playAudio(instruction, language);
  }, [mode, generateDeck, language, instruction]);

  const handleCardClick = (index: number) => {
    if (isLocked || cards[index].isFlipped || cards[index].isMatched) return;

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    const newCards = [...cards];
    newCards[index] = { ...newCards[index], isFlipped: true };
    setCards(newCards);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      setMoves((m) => m + 1);
      const [first, second] = newFlipped;

      if (newCards[first].pairKey === newCards[second].pairKey) {
        setTimeout(() => {
          const matchedCards = newCards.map((c, idx) =>
            idx === first || idx === second ? { ...c, isMatched: true } : c
          );
          setCards(matchedCards);
          setFlippedIndices([]);
          setIsLocked(false);

          if (matchedCards.every((c) => c.isMatched)) {
            confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
            playFeedback(true, language);
            if (onScore) onScore(mode === 'master' ? 25 : 20);
            setTimeout(() => onComplete(), 1800);
          } else {
            playAudio('Match!', 'en-IN');
          }
        }, 400);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) => (idx === first || idx === second ? { ...c, isFlipped: false } : c))
          );
          setFlippedIndices([]);
          setIsLocked(false);
        }, 850);
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader title={t.title} instruction={instruction} language={language} onBack={onBack} />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['word', 'medium', 'master'] as MemoryMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>

        <div className="text-sm font-bold text-slate-600 font-mono-num">
          {t.moves}: <span className="text-slate-900">{moves}</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center py-2">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4 w-full max-w-xl">
          {cards.map((card, i) => {
            const open = card.isFlipped || card.isMatched;
            return (
              <motion.button
                key={card.id}
                whileHover={open ? {} : { scale: 1.04 }}
                whileTap={open ? {} : { scale: 0.96 }}
                onClick={() => handleCardClick(i)}
                className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
                  card.isMatched
                    ? 'bg-emerald-50 border-emerald-300'
                    : open
                      ? 'bg-white border-cyan-400'
                      : 'bg-cyan-600 border-cyan-700 hover:bg-cyan-700'
                }`}
              >
                {open ? (
                  <span
                    className={
                      card.isWord
                        ? 'text-lg sm:text-2xl font-extrabold text-slate-800'
                        : 'text-4xl sm:text-5xl'
                    }
                  >
                    {card.display}
                  </span>
                ) : (
                  <span className="text-2xl sm:text-3xl font-extrabold text-white/80">?</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
