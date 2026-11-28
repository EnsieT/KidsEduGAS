import { useState } from 'react';
import { motion } from 'motion/react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';

type SenseId = 'sight' | 'hearing' | 'smell' | 'taste' | 'touch';
type FoodGroup = 'produce' | 'protein' | 'grain' | 'treat';

interface SenseRound {
  emoji: string;
  item: { en: string; hi: string; gu: string };
  clue: { en: string; hi: string; gu: string };
  sense: SenseId;
}

interface FoodItem {
  id: string;
  emoji: string;
  name: { en: string; hi: string; gu: string };
  group: FoodGroup;
}

interface MealRound {
  title: { en: string; hi: string; gu: string };
  foods: FoodItem[];
}

const SENSES: { id: SenseId; emoji: string; en: string; hi: string; gu: string; style: string }[] = [
  { id: 'sight', emoji: '👀', en: 'Sight', hi: 'देखना', gu: 'જોવું', style: 'bg-sky-50 border-sky-200 hover:border-sky-400' },
  { id: 'hearing', emoji: '👂', en: 'Hearing', hi: 'सुनना', gu: 'સાંભળવું', style: 'bg-amber-50 border-amber-200 hover:border-amber-400' },
  { id: 'smell', emoji: '👃', en: 'Smell', hi: 'सूँघना', gu: 'સૂંઘવું', style: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400' },
  { id: 'taste', emoji: '👅', en: 'Taste', hi: 'स्वाद', gu: 'સ્વાદ', style: 'bg-rose-50 border-rose-200 hover:border-rose-400' },
  { id: 'touch', emoji: '✋', en: 'Touch', hi: 'छूना', gu: 'સ્પર્શ', style: 'bg-violet-50 border-violet-200 hover:border-violet-400' },
];

const SENSE_ROUNDS: SenseRound[] = [
  {
    emoji: '🔔',
    item: { en: 'Ringing School Bell', hi: 'बजती घंटी', gu: 'વાગતી ઘંટડી' },
    clue: { en: 'Which sense tells you the bell is ringing loudly?', hi: 'घंटी की आवाज़ किस इंद्रिय से पता चलती है?', gu: 'ઘંટડીનો અવાજ કઈ ઇન્દ્રિયથી ખબર પડે છે?' },
    sense: 'hearing',
  },
  {
    emoji: '🌹',
    item: { en: 'Fragrant Red Rose', hi: 'खुशबूदार गुलाब', gu: 'સુગંધિત ગુલાબ' },
    clue: { en: 'Which sense lets you enjoy the sweet flower scent?', hi: 'फूल की मीठी खुशबू किस इंद्रिय से आती है?', gu: 'ફૂલની મીઠી સુગંધ કઈ ઇન્દ્રિયથી આવે છે?' },
    sense: 'smell',
  },
  {
    emoji: '🍋',
    item: { en: 'Sour Yellow Lemon', hi: 'खट्टा नींबू', gu: 'ખાટું લીંબુ' },
    clue: { en: 'Which sense tells you a lemon is sour?', hi: 'नींबू खट्टा है, यह किस इंद्रिय से पता चलता है?', gu: 'લીંબુ ખાટું છે, તે કઈ ઇન્દ્રિયથી ખબર પડે છે?' },
    sense: 'taste',
  },
  {
    emoji: '🌈',
    item: { en: 'Colorful Rainbow', hi: 'रंगीन इंद्रधनुष', gu: 'રંગીન મેઘધનુષ્ય' },
    clue: { en: 'Which sense lets you spot all 7 colors in the sky?', hi: 'आसमान में 7 रंग किस इंद्रिय से दिखाई देते हैं?', gu: 'આકાશમાં 7 રંગો કઈ ઇન્દ્રિયથી દેખાય છે?' },
    sense: 'sight',
  },
  {
    emoji: '🧸',
    item: { en: 'Soft Fluffy Teddy', hi: 'मुलायम टेडी बियर', gu: 'નરમ ટેડી બિયર' },
    clue: { en: 'Which sense lets you feel how soft and fuzzy it is?', hi: 'टेडी कितना मुलायम है, यह किस इंद्रिय से महसूस होता है?', gu: 'ટેડી કેટલું નરમ છે, તે કઈ ઇન્દ્રિયથી અનુભવાય છે?' },
    sense: 'touch',
  },
];

const MEAL_ROUNDS: MealRound[] = [
  {
    title: { en: 'Power Breakfast', hi: 'स्वस्थ नाश्ता', gu: 'પૌષ્ટિક નાસ્તો' },
    foods: [
      { id: 'apple', emoji: '🍎', name: { en: 'Apple', hi: 'सेब', gu: 'સફરજન' }, group: 'produce' },
      { id: 'egg', emoji: '🥚', name: { en: 'Boiled Egg', hi: 'अंडा', gu: 'ઈંડું' }, group: 'protein' },
      { id: 'bread', emoji: '🍞', name: { en: 'Whole Wheat Toast', hi: 'ब्राउन ब्रेड', gu: 'ઘઉંની બ્રેડ' }, group: 'grain' },
      { id: 'donut', emoji: '🍩', name: { en: 'Sugar Donut', hi: 'डोनट', gu: 'ડોનટ' }, group: 'treat' },
      { id: 'candy', emoji: '🍬', name: { en: 'Candy', hi: 'टॉफ़ी', gu: 'ચોકલેટ' }, group: 'treat' },
      { id: 'banana', emoji: '🍌', name: { en: 'Banana', hi: 'केला', gu: 'કેળું' }, group: 'produce' },
    ],
  },
  {
    title: { en: 'Rainbow Lunch', hi: 'दोपहर का भोजन', gu: 'બપોરનું ભોજન' },
    foods: [
      { id: 'broccoli', emoji: '🥦', name: { en: 'Broccoli', hi: 'ब्रोकली', gu: 'બ્રોકોલી' }, group: 'produce' },
      { id: 'beans', emoji: '🫘', name: { en: 'Lentils & Beans', hi: 'दाल-राजमा', gu: 'દાળ-કઠોળ' }, group: 'protein' },
      { id: 'rice', emoji: '🍚', name: { en: 'Steamed Rice', hi: 'चावल', gu: 'ભાત' }, group: 'grain' },
      { id: 'soda', emoji: '🥤', name: { en: 'Fizzy Soda', hi: 'सोडा', gu: 'સોડા' }, group: 'treat' },
      { id: 'cupcake', emoji: '🧁', name: { en: 'Cupcake', hi: 'कपकेक', gu: 'કપકેક' }, group: 'treat' },
      { id: 'carrot', emoji: '🥕', name: { en: 'Carrot', hi: 'गाजर', gu: 'ગાજર' }, group: 'produce' },
    ],
  },
  {
    title: { en: 'Super Dinner', hi: 'रात का भोजन', gu: 'રાત્રિનું ભોજન' },
    foods: [
      { id: 'salad', emoji: '🥗', name: { en: 'Fresh Salad', hi: 'ताज़ा सलाद', gu: 'તાજું સલાડ' }, group: 'produce' },
      { id: 'paneer', emoji: '🧀', name: { en: 'Cheese / Paneer', hi: 'पनीर', gu: 'પનીર' }, group: 'protein' },
      { id: 'roti', emoji: '🫓', name: { en: 'Warm Roti', hi: 'रोटी', gu: 'રોટલી' }, group: 'grain' },
      { id: 'lollipop', emoji: '🍭', name: { en: 'Lollipop', hi: 'लॉलीपॉप', gu: 'લોલીપોપ' }, group: 'treat' },
      { id: 'cookie', emoji: '🍪', name: { en: 'Choco Cookie', hi: 'कुकी', gu: 'બિસ્કિટ' }, group: 'treat' },
      { id: 'peas', emoji: '🫛', name: { en: 'Green Peas', hi: 'हरी मटर', gu: 'લીલા વટાણા' }, group: 'produce' },
    ],
  },
];

export default function FiveSenses({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<'senses' | 'plate'>('senses');
  const [senseIdx, setSenseIdx] = useState(0);
  const [pickedSense, setPickedSense] = useState<SenseId | null>(null);
  const [senseCorrect, setSenseCorrect] = useState<boolean | null>(null);

  const [mealIdx, setMealIdx] = useState(0);
  const [plate, setPlate] = useState<{ produce?: FoodItem; protein?: FoodItem; grain?: FoodItem }>({});
  const [plateTip, setPlateTip] = useState<string | null>(null);
  const [plateDone, setPlateDone] = useState(false);

  const senseRound = SENSE_ROUNDS[senseIdx];
  const mealRound = MEAL_ROUNDS[mealIdx];

  const instruction =
    mode === 'senses'
      ? language === 'en-IN'
        ? senseRound.clue.en
        : language === 'hi-IN'
          ? senseRound.clue.hi
          : senseRound.clue.gu
      : language === 'en-IN'
        ? 'Tap 1 Fruit/Veggie, 1 Protein, and 1 Whole Grain to build a healthy meal!'
        : language === 'hi-IN'
          ? 'स्वस्थ थाली बनाने के लिए 1 फल/सब्ज़ी, 1 प्रोटीन और 1 अनाज चुनें!'
          : 'તંદુરસ્ત થાળી બનાવવા 1 ફળ/શાકભાજી, 1 પ્રોટીન અને 1 અનાજ પસંદ કરો!';

  const handleSensePick = (id: SenseId) => {
    if (senseCorrect === true) return;
    setPickedSense(id);
    if (id === senseRound.sense) {
      setSenseCorrect(true);
      onScore?.(10);
      playFeedback(true, language);
      setTimeout(() => {
        if (senseIdx + 1 < SENSE_ROUNDS.length) {
          setSenseIdx((prev) => prev + 1);
          setPickedSense(null);
          setSenseCorrect(null);
        } else {
          setMode('plate');
          setPickedSense(null);
          setSenseCorrect(null);
        }
      }, 1150);
    } else {
      setSenseCorrect(false);
      playFeedback(false, language);
    }
  };

  const handleFoodPick = (food: FoodItem) => {
    if (plateDone) return;
    if (food.group === 'treat') {
      playSfx('wrong');
      const tip =
        language === 'en-IN'
          ? 'Save sweets for a small treat! Pick a healthy fruit, veggie, protein, or grain.'
          : language === 'hi-IN'
            ? 'मिठाई कभी-कभी के लिए! अभी फल, सब्ज़ी, प्रोटीन या अनाज चुनें।'
            : 'મીઠાઈ ક્યારેક ખાવા માટે! અત્યારે ફળ, શાકભાજી, પ્રોટીન કે અનાજ પસંદ કરો.';
      setPlateTip(tip);
      playAudio(tip, language);
      return;
    }

    playSfx('pop');
    setPlateTip(null);
    const updated = { ...plate, [food.group]: food };
    setPlate(updated);

    if (updated.produce && updated.protein && updated.grain) {
      setPlateDone(true);
      onScore?.(15);
      playFeedback(true, language);
      setPlateTip(
        language === 'en-IN'
          ? 'Balanced, super-healthy plate! Great nutrition!'
          : language === 'hi-IN'
            ? 'संतुलित और पौष्टिक थाली तैयार! शाबाश!'
            : 'સંતુલિત અને પૌષ્ટિક થાળી તૈયાર! શાબાશ!'
      );
      setTimeout(() => {
        if (mealIdx + 1 < MEAL_ROUNDS.length) {
          setMealIdx((prev) => prev + 1);
          setPlate({});
          setPlateTip(null);
          setPlateDone(false);
        } else {
          onComplete();
        }
      }, 1450);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <ActivityHeader
        title={
          language === 'en-IN'
            ? 'Senses & Healthy Plate'
            : language === 'hi-IN'
              ? 'पाँच इंद्रियाँ और पोषण'
              : 'પાંચ ઇન્દ્રિયો અને પોષણ'
        }
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={
          mode === 'senses'
            ? { current: senseIdx + 1, total: SENSE_ROUNDS.length + MEAL_ROUNDS.length }
            : { current: SENSE_ROUNDS.length + mealIdx + 1, total: SENSE_ROUNDS.length + MEAL_ROUNDS.length }
        }
      />

      {/* Mode Switcher */}
      <div className="flex justify-center mb-5">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            onClick={() => {
              playSfx('pop');
              setMode('senses');
            }}
            className={`px-4 py-2 rounded-lg text-sm font-extrabold cursor-pointer transition-colors ${
              mode === 'senses' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            👀 {language === 'en-IN' ? 'Five Senses' : language === 'hi-IN' ? 'पाँच इंद्रियाँ' : 'પાંચ ઇન્દ્રિયો'}
          </button>
          <button
            onClick={() => {
              playSfx('pop');
              setMode('plate');
            }}
            className={`px-4 py-2 rounded-lg text-sm font-extrabold cursor-pointer transition-colors ${
              mode === 'plate' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            🥗 {language === 'en-IN' ? 'Healthy Plate' : language === 'hi-IN' ? 'स्वस्थ थाली' : 'તંદુરસ્ત થાળી'}
          </button>
        </div>
      </div>

      {mode === 'senses' ? (
        <div className="flex flex-col items-center gap-6 flex-1 justify-center">
          <motion.div
            key={senseIdx}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-gradient-to-br from-amber-50 via-white to-sky-50 border-2 border-amber-200 rounded-3xl p-6 text-center"
          >
            <div className="text-7xl mb-3">{senseRound.emoji}</div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {language === 'en-IN' ? senseRound.item.en : language === 'hi-IN' ? senseRound.item.hi : senseRound.item.gu}
            </h3>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full">
            {SENSES.map((s) => {
              const isPicked = pickedSense === s.id;
              return (
                <motion.button
                  key={s.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSensePick(s.id)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    isPicked && senseCorrect === true
                      ? 'bg-emerald-100 border-emerald-500 scale-105'
                      : isPicked && senseCorrect === false
                        ? 'bg-rose-100 border-rose-400'
                        : s.style
                  }`}
                >
                  <span className="text-4xl">{s.emoji}</span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {language === 'en-IN' ? s.en : language === 'hi-IN' ? s.hi : s.gu}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5 flex-1">
          <div className="text-center">
            <h3 className="text-lg font-extrabold text-slate-900">
              {language === 'en-IN' ? mealRound.title.en : language === 'hi-IN' ? mealRound.title.hi : mealRound.title.gu}
            </h3>
          </div>

          {/* Interactive 3-Zone Healthy Plate */}
          <div className="grid grid-cols-3 gap-3 max-w-xl w-full mx-auto bg-white p-4 rounded-3xl border-4 border-slate-200 shadow-inner">
            {(
              [
                {
                  key: 'produce' as const,
                  label: language === 'en-IN' ? 'Fruit / Veggie' : language === 'hi-IN' ? 'फल / सब्ज़ी' : 'ફળ / શાક',
                  bg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
                },
                {
                  key: 'protein' as const,
                  label: language === 'en-IN' ? 'Protein' : language === 'hi-IN' ? 'प्रोटीन' : 'પ્રોટીન',
                  bg: 'bg-amber-50 border-amber-300 text-amber-800',
                },
                {
                  key: 'grain' as const,
                  label: language === 'en-IN' ? 'Whole Grain' : language === 'hi-IN' ? 'अनाज' : 'અનાજ',
                  bg: 'bg-sky-50 border-sky-300 text-sky-800',
                },
              ]
            ).map((slot) => {
              const item = plate[slot.key];
              return (
                <div
                  key={slot.key}
                  className={`rounded-2xl border-2 border-dashed p-3 flex flex-col items-center justify-center min-h-[112px] text-center ${slot.bg}`}
                >
                  {item ? (
                    <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex flex-col items-center">
                      <span className="text-4xl">{item.emoji}</span>
                      <span className="text-xs font-extrabold text-slate-900 mt-1">
                        {language === 'en-IN' ? item.name.en : language === 'hi-IN' ? item.name.hi : item.name.gu}
                      </span>
                    </motion.div>
                  ) : (
                    <>
                      <span className="text-2xl opacity-40">+</span>
                      <span className="text-xs font-extrabold mt-1">{slot.label}</span>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Food Shelf */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl w-full mx-auto">
            {mealRound.foods.map((food) => {
              const isPlaced =
                plate.produce?.id === food.id || plate.protein?.id === food.id || plate.grain?.id === food.id;
              return (
                <motion.button
                  key={food.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleFoodPick(food)}
                  disabled={plateDone}
                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
                    isPlaced
                      ? 'bg-emerald-50 border-emerald-400 opacity-75'
                      : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40'
                  }`}
                >
                  <span className="text-3xl shrink-0">{food.emoji}</span>
                  <span className="text-sm font-extrabold text-slate-900 text-left">
                    {language === 'en-IN' ? food.name.en : language === 'hi-IN' ? food.name.hi : food.name.gu}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {plateTip && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`max-w-xl mx-auto w-full px-4 py-3 rounded-2xl text-sm font-bold text-center border-2 ${
                plateDone
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {plateTip}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
