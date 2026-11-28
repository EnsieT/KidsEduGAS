import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

interface ColorItem {
  id: string;
  en: string;
  hi: string;
  gu: string;
  hex: string;
}

const PALETTE: Record<string, ColorItem> = {
  red: { id: 'red', en: 'Red', hi: 'लाल', gu: 'લાલ', hex: '#ef4444' },
  yellow: { id: 'yellow', en: 'Yellow', hi: 'पीला', gu: 'પીળો', hex: '#eab308' },
  blue: { id: 'blue', en: 'Blue', hi: 'नीला', gu: 'વાદળી', hex: '#3b82f6' },
  white: { id: 'white', en: 'White', hi: 'सफ़ेद', gu: 'સફેદ', hex: '#f8fafc' },
  black: { id: 'black', en: 'Black', hi: 'काला', gu: 'કાળો', hex: '#1e293b' },
  orange: { id: 'orange', en: 'Orange', hi: 'नारंगी', gu: 'નારંગી', hex: '#f97316' },
  green: { id: 'green', en: 'Green', hi: 'हरा', gu: 'લીલો', hex: '#22c55e' },
  purple: { id: 'purple', en: 'Purple', hi: 'बैंगनी', gu: 'જાંબલી', hex: '#9333ea' },
  pink: { id: 'pink', en: 'Pink', hi: 'गुलाबी', gu: 'ગુલાબી', hex: '#ec4899' },
  grey: { id: 'grey', en: 'Grey', hi: 'स्लेटी', gu: 'રાખોડી', hex: '#94a3b8' },
  teal: { id: 'teal', en: 'Teal', hi: 'नील-हरा', gu: 'ટીલ', hex: '#14b8a6' },
  brown: { id: 'brown', en: 'Brown', hi: 'भूरा', gu: 'કથ્થઈ', hex: '#92400e' },
  indigo: { id: 'indigo', en: 'Indigo', hi: 'जामुनी', gu: 'ગળી', hex: '#4338ca' },
  gold: { id: 'gold', en: 'Gold', hi: 'सुनहरा', gu: 'સોનેરી', hex: '#d97706' },
};

const MIX_RECIPES = [
  { c1: 'red', c2: 'yellow', result: 'orange' },
  { c1: 'blue', c2: 'yellow', result: 'green' },
  { c1: 'red', c2: 'blue', result: 'purple' },
  { c1: 'red', c2: 'white', result: 'pink' },
  { c1: 'black', c2: 'white', result: 'grey' },
  { c1: 'blue', c2: 'green', result: 'teal' },
  { c1: 'red', c2: 'green', result: 'brown' },
];

const WORD_CHALLENGES = ['purple', 'orange', 'teal', 'brown', 'indigo', 'pink', 'grey', 'green'];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Color Lab',
    mixInst: 'Mix the two paint colors! What new color do they make?',
    readInst: 'Read the color word carefully and tap the matching swatch!',
  },
  'hi-IN': {
    title: 'रंग प्रयोगशाला',
    mixInst: 'दोनों रंगों को मिलाएँ! कौन सा नया रंग बनेगा?',
    readInst: 'रंग का नाम पढ़ें और सही रंग चुनें!',
  },
  'gu-IN': {
    title: 'રંગ પ્રયોગશાળા',
    mixInst: 'બે રંગો ભેગા કરો! કયો નવો રંગ બનશે?',
    readInst: 'રંગનું નામ વાંચો અને સાચો રંગ પસંદ કરો!',
  },
};

type Question =
  | { type: 'mix'; c1: ColorItem; c2: ColorItem; answer: ColorItem; options: ColorItem[] }
  | { type: 'read'; answer: ColorItem; options: ColorItem[] };

const TOTAL_ROUNDS = 6;

function buildColorOptions(answer: ColorItem): ColorItem[] {
  const pool = Object.values(PALETTE).filter((c) => c.id !== answer.id && c.id !== 'white');
  const distractors = pool.sort(() => Math.random() - 0.5).slice(0, 3);
  return [answer, ...distractors].sort(() => Math.random() - 0.5);
}

function createQuestions(): Question[] {
  const mixes = [...MIX_RECIPES].sort(() => Math.random() - 0.5).slice(0, 4);
  const words = [...WORD_CHALLENGES].sort(() => Math.random() - 0.5).slice(0, 2);

  const mixQs: Question[] = mixes.map((m) => ({
    type: 'mix',
    c1: PALETTE[m.c1],
    c2: PALETTE[m.c2],
    answer: PALETTE[m.result],
    options: buildColorOptions(PALETTE[m.result]),
  }));

  const readQs: Question[] = words.map((w) => ({
    type: 'read',
    answer: PALETTE[w],
    options: buildColorOptions(PALETTE[w]),
  }));

  return [...mixQs, ...readQs];
}

export default function Colors({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [questions] = useState<Question[]>(() => createQuestions());
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const q = questions[round];
  const label = (c: ColorItem) => (language === 'hi-IN' ? c.hi : language === 'gu-IN' ? c.gu : c.en);
  const instruction = q.type === 'mix' ? t.mixInst : t.readInst;

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, language, instruction]);

  const handleSelect = (opt: ColorItem) => {
    if (locked) return;
    if (opt.id === q.answer.id) {
      setLocked(true);
      setWrongId(null);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      playFeedback(true, language);
      if (onScore) onScore(10);

      const nextRound = round + 1;
      setTimeout(() => {
        if (nextRound >= TOTAL_ROUNDS) {
          onComplete();
        } else {
          setRound(nextRound);
          setLocked(false);
        }
      }, 1200);
    } else {
      setWrongId(opt.id);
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

      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-4">
        {q.type === 'mix' ? (
          <div className="flex items-center justify-center gap-4 sm:gap-7 flex-wrap bg-slate-50 border border-slate-200 px-6 sm:px-10 py-6 rounded-3xl">
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-slate-300 shadow-sm"
                style={{ backgroundColor: q.c1.hex }}
              />
              <span className="text-sm font-bold text-slate-700">{label(q.c1)}</span>
            </div>
            <span className="text-3xl font-extrabold text-slate-400">+</span>
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-slate-300 shadow-sm"
                style={{ backgroundColor: q.c2.hex }}
              />
              <span className="text-sm font-bold text-slate-700">{label(q.c2)}</span>
            </div>
            <span className="text-3xl font-extrabold text-slate-400">=</span>
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-indigo-400 bg-white flex items-center justify-center text-3xl font-extrabold text-indigo-500">
                ?
              </div>
              <span className="text-sm font-bold text-slate-400">?</span>
            </div>
          </div>
        ) : (
          <motion.div
            key={q.answer.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl sm:text-6xl font-extrabold text-slate-900 bg-slate-50 border border-slate-200 px-10 py-6 rounded-3xl shadow-xs"
          >
            {label(q.answer)}
          </motion.div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
          {q.options.map((opt) => (
            <motion.button
              key={opt.id}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleSelect(opt)}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 bg-white shadow-sm transition-colors cursor-pointer ${
                wrongId === opt.id ? 'border-rose-400 bg-rose-50' : 'border-slate-200 hover:border-indigo-400'
              }`}
            >
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-slate-200 shadow-inner"
                style={{ backgroundColor: opt.hex }}
              />
              {q.type === 'mix' && (
                <span className="text-base font-bold text-slate-800">{label(opt)}</span>
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
