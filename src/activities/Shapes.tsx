import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

interface Shape2D {
  id: string;
  en: string;
  hi: string;
  gu: string;
  sides: number;
  path: string;
}

const SHAPES_2D: Shape2D[] = [
  { id: 'circle', en: 'Circle', hi: 'गोला', gu: 'વર્તુળ', sides: 0, path: 'M 50,50 m -40,0 a 40,40 0 1,0 80,0 a 40,40 0 1,0 -80,0' },
  { id: 'triangle', en: 'Triangle', hi: 'त्रिभुज', gu: 'ત્રિકોણ', sides: 3, path: 'M 50 12 L 90 88 L 10 88 Z' },
  { id: 'square', en: 'Square', hi: 'वर्ग', gu: 'ચોરસ', sides: 4, path: 'M 15 15 H 85 V 85 H 15 Z' },
  { id: 'rectangle', en: 'Rectangle', hi: 'आयत', gu: 'લંબચોરસ', sides: 4, path: 'M 8 24 H 92 V 76 H 8 Z' },
  { id: 'pentagon', en: 'Pentagon', hi: 'पंचभुज', gu: 'પંચકોણ', sides: 5, path: 'M 50 10 L 90 38 L 74 88 L 26 88 L 10 38 Z' },
  { id: 'hexagon', en: 'Hexagon', hi: 'षट्भुज', gu: 'ષટ્કોણ', sides: 6, path: 'M 30 14 L 70 14 L 92 50 L 70 86 L 30 86 L 8 50 Z' },
  { id: 'octagon', en: 'Octagon', hi: 'अष्टभुज', gu: 'અષ્ટકોણ', sides: 8, path: 'M 33 10 L 67 10 L 90 33 L 90 67 L 67 90 L 33 90 L 10 67 L 10 33 Z' },
  { id: 'diamond', en: 'Diamond', hi: 'हीरा', gu: 'હીરો', sides: 4, path: 'M 50 8 L 86 50 L 50 92 L 14 50 Z' },
];

interface Shape3D {
  id: string;
  en: string;
  hi: string;
  gu: string;
  emoji: string;
  exampleEn: string;
}

const SHAPES_3D: Shape3D[] = [
  { id: 'cube', en: 'Cube', hi: 'घन (Cube)', gu: 'ઘન (Cube)', emoji: '🎲', exampleEn: 'Dice' },
  { id: 'sphere', en: 'Sphere', hi: 'गोला (Sphere)', gu: 'ગોળો (Sphere)', emoji: '🏀', exampleEn: 'Basketball' },
  { id: 'cone', en: 'Cone', hi: 'शंकु (Cone)', gu: 'શંકુ (Cone)', emoji: '🍦', exampleEn: 'Ice Cream Cone' },
  { id: 'cylinder', en: 'Cylinder', hi: 'बेलन (Cylinder)', gu: 'નળાકાર (Cylinder)', emoji: '🥫', exampleEn: 'Can' },
];

const TRANSLATIONS = {
  'en-IN': {
    title: 'Shapes & 3D',
    findByName: (name: string) => `Tap the ${name}!`,
    findBySides: (sides: number) => `Which shape has ${sides} straight sides?`,
    find3D: (name: string) => `Which real-life object is shaped like a ${name}?`,
  },
  'hi-IN': {
    title: 'आकार और 3D',
    findByName: (name: string) => `${name} को चुनें!`,
    findBySides: (sides: number) => `किस आकृति की ${sides} सीधी भुजाएँ होती हैं?`,
    find3D: (name: string) => `कौन सी चीज़ ${name} के आकार की है?`,
  },
  'gu-IN': {
    title: 'આકાર અને 3D',
    findByName: (name: string) => `${name} પસંદ કરો!`,
    findBySides: (sides: number) => `કયા આકારની ${sides} સીધી બાજુઓ હોય છે?`,
    find3D: (name: string) => `કઈ વસ્તુનો આકાર ${name} જેવો છે?`,
  },
};

type Question =
  | { kind: 'name'; target: Shape2D; options: Shape2D[] }
  | { kind: 'sides'; target: Shape2D; options: Shape2D[] }
  | { kind: '3d'; target: Shape3D; options: Shape3D[] };

const TOTAL_ROUNDS = 6;

function buildQuestions(): Question[] {
  const qs: Question[] = [];
  const nameTargets = ['hexagon', 'pentagon', 'octagon', 'rectangle', 'diamond'].sort(() => Math.random() - 0.5).slice(0, 2);
  for (const id of nameTargets) {
    const target = SHAPES_2D.find((s) => s.id === id)!;
    const distractors = SHAPES_2D.filter((s) => s.id !== id).sort(() => Math.random() - 0.5).slice(0, 3);
    qs.push({ kind: 'name', target, options: [target, ...distractors].sort(() => Math.random() - 0.5) });
  }

  const sideTargets = ['triangle', 'pentagon', 'hexagon', 'octagon'].sort(() => Math.random() - 0.5).slice(0, 2);
  for (const id of sideTargets) {
    const target = SHAPES_2D.find((s) => s.id === id)!;
    const distractors = SHAPES_2D.filter((s) => s.sides !== target.sides).sort(() => Math.random() - 0.5).slice(0, 3);
    qs.push({ kind: 'sides', target, options: [target, ...distractors].sort(() => Math.random() - 0.5) });
  }

  const targets3D = [...SHAPES_3D].sort(() => Math.random() - 0.5).slice(0, 2);
  for (const target of targets3D) {
    qs.push({ kind: '3d', target, options: [...SHAPES_3D].sort(() => Math.random() - 0.5) });
  }

  return qs;
}

export default function Shapes({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [questions] = useState<Question[]>(() => buildQuestions());
  const [round, setRound] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const q = questions[round];
  const getLabel = (item: { en: string; hi: string; gu: string }) =>
    language === 'hi-IN' ? item.hi : language === 'gu-IN' ? item.gu : item.en;

  const instruction =
    q.kind === 'name'
      ? t.findByName(getLabel(q.target))
      : q.kind === 'sides'
        ? t.findBySides(q.target.sides)
        : t.find3D(getLabel(q.target));

  useEffect(() => {
    playAudio(instruction, language);
  }, [round, language, instruction]);

  const handleSelect = (id: string) => {
    if (locked) return;
    if (id === q.target.id) {
      setLocked(true);
      setWrongId(null);
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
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
      setWrongId(id);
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
        <motion.div
          key={round}
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-50 border border-slate-200 rounded-3xl px-8 py-6 text-center max-w-lg"
        >
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {q.kind === 'sides'
              ? `${q.target.sides} ${language === 'en-IN' ? 'Sides' : language === 'hi-IN' ? 'भुजाएँ' : 'બાજુઓ'}`
              : getLabel(q.target)}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
          {q.kind === '3d'
            ? q.options.map((opt) => (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelect(opt.id)}
                  className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 bg-white shadow-sm cursor-pointer transition-colors ${
                    wrongId === opt.id ? 'border-rose-400 bg-rose-50' : 'border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <span className="text-6xl">{opt.emoji}</span>
                  <span className="text-sm font-semibold text-slate-600">{opt.exampleEn}</span>
                </motion.button>
              ))
            : q.options.map((opt) => (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelect(opt.id)}
                  className={`flex items-center justify-center p-6 rounded-2xl border-2 bg-white shadow-sm cursor-pointer transition-colors ${
                    wrongId === opt.id ? 'border-rose-400 bg-rose-50' : 'border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <svg viewBox="0 0 100 100" className="w-20 h-20 sm:w-24 sm:h-24 fill-emerald-500 stroke-emerald-700" strokeWidth="2.5">
                    <path d={opt.path} />
                  </svg>
                </motion.button>
              ))}
        </div>
      </div>
    </div>
  );
}
