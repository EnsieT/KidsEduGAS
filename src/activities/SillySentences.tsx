import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Shuffle, Volume2, RotateCcw } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Sentence Studio',
    buildInst: 'Build a 4-part story sentence and read it aloud!',
    fixInst: 'Tap the words in order to make a real sentence!',
    read: 'Read Sentence',
    shuffle: 'Shuffle',
    reset: 'Clear',
    modes: { unscramble: 'Unscramble Challenge', create: 'Silly Story Maker' },
    who: 'Who',
    action: 'Action',
    what: 'What',
    where: 'Where',
  },
  'hi-IN': {
    title: 'वाक्य स्टूडियो',
    buildInst: '4 हिस्सों से मजेदार वाक्य बनाएँ और सुनें!',
    fixInst: 'सही वाक्य बनाने के लिए शब्दों को सही क्रम में चुनें!',
    read: 'वाक्य सुनें',
    shuffle: 'बदलें',
    reset: 'साफ़ करें',
    modes: { unscramble: 'वाक्य सुलझाएँ', create: 'कहानी बनाएँ' },
    who: 'कौन',
    action: 'क्रिया',
    what: 'क्या',
    where: 'कहाँ',
  },
  'gu-IN': {
    title: 'વાક્ય સ્ટુડિયો',
    buildInst: '4 ભાગો જોડીને રમુજી વાક્ય બનાવો અને વાંચો!',
    fixInst: 'સાચું વાક્ય બનાવવા શબ્દોને યોગ્ય ક્રમમાં ગોઠવો!',
    read: 'વાક્ય સાંભળો',
    shuffle: 'બદલો',
    reset: 'સાફ કરો',
    modes: { unscramble: 'વાક્ય ગોઠવો', create: 'વાર્તા બનાવો' },
    who: 'કોણ',
    action: 'ક્રિયા',
    what: 'શું',
    where: 'ક્યાં',
  },
};

const SUBJECTS = [
  { text: 'The clever fox', emoji: '🦊' },
  { text: 'A brave astronaut', emoji: '👩‍🚀' },
  { text: 'My pet dinosaur', emoji: '🦖' },
  { text: 'The sleepy panda', emoji: '🐼' },
  { text: 'A tiny robot', emoji: '🤖' },
  { text: 'The curious owl', emoji: '🦉' },
];

const VERBS = [
  { text: 'is baking', emoji: '🧁' },
  { text: 'is juggling', emoji: '🤹' },
  { text: 'is painting', emoji: '🎨' },
  { text: 'is chasing', emoji: '🏃' },
  { text: 'is reading', emoji: '📖' },
  { text: 'is building', emoji: '🧱' },
];

const OBJECTS = [
  { text: 'a giant pizza', emoji: '🍕' },
  { text: 'a shiny rocket', emoji: '🚀' },
  { text: 'a magic book', emoji: '✨' },
  { text: 'three spicy tacos', emoji: '🌮' },
  { text: 'a rainbow kite', emoji: '🪁' },
  { text: 'a wooden boat', emoji: '⛵' },
];

const PLACES = [
  { text: 'on the moon.', emoji: '🌕' },
  { text: 'in the library.', emoji: '📚' },
  { text: 'at the beach.', emoji: '🏖️' },
  { text: 'under a tree.', emoji: '🌳' },
  { text: 'inside a castle.', emoji: '🏰' },
  { text: 'on a mountain.', emoji: '🏔️' },
];

const PUZZLE_SENTENCES = [
  { words: ['The', 'big', 'dog', 'runs', 'fast.'], emoji: '🐶' },
  { words: ['I', 'see', 'a', 'bright', 'star.'], emoji: '⭐' },
  { words: ['She', 'likes', 'to', 'read', 'books.'], emoji: '📖' },
  { words: ['The', 'green', 'frog', 'can', 'jump.'], emoji: '🐸' },
  { words: ['We', 'sail', 'on', 'blue', 'water.'], emoji: '⛵' },
  { words: ['My', 'red', 'kite', 'flies', 'high.'], emoji: '🪁' },
];

const TOTAL_PUZZLES = 5;

export default function SillySentences({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<'unscramble' | 'create'>('unscramble');
  const [puzzles] = useState(() => [...PUZZLE_SENTENCES].sort(() => Math.random() - 0.5).slice(0, TOTAL_PUZZLES));
  const [round, setRound] = useState(0);
  const [wordBank, setWordBank] = useState<{ id: number; word: string; used: boolean }[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);

  const [subjectIdx, setSubjectIdx] = useState(0);
  const [verbIdx, setVerbIdx] = useState(0);
  const [objectIdx, setObjectIdx] = useState(0);
  const [placeIdx, setPlaceIdx] = useState(0);
  const [readCount, setReadCount] = useState(0);

  const t = TRANSLATIONS[language];
  const currentPuzzle = puzzles[round];
  const instruction = mode === 'unscramble' ? t.fixInst : t.buildInst;

  useEffect(() => {
    if (mode === 'unscramble' && currentPuzzle) {
      const scrambled = currentPuzzle.words
        .map((word, idx) => ({ id: idx, word, used: false }))
        .sort(() => Math.random() - 0.5);
      setWordBank(scrambled);
      setPicked([]);
    }
    playAudio(instruction, language);
  }, [mode, round, currentPuzzle, language, instruction]);

  const handleWordTap = (id: number) => {
    if (locked) return;
    const item = wordBank.find((w) => w.id === id);
    if (!item || item.used) return;

    const nextPicked = [...picked, id];
    setPicked(nextPicked);
    setWordBank((prev) => prev.map((w) => (w.id === id ? { ...w, used: true } : w)));
    playAudio(item.word, 'en-IN');

    if (nextPicked.length === currentPuzzle.words.length) {
      const built = nextPicked.map((pid) => wordBank.find((w) => w.id === pid)?.word).join(' ');
      const target = currentPuzzle.words.join(' ');
      if (built === target) {
        setLocked(true);
        confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
        playAudio(target, 'en-IN');
        if (onScore) onScore(15);

        const nextRound = round + 1;
        setTimeout(() => {
          if (nextRound >= TOTAL_PUZZLES) {
            onComplete();
          } else {
            setRound(nextRound);
            setLocked(false);
          }
        }, 2000);
      } else {
        setTimeout(() => {
          playFeedback(false, language);
          setPicked([]);
          setWordBank((prev) => prev.map((w) => ({ ...w, used: false })));
        }, 650);
      }
    }
  };

  const handlePickedTap = (idx: number) => {
    if (locked) return;
    const removedId = picked[idx];
    setPicked((prev) => prev.filter((_, i) => i !== idx));
    setWordBank((prev) => prev.map((w) => (w.id === removedId ? { ...w, used: false } : w)));
  };

  const handleShuffle = () => {
    setSubjectIdx(Math.floor(Math.random() * SUBJECTS.length));
    setVerbIdx(Math.floor(Math.random() * VERBS.length));
    setObjectIdx(Math.floor(Math.random() * OBJECTS.length));
    setPlaceIdx(Math.floor(Math.random() * PLACES.length));
  };

  const handleReadStory = () => {
    const sentence = `${SUBJECTS[subjectIdx].text} ${VERBS[verbIdx].text} ${OBJECTS[objectIdx].text} ${PLACES[placeIdx].text}`;
    playAudio(sentence, 'en-IN');
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    if (onScore) onScore(5);
    setReadCount((prev) => {
      const next = prev + 1;
      if (next >= 5) setTimeout(() => onComplete(), 2200);
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={
          mode === 'unscramble'
            ? { current: round + 1, total: TOTAL_PUZZLES }
            : { current: Math.min(readCount, 5), total: 5 }
        }
      />

      <div className="flex justify-center mb-4">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['unscramble', 'create'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
      </div>

      {mode === 'unscramble' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-7 py-2">
          <div className="text-7xl">{currentPuzzle.emoji}</div>

          {/* Sentence strip */}
          <div className="w-full max-w-2xl min-h-[84px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2.5">
            {picked.length === 0 ? (
              <span className="text-slate-400 font-medium text-base">
                {language === 'en-IN' ? 'Tap words below in order...' : '...'}
              </span>
            ) : (
              picked.map((id, idx) => {
                const item = wordBank.find((w) => w.id === id);
                return (
                  <motion.button
                    key={id}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => handlePickedTap(idx)}
                    className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xl shadow-xs cursor-pointer hover:bg-indigo-700"
                  >
                    {item?.word}
                  </motion.button>
                );
              })
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
            {wordBank.map((item) => (
              <motion.button
                key={item.id}
                whileHover={item.used ? {} : { scale: 1.05 }}
                whileTap={item.used ? {} : { scale: 0.95 }}
                disabled={item.used}
                onClick={() => handleWordTap(item.id)}
                className={`px-5 py-3 rounded-xl text-xl font-bold border-2 transition-all ${
                  item.used
                    ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 shadow-xs cursor-pointer'
                }`}
              >
                {item.word}
              </motion.button>
            ))}
          </div>

          {picked.length > 0 && (
            <button
              onClick={() => {
                setPicked([]);
                setWordBank((prev) => prev.map((w) => ({ ...w, used: false })));
              }}
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RotateCcw size={15} />
              {t.reset}
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-4xl">
            {[
              { label: t.who, item: SUBJECTS[subjectIdx], onClick: () => setSubjectIdx((p) => (p + 1) % SUBJECTS.length), bg: 'bg-rose-50 border-rose-200 text-rose-800' },
              { label: t.action, item: VERBS[verbIdx], onClick: () => setVerbIdx((p) => (p + 1) % VERBS.length), bg: 'bg-sky-50 border-sky-200 text-sky-800' },
              { label: t.what, item: OBJECTS[objectIdx], onClick: () => setObjectIdx((p) => (p + 1) % OBJECTS.length), bg: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
              { label: t.where, item: PLACES[placeIdx], onClick: () => setPlaceIdx((p) => (p + 1) % PLACES.length), bg: 'bg-amber-50 border-amber-200 text-amber-800' },
            ].map((part) => (
              <motion.button
                key={part.label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={part.onClick}
                className={`${part.bg} border-2 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-xs cursor-pointer`}
              >
                <span className="text-xs font-bold opacity-70">{part.label}</span>
                <span className="text-4xl">{part.item.emoji}</span>
                <span className="text-lg font-extrabold text-center">{part.item.text}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleShuffle}
              className="px-6 py-3 bg-white text-slate-700 border-2 border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <Shuffle size={18} />
              {t.shuffle}
            </button>
            <button
              onClick={handleReadStory}
              className="px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Volume2 size={18} />
              {t.read}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
