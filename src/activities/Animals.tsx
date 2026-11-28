import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';

interface ScienceQuestion {
  id: string;
  en: string;
  hi: string;
  gu: string;
  factEn: string;
  factHi: string;
  factGu: string;
  options: { emoji: string; en: string; hi: string; gu: string; correct?: boolean }[];
}

const QUIZ_POOL: ScienceQuestion[] = [
  {
    id: 'ocean',
    en: 'Which animal lives in the ocean?',
    hi: 'कौन सा जानवर समुद्र में रहता है?',
    gu: 'કયું પ્રાણી સમુદ્રમાં રહે છે?',
    factEn: 'Octopuses live in the ocean and have 8 arms!',
    factHi: 'ऑक्टोपस समुद्र में रहता है और उसकी 8 भुजाएँ होती हैं!',
    factGu: 'ઓક્ટોપસ સમુદ્રમાં રહે છે અને તેને 8 હાથ હોય છે!',
    options: [
      { emoji: '🐙', en: 'Octopus', hi: 'ऑक्टोपस', gu: 'ઓક્ટોપસ', correct: true },
      { emoji: '🐪', en: 'Camel', hi: 'ऊँट', gu: 'ઊંટ' },
      { emoji: '🦁', en: 'Lion', hi: 'शेर', gu: 'સિંહ' },
      { emoji: '🐵', en: 'Monkey', hi: 'बंदर', gu: 'વાંદરો' },
    ],
  },
  {
    id: 'arctic',
    en: 'Which animal loves the freezing snow and ice?',
    hi: 'कौन सा जानवर बर्फीले ठंडे इलाके में रहता है?',
    gu: 'કયું પ્રાણી બરફીલા ઠંડા પ્રદેશમાં રહે છે?',
    factEn: 'Penguins keep warm with thick waterproof feathers!',
    factHi: 'पेंगुइन के घने पंख उन्हें बर्फ में गर्म रखते हैं!',
    factGu: 'પેંગ્વિનના ગાઢ પીંછાં તેને બરફમાં ગરમ રાખે છે!',
    options: [
      { emoji: '🐧', en: 'Penguin', hi: 'पेंगुइन', gu: 'પેંગ્વિન', correct: true },
      { emoji: '🦒', en: 'Giraffe', hi: 'जिराफ़', gu: 'જિરાફ' },
      { emoji: '🐊', en: 'Crocodile', hi: 'मगरमच्छ', gu: 'મગર' },
      { emoji: '🐘', en: 'Elephant', hi: 'हाथी', gu: 'હાથી' },
    ],
  },
  {
    id: 'desert',
    en: 'Which animal lives in the hot, sandy desert?',
    hi: 'कौन सा जानवर गर्म रेगिस्तान में रहता है?',
    gu: 'કયું પ્રાણી ગરમ રણમાં રહે છે?',
    factEn: 'Camels can travel far in the desert without drinking water!',
    factHi: 'ऊँट बिना पानी पिए रेगिस्तान में दूर तक चल सकता है!',
    factGu: 'ઊંટ પાણી પીધા વિના રણમાં દૂર સુધી ચાલી શકે છે!',
    options: [
      { emoji: '🐪', en: 'Camel', hi: 'ऊँट', gu: 'ઊંટ', correct: true },
      { emoji: '🐳', en: 'Whale', hi: 'व्हेल', gu: 'વ્હેલ' },
      { emoji: '🐸', en: 'Frog', hi: 'मेंढक', gu: 'દેડકો' },
      { emoji: '🐻‍❄️', en: 'Polar Bear', hi: 'ध्रुवीय भालू', gu: 'ધ્રુવીય રીંછ' },
    ],
  },
  {
    id: 'baby_cow',
    en: 'A baby cow is called a Calf. Which animal is its parent?',
    hi: 'गाय के बच्चे को बछड़ा कहते हैं। इसकी माँ कौन है?',
    gu: 'ગાયના બચ્ચાને વાછરડું કહેવાય. તેનું મોટું પ્રાણી કયું?',
    factEn: 'A baby cow is a calf, and cows give us milk!',
    factHi: 'गाय के बच्चे को बछड़ा कहते हैं!',
    factGu: 'ગાયના બચ્ચાને વાછરડું કહેવાય છે!',
    options: [
      { emoji: '🐮', en: 'Cow', hi: 'गाय', gu: 'ગાય', correct: true },
      { emoji: '🐶', en: 'Dog', hi: 'कुत्ता', gu: 'કૂતરો' },
      { emoji: '🐱', en: 'Cat', hi: 'बिल्ली', gu: 'બિલાડી' },
      { emoji: '🦆', en: 'Duck', hi: 'बत्तख', gu: 'બતક' },
    ],
  },
  {
    id: 'tadpole',
    en: 'Which animal starts life as a tiny swimming tadpole?',
    hi: 'कौन सा जानवर पहले छोटे टैडपोल के रूप में पानी में तैरता है?',
    gu: 'કયું પ્રાણી નાનપણમાં પાણીમાં ટેડપોલ બનીને તરે છે?',
    factEn: 'Tadpoles grow legs and turn into frogs!',
    factHi: 'टैडपोल बड़ा होकर मेंढक बन जाता है!',
    factGu: 'ટેડપોલ મોટું થઈને દેડકો બની જાય છે!',
    options: [
      { emoji: '🐸', en: 'Frog', hi: 'मेंढक', gu: 'દેડકો', correct: true },
      { emoji: '🐰', en: 'Rabbit', hi: 'खरगोश', gu: 'સસલું' },
      { emoji: '🐯', en: 'Tiger', hi: 'बाघ', gu: 'વાઘ' },
      { emoji: '🐴', en: 'Horse', hi: 'घोड़ा', gu: 'ઘોડો' },
    ],
  },
  {
    id: 'insect',
    en: 'Which one is an insect with 6 legs and makes honey?',
    hi: 'इनमें से कौन सा 6 पैरों वाला कीड़ा शहद बनाता है?',
    gu: 'આમાંથી કયું 6 પગવાળું જીવડું મધ બનાવે છે?',
    factEn: 'Honeybees collect nectar from flowers to make honey!',
    factHi: 'मधुमक्खी फूलों के रस से शहद बनाती है!',
    factGu: 'મધમાખી ફૂલોના રસમાંથી મધ બનાવે છે!',
    options: [
      { emoji: '🐝', en: 'Honeybee', hi: 'मधुमक्खी', gu: 'મધમાખી', correct: true },
      { emoji: '🕷️', en: 'Spider', hi: 'मकड़ी', gu: 'કરોળિયો' },
      { emoji: '🐢', en: 'Turtle', hi: 'कछुआ', gu: 'કાચબો' },
      { emoji: '🦅', en: 'Eagle', hi: 'चील', gu: 'ગરુડ' },
    ],
  },
  {
    id: 'pouch',
    en: 'Which animal carries its baby joey in a cozy pouch?',
    hi: 'कौन सा जानवर अपने बच्चे को पेट की थैली में रखता है?',
    gu: 'કયું પ્રાણી તેના બચ્ચાને પેટની કોથળીમાં રાખે છે?',
    factEn: 'Kangaroos live in Australia and leap using strong back legs!',
    factHi: 'कंगारू अपने बच्चे को थैली में लेकर ऊँची छलांग लगाता है!',
    factGu: 'કાંગારૂ તેના બચ્ચાને કોથળીમાં રાખીને ઊંચા કૂદકા મારે છે!',
    options: [
      { emoji: '🦘', en: 'Kangaroo', hi: 'कंगारू', gu: 'કાંગારૂ', correct: true },
      { emoji: '🐼', en: 'Panda', hi: 'पांडा', gu: 'પાંડા' },
      { emoji: '🦊', en: 'Fox', hi: 'लोमड़ी', gu: 'શિયાળ' },
      { emoji: '🦓', en: 'Zebra', hi: 'ज़ेबरा', gu: 'ઝીબ્રા' },
    ],
  },
  {
    id: 'herbivore',
    en: 'Which tall animal eats leaves from the tops of trees?',
    hi: 'कौन सा लंबा जानवर पेड़ों की सबसे ऊँची पत्तियाँ खाता है?',
    gu: 'કયું ઊંચું પ્રાણી ઝાડની ટોચના પાંદડા ખાય છે?',
    factEn: 'Giraffes are the tallest land animals on Earth!',
    factHi: 'जिराफ़ धरती का सबसे लंबा जानवर है!',
    factGu: 'જિરાફ પૃથ્વી પરનું સૌથી ઊંચું પ્રાણી છે!',
    options: [
      { emoji: '🦒', en: 'Giraffe', hi: 'जिराफ़', gu: 'જિરાફ', correct: true },
      { emoji: '🦈', en: 'Shark', hi: 'शार्क', gu: 'શાર્ક' },
      { emoji: '🦉', en: 'Owl', hi: 'उल्लू', gu: 'ઘુવડ' },
      { emoji: '🐺', en: 'Wolf', hi: 'भेड़िया', gu: 'વરુ' },
    ],
  },
];

const TRANSLATIONS = {
  'en-IN': { title: 'Animal Science' },
  'hi-IN': { title: 'जीव विज्ञान' },
  'gu-IN': { title: 'પ્રાણી વિજ્ઞાન' },
};

const TOTAL_ROUNDS = 6;

export default function Animals({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [questions] = useState(() =>
    [...QUIZ_POOL]
      .sort(() => Math.random() - 0.5)
      .slice(0, TOTAL_ROUNDS)
      .map((q) => ({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) }))
  );
  const [round, setRound] = useState(0);
  const [factShown, setFactShown] = useState<string | null>(null);
  const [wrongEmoji, setWrongEmoji] = useState<string | null>(null);

  const t = TRANSLATIONS[language];
  const q = questions[round];
  const prompt = language === 'hi-IN' ? q.hi : language === 'gu-IN' ? q.gu : q.en;

  useEffect(() => {
    playAudio(prompt, language);
  }, [round, language, prompt]);

  const handleSelect = (opt: ScienceQuestion['options'][0]) => {
    if (factShown) return;
    if (opt.correct) {
      const fact = language === 'hi-IN' ? q.factHi : language === 'gu-IN' ? q.factGu : q.factEn;
      setFactShown(fact);
      setWrongEmoji(null);
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
      playAudio(fact, language);
      if (onScore) onScore(10);

      const nextRound = round + 1;
      setTimeout(() => {
        if (nextRound >= TOTAL_ROUNDS) {
          onComplete();
        } else {
          setFactShown(null);
          setRound(nextRound);
        }
      }, 2400);
    } else {
      setWrongEmoji(opt.emoji);
      playFeedback(false, language);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={prompt}
        language={language}
        onBack={onBack}
        progress={{ current: round + 1, total: TOTAL_ROUNDS }}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-8 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
          {q.options.map((opt) => {
            const name = language === 'hi-IN' ? opt.hi : language === 'gu-IN' ? opt.gu : opt.en;
            const isCorrectShown = factShown && opt.correct;
            const isWrong = wrongEmoji === opt.emoji;
            return (
              <motion.button
                key={opt.en}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect(opt)}
                className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 bg-white shadow-sm transition-colors cursor-pointer ${
                  isCorrectShown
                    ? 'border-emerald-500 bg-emerald-50'
                    : isWrong
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-slate-200 hover:border-amber-400'
                }`}
              >
                <span className="text-6xl">{opt.emoji}</span>
                <span className="text-base font-bold text-slate-800">{name}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="min-h-[64px] flex items-center justify-center w-full max-w-xl">
          {factShown && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-6 py-3 text-center font-semibold text-base"
            >
              {factShown}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
