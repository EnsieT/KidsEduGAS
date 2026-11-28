import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

interface CategoryPuzzle {
  id: string;
  items: { emoji: string; labelEn: string; labelHi: string; labelGu: string; isOdd?: boolean }[];
  reasonEn: string;
  reasonHi: string;
  reasonGu: string;
}

const PUZZLES: CategoryPuzzle[] = [
  {
    id: 'fruits',
    items: [
      { emoji: '🍎', labelEn: 'Apple', labelHi: 'सेब', labelGu: 'સફરજન' },
      { emoji: '🍌', labelEn: 'Banana', labelHi: 'केला', labelGu: 'કેળું' },
      { emoji: '🍇', labelEn: 'Grapes', labelHi: 'अंगूर', labelGu: 'દ્રાક્ષ' },
      { emoji: '🚗', labelEn: 'Car', labelHi: 'कार', labelGu: 'કાર', isOdd: true },
    ],
    reasonEn: 'Car is a vehicle — the other three are fruits!',
    reasonHi: 'कार एक वाहन है — बाकी तीनों फल हैं!',
    reasonGu: 'કાર વાહન છે — બાકીના ત્રણ ફળો છે!',
  },
  {
    id: 'flyers',
    items: [
      { emoji: '✈️', labelEn: 'Plane', labelHi: 'हवाई जहाज़', labelGu: 'વિમાન' },
      { emoji: '🦅', labelEn: 'Eagle', labelHi: 'चील', labelGu: 'ગરુડ' },
      { emoji: '🦋', labelEn: 'Butterfly', labelHi: 'तितली', labelGu: 'પતંગિયું' },
      { emoji: '🚢', labelEn: 'Ship', labelHi: 'जहाज़', labelGu: 'વહાણ', isOdd: true },
    ],
    reasonEn: 'Ship sails on water — the other three fly in the sky!',
    reasonHi: 'जहाज़ पानी में चलता है — बाकी तीनों आकाश में उड़ते हैं!',
    reasonGu: 'વહાણ પાણીમાં ચાલે છે — બાકીના ત્રણ આકાશમાં ઊડે છે!',
  },
  {
    id: 'ocean',
    items: [
      { emoji: '🐙', labelEn: 'Octopus', labelHi: 'ऑक्टोपस', labelGu: 'ઓક્ટોપસ' },
      { emoji: '🐳', labelEn: 'Whale', labelHi: 'व्हेल', labelGu: 'વ્હેલ' },
      { emoji: '🐠', labelEn: 'Fish', labelHi: 'मछली', labelGu: 'માછલી' },
      { emoji: '🦁', labelEn: 'Lion', labelHi: 'शेर', labelGu: 'સિંહ', isOdd: true },
    ],
    reasonEn: 'Lion lives on land — the other three live in the ocean!',
    reasonHi: 'शेर ज़मीन पर रहता है — बाकी तीनों समुद्र में रहते हैं!',
    reasonGu: 'સિંહ જમીન પર રહે છે — બાકીના ત્રણ સમુદ્રમાં રહે છે!',
  },
  {
    id: 'music',
    items: [
      { emoji: '🎸', labelEn: 'Guitar', labelHi: 'गिटार', labelGu: 'ગિટાર' },
      { emoji: '🥁', labelEn: 'Drum', labelHi: 'ढोल', labelGu: 'ઢોલ' },
      { emoji: '🎺', labelEn: 'Trumpet', labelHi: 'तुरही', labelGu: 'રણશિંગું' },
      { emoji: '⚽', labelEn: 'Soccer Ball', labelHi: 'फ़ुटबॉल', labelGu: 'ફૂટબોલ', isOdd: true },
    ],
    reasonEn: 'Soccer Ball is for sports — the others make music!',
    reasonHi: 'फ़ुटबॉल खेलने के लिए है — बाकी सब वाद्य यंत्र हैं!',
    reasonGu: 'ફૂટબોલ રમત માટે છે — બાકીના સંગીતના સાધનો છે!',
  },
  {
    id: 'cold',
    items: [
      { emoji: '🍦', labelEn: 'Ice Cream', labelHi: 'आइसक्रीम', labelGu: 'આઈસ્ક્રીમ' },
      { emoji: '⛄', labelEn: 'Snowman', labelHi: 'स्नोमैन', labelGu: 'સ્નોમેન' },
      { emoji: '🧊', labelEn: 'Ice Cube', labelHi: 'बर्फ़', labelGu: 'બરફ' },
      { emoji: '🔥', labelEn: 'Fire', labelHi: 'आग', labelGu: 'આગ', isOdd: true },
    ],
    reasonEn: 'Fire is hot — the other three are freezing cold!',
    reasonHi: 'आग गर्म होती है — बाकी तीनों ठंडे हैं!',
    reasonGu: 'આગ ગરમ હોય છે — બાકીના ત્રણ ઠંડા છે!',
  },
  {
    id: 'school',
    items: [
      { emoji: '✏️', labelEn: 'Pencil', labelHi: 'पेंसिल', labelGu: 'પેન્સિલ' },
      { emoji: '📖', labelEn: 'Book', labelHi: 'किताब', labelGu: 'પુસ્તક' },
      { emoji: '🎒', labelEn: 'Backpack', labelHi: 'बस्ता', labelGu: 'દફતર' },
      { emoji: '🍕', labelEn: 'Pizza', labelHi: 'पिज़्ज़ा', labelGu: 'પિઝા', isOdd: true },
    ],
    reasonEn: 'Pizza is food — the other three are school supplies!',
    reasonHi: 'पिज़्ज़ा खाने की चीज़ है — बाकी तीनों स्कूल के सामान हैं!',
    reasonGu: 'પિઝા ખાવાની વસ્તુ છે — બાકીના શાળાની વસ્તુઓ છે!',
  },
  {
    id: 'clothes',
    items: [
      { emoji: '👕', labelEn: 'T-Shirt', labelHi: 'टी-शर्ट', labelGu: 'ટી-શર્ટ' },
      { emoji: '🧢', labelEn: 'Cap', labelHi: 'टोपी', labelGu: 'ટોપી' },
      { emoji: '👟', labelEn: 'Sneaker', labelHi: 'जूता', labelGu: 'બૂટ' },
      { emoji: '🚲', labelEn: 'Bicycle', labelHi: 'साइकिल', labelGu: 'સાયકલ', isOdd: true },
    ],
    reasonEn: 'You ride a bicycle — you wear the other three!',
    reasonHi: 'साइकिल चलाते हैं — बाकी तीनों पहनते हैं!',
    reasonGu: 'સાયકલ ચલાવાય છે — બાકીના ત્રણ પહેરાય છે!',
  },
];

const TRANSLATIONS = {
  'en-IN': { title: 'Odd One Out', instruction: 'Three items belong together. Tap the one that does NOT belong!' },
  'hi-IN': { title: 'सबसे अलग खोजें', instruction: 'तीन चीज़ें एक समूह की हैं। जो अलग है उसे चुनें!' },
  'gu-IN': { title: 'સૌથી અલગ શોધો', instruction: 'ત્રણ વસ્તુઓ એક જૂથની છે. જે અલગ પડે તે પસંદ કરો!' },
};

const TOTAL_ROUNDS = 6;

export default function OddOneOut({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [puzzles] = useState(() =>
    [...PUZZLES]
      .sort(() => Math.random() - 0.5)
      .slice(0, TOTAL_ROUNDS)
      .map((p) => ({ ...p, items: [...p.items].sort(() => Math.random() - 0.5) }))
  );
  const [round, setRound] = useState(0);
  const [reasonShown, setReasonShown] = useState<string | null>(null);
  const [wrongEmoji, setWrongEmoji] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const puzzle = puzzles[round];

  useEffect(() => {
    playAudio(t.instruction, language);
  }, [round, language, t.instruction]);

  const handleOptionClick = (item: CategoryPuzzle['items'][0]) => {
    if (reasonShown) return;
    if (item.isOdd) {
      const reason =
        language === 'hi-IN' ? puzzle.reasonHi : language === 'gu-IN' ? puzzle.reasonGu : puzzle.reasonEn;
      setReasonShown(reason);
      setWrongEmoji(null);
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
      playAudio(reason, language);
      if (onScore) onScore(10);

      const nextRound = round + 1;
      setTimeout(() => {
        if (nextRound >= TOTAL_ROUNDS) {
          onComplete();
        } else {
          setReasonShown(null);
          setRound(nextRound);
        }
      }, 2300);
    } else {
      setWrongEmoji(item.emoji);
      playFeedback(false, language);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={t.instruction}
        language={language}
        onBack={onBack}
        progress={{ current: round + 1, total: TOTAL_ROUNDS }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-8 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
          {puzzle.items.map((item) => {
            const label =
              language === 'hi-IN' ? item.labelHi : language === 'gu-IN' ? item.labelGu : item.labelEn;
            const isCorrectShown = reasonShown && item.isOdd;
            const isWrong = wrongEmoji === item.emoji;
            return (
              <motion.button
                key={item.labelEn}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleOptionClick(item)}
                className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 bg-white shadow-sm cursor-pointer transition-colors ${
                  isCorrectShown
                    ? 'border-emerald-500 bg-emerald-50'
                    : isWrong
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-slate-200 hover:border-orange-400 hover:bg-orange-50'
                }`}
              >
                <span className="text-6xl">{item.emoji}</span>
                <span className="text-base font-bold text-slate-800">{label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="min-h-[60px] flex items-center justify-center w-full max-w-xl">
          {reasonShown && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-6 py-3 text-center font-semibold text-base"
            >
              {reasonShown}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
