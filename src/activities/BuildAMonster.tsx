import { useState, useEffect, type Dispatch, type SetStateAction } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio } from '../lib/audio';
import { ChevronLeft, ChevronRight, Check, Shuffle } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Monster Lab',
    instruction: 'Design your monster, give it a name, and pick its superpower!',
    done: 'Introduce My Monster!',
    nameLabel: 'Monster Name',
    hat: 'Hat',
    eyes: 'Eyes',
    mouth: 'Mouth',
    body: 'Body',
    power: 'Superpower',
  },
  'hi-IN': {
    title: 'मॉन्स्टर लैब',
    instruction: 'अपना मजेदार मॉन्स्टर बनाएँ, नाम रखें और महाशक्ति चुनें!',
    done: 'मेरा मॉन्स्टर तैयार है!',
    nameLabel: 'मॉन्स्टर का नाम',
    hat: 'टोपी',
    eyes: 'आँखें',
    mouth: 'मुँह',
    body: 'शरीर',
    power: 'महाशक्ति',
  },
  'gu-IN': {
    title: 'મોન્સ્ટર લેબ',
    instruction: 'તમારો મોન્સ્ટર બનાવો, નામ આપો અને સુપરપાવર પસંદ કરો!',
    done: 'મારો મોન્સ્ટર તૈયાર છે!',
    nameLabel: 'મોન્સ્ટરનું નામ',
    hat: 'ટોપી',
    eyes: 'આંખો',
    mouth: 'મોઢું',
    body: 'શરીર',
    power: 'સુપરપાવર',
  },
};

const BODIES = ['🟣', '🟩', '🔷', '🟠', '🔴', '🥔', '🥚', '🍏'];
const EYES = ['👀', '👁️', '🕶️', '🥽', '👓'];
const MOUTHS = ['👄', '👅', '🦷', '〰️', '🔻'];
const HATS = ['🎩', '👑', '🧢', '🎓', '🤠', '🎀', '🎧', '🌸'];
const POWERS = [
  'Breathes Rainbow Bubbles',
  'Jumps Over Skyscrapers',
  'Speaks to Dinosaurs',
  'Turns Invisible',
  'Bakes Giant Cookies',
  'Flies at Rocket Speed',
];
const FUN_NAMES = ['Zuzu', 'Bloop', 'Captain Crunch', 'Fizz', 'Giggles', 'Nova', 'Ziggy', 'Mochi'];

export default function BuildAMonster({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [bodyIdx, setBodyIdx] = useState(0);
  const [eyesIdx, setEyesIdx] = useState(0);
  const [mouthIdx, setMouthIdx] = useState(0);
  const [hatIdx, setHatIdx] = useState(0);
  const [powerIdx, setPowerIdx] = useState(0);
  const [name, setName] = useState('Zuzu');
  const t = TRANSLATIONS[language];

  const randomize = () => {
    setBodyIdx(Math.floor(Math.random() * BODIES.length));
    setEyesIdx(Math.floor(Math.random() * EYES.length));
    setMouthIdx(Math.floor(Math.random() * MOUTHS.length));
    setHatIdx(Math.floor(Math.random() * HATS.length));
    setPowerIdx(Math.floor(Math.random() * POWERS.length));
    setName(FUN_NAMES[Math.floor(Math.random() * FUN_NAMES.length)]);
  };

  useEffect(() => {
    randomize();
    playAudio(t.instruction, language);
  }, [language, t.instruction]);

  const handleDone = () => {
    confetti({ particleCount: 160, spread: 90, origin: { y: 0.5 } });
    const monsterName = name.trim() || 'Super Monster';
    playAudio(`Meet ${monsterName}! Its superpower is: ${POWERS[powerIdx]}!`, 'en-IN');
    if (onScore) onScore(15);
    setTimeout(() => onComplete(), 2800);
  };

  const cycle = (setter: Dispatch<SetStateAction<number>>, length: number, dir: number) => {
    setter((prev) => (prev + dir + length) % length);
  };

  const Selector = ({ label, onPrev, onNext, preview }: { label: string; onPrev: () => void; onNext: () => void; preview: string }) => (
    <div className="flex items-center justify-between bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl w-full">
      <button onClick={onPrev} className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label={`Previous ${label}`}>
        <ChevronLeft size={18} className="text-slate-700" />
      </button>
      <div className="text-center px-2 min-w-0">
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        <div className="text-sm font-bold text-slate-800 truncate">{preview}</div>
      </div>
      <button onClick={onNext} className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label={`Next ${label}`}>
        <ChevronRight size={18} className="text-slate-700" />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader title={t.title} instruction={t.instruction} language={language} onBack={onBack} />

      <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 py-2">
        {/* Monster Profile Card */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-64 h-72 sm:w-76 sm:h-84 bg-purple-50 rounded-3xl border-2 border-purple-200 flex items-center justify-center shadow-xs overflow-hidden">
            <motion.div key={bodyIdx} initial={{ scale: 0.85 }} animate={{ scale: 1 }} className="absolute text-[11rem] sm:text-[13rem] leading-none select-none">
              {BODIES[bodyIdx]}
            </motion.div>
            <motion.div key={`eyes-${eyesIdx}`} initial={{ y: -12 }} animate={{ y: 0 }} className="absolute top-[28%] text-[4.2rem] sm:text-[5rem] leading-none select-none z-10">
              {EYES[eyesIdx]}
            </motion.div>
            <motion.div key={`mouth-${mouthIdx}`} initial={{ y: 12 }} animate={{ y: 0 }} className="absolute bottom-[25%] text-[3.5rem] sm:text-[4.2rem] leading-none select-none z-10">
              {MOUTHS[mouthIdx]}
            </motion.div>
            <motion.div key={`hat-${hatIdx}`} initial={{ y: -24 }} animate={{ y: 0 }} className="absolute top-[4%] text-[4.2rem] sm:text-[5rem] leading-none select-none z-20">
              {HATS[hatIdx]}
            </motion.div>
          </div>

          <div className="text-center max-w-[280px]">
            <p className="text-xl font-extrabold text-slate-900">{name.trim() || 'Monster'}</p>
            <p className="text-xs font-semibold text-purple-700 mt-0.5">{POWERS[powerIdx]}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-2.5 w-full max-w-sm">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              maxLength={18}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.nameLabel}
              className="flex-1 px-4 py-2.5 bg-white border-2 border-slate-200 focus:border-purple-500 outline-none rounded-xl font-bold text-slate-800"
            />
            <button
              onClick={randomize}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
              title="Randomize"
              aria-label="Randomize Monster"
            >
              <Shuffle size={18} />
            </button>
          </div>

          <Selector label={t.hat} preview={HATS[hatIdx]} onPrev={() => cycle(setHatIdx, HATS.length, -1)} onNext={() => cycle(setHatIdx, HATS.length, 1)} />
          <Selector label={t.eyes} preview={EYES[eyesIdx]} onPrev={() => cycle(setEyesIdx, EYES.length, -1)} onNext={() => cycle(setEyesIdx, EYES.length, 1)} />
          <Selector label={t.mouth} preview={MOUTHS[mouthIdx]} onPrev={() => cycle(setMouthIdx, MOUTHS.length, -1)} onNext={() => cycle(setMouthIdx, MOUTHS.length, 1)} />
          <Selector label={t.body} preview={BODIES[bodyIdx]} onPrev={() => cycle(setBodyIdx, BODIES.length, -1)} onNext={() => cycle(setBodyIdx, BODIES.length, 1)} />
          <Selector label={t.power} preview={POWERS[powerIdx]} onPrev={() => cycle(setPowerIdx, POWERS.length, -1)} onNext={() => cycle(setPowerIdx, POWERS.length, 1)} />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDone}
            className="mt-2 w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check size={20} />
            {t.done}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
