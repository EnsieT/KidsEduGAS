import { useState } from 'react';
import { motion } from 'motion/react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playFeedback } from '../lib/audio';

interface OptionItem {
  id: string;
  emoji: string;
  en: string;
  hi: string;
  gu: string;
}

interface CalendarQuestion {
  id: string;
  kind: 'weather' | 'days' | 'months';
  bannerBg: string;
  sceneEmoji: string;
  badge: { en: string; hi: string; gu: string };
  prompt: { en: string; hi: string; gu: string };
  fact: { en: string; hi: string; gu: string };
  correctId: string;
  options: OptionItem[];
  highlightDayIdx?: number;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const QUESTIONS: CalendarQuestion[] = [
  {
    id: 'q1',
    kind: 'weather',
    bannerBg: 'from-sky-200 via-blue-100 to-slate-200 border-sky-300',
    sceneEmoji: '🌧️',
    badge: { en: 'Rainy Monsoon', hi: 'बारिश का मौसम', gu: 'ચોમાસું' },
    prompt: {
      en: 'It is pouring rain outside! What should you carry to stay dry?',
      hi: 'बाहर तेज़ बारिश हो रही है! सूखा रहने के लिए क्या साथ लें?',
      gu: 'બહાર ધોધમાર વરસાદ પડી રહ્યો છે! કોરા રહેવા શું સાથે લેશો?',
    },
    fact: {
      en: 'An umbrella and raincoat keep rain drops off your head!',
      hi: 'छाता हमें बारिश की बूँदों से बचाता है!',
      gu: 'છત્રી આપણને વરસાદના ટીપાંથી બચાવે છે!',
    },
    correctId: 'umbrella',
    options: [
      { id: 'umbrella', emoji: '☂️', en: 'Umbrella', hi: 'छाता', gu: 'છત્રી' },
      { id: 'sunglasses', emoji: '🕶️', en: 'Sunglasses', hi: 'धूप का चश्मा', gu: 'સનગ્લાસ' },
      { id: 'gloves', emoji: '🧤', en: 'Snow Gloves', hi: 'बर्फ के दस्ताने', gu: 'બરફના મોજા' },
      { id: 'shorts', emoji: '🩳', en: 'Swim Shorts', hi: 'स्विम शॉर्ट्स', gu: 'સ્વિમ શોર્ટ્સ' },
    ],
  },
  {
    id: 'q2',
    kind: 'weather',
    bannerBg: 'from-indigo-100 via-sky-100 to-cyan-100 border-indigo-300',
    sceneEmoji: '❄️',
    badge: { en: 'Snowy Winter', hi: 'सर्दियों का मौसम', gu: 'શિયાળો' },
    prompt: {
      en: 'It is freezing cold and snowy! What should you wear outdoors?',
      hi: 'बाहर कड़ाके की ठंड और बर्फ है! बाहर जाने के लिए क्या पहनें?',
      gu: 'બહાર કડકડતી ઠંડી અને બરફ છે! બહાર જવા શું પહેરશો?',
    },
    fact: {
      en: 'Warm wool coats and scarves trap heat to keep your body cozy.',
      hi: 'गर्म कोट और स्कार्फ हमारे शरीर को गर्म रखते हैं।',
      gu: 'ગરમ કોટ અને સ્કાર્ફ આપણા શરીરને હૂંફાળું રાખે છે.',
    },
    correctId: 'coat',
    options: [
      { id: 'coat', emoji: '🧥', en: 'Warm Coat', hi: 'गर्म कोट', gu: 'ગરમ કોટ' },
      { id: 'flipflops', emoji: '🩴', en: 'Flip-Flops', hi: 'चप्पल', gu: 'ચંપલ' },
      { id: 'icecream', emoji: '🍦', en: 'Ice Cream Cone', hi: 'आइसक्रीम', gu: 'આઈસ્ક્રીમ' },
      { id: 'fan', emoji: '🪭', en: 'Hand Fan', hi: 'हाथ का पंखा', gu: 'હાથપંખો' },
    ],
  },
  {
    id: 'q3',
    kind: 'weather',
    bannerBg: 'from-amber-200 via-yellow-100 to-orange-100 border-amber-300',
    sceneEmoji: '☀️',
    badge: { en: 'Sunny Summer', hi: 'गर्मी का मौसम', gu: 'ઉનાળો' },
    prompt: {
      en: 'The summer sun is bright and hot! What helps protect you outside?',
      hi: 'गर्मी की धूप बहुत तेज़ है! बाहर आपकी रक्षा क्या करेगा?',
      gu: 'ઉનાળાનો તડકો ખૂબ તેજ છે! બહાર તમારું રક્ષણ શું કરશે?',
    },
    fact: {
      en: 'A sun hat shades your eyes and drinking water keeps you cool!',
      hi: 'टोपी धूप से बचाती है और पानी हमें ठंडा रखता है!',
      gu: 'ટોપી તડકાથી બચાવે છે અને પાણી આપણને ઠંડક આપે છે!',
    },
    correctId: 'hat',
    options: [
      { id: 'hat', emoji: '🧢', en: 'Sun Hat', hi: 'धूप की टोपी', gu: 'તડકાની ટોપી' },
      { id: 'scarf', emoji: '🧣', en: 'Wool Scarf', hi: 'ऊनी स्कार्फ', gu: 'ઊનનો સ્કાર્ફ' },
      { id: 'boots', emoji: '🥾', en: 'Heavy Boots', hi: 'भारी बूट्स', gu: 'ભારે બૂટ' },
      { id: 'mittens', emoji: '🧤', en: 'Thick Mittens', hi: 'मोटे दस्ताने', gu: 'જાડા મોજા' },
    ],
  },
  {
    id: 'q4',
    kind: 'days',
    bannerBg: 'from-emerald-100 via-teal-50 to-sky-100 border-emerald-300',
    sceneEmoji: '📅',
    badge: { en: 'Days of the Week', hi: 'सप्ताह के दिन', gu: 'અઠવાડિયાના દિવસો' },
    prompt: {
      en: 'Today is Wednesday. What day comes tomorrow?',
      hi: 'आज बुधवार (Wednesday) है। कल कौन सा दिन होगा?',
      gu: 'આજે બુધવાર (Wednesday) છે. આવતીકાલે કયો દિવસ આવશે?',
    },
    fact: {
      en: 'Thursday always comes right after Wednesday!',
      hi: 'बुधवार के ठीक बाद गुरुवार (Thursday) आता है!',
      gu: 'બુધવાર પછી તરત જ ગુરુવાર (Thursday) આવે છે!',
    },
    correctId: 'thu',
    highlightDayIdx: 2,
    options: [
      { id: 'thu', emoji: '4️⃣', en: 'Thursday', hi: 'गुरुवार (Thu)', gu: 'ગુરુવાર (Thu)' },
      { id: 'tue', emoji: '2️⃣', en: 'Tuesday', hi: 'मंगलवार (Tue)', gu: 'મંગળવાર (Tue)' },
      { id: 'sat', emoji: '6️⃣', en: 'Saturday', hi: 'शनिवार (Sat)', gu: 'શનિવાર (Sat)' },
      { id: 'mon', emoji: '1️⃣', en: 'Monday', hi: 'सोमवार (Mon)', gu: 'સોમવાર (Mon)' },
    ],
  },
  {
    id: 'q5',
    kind: 'days',
    bannerBg: 'from-violet-100 via-fuchsia-50 to-pink-100 border-violet-300',
    sceneEmoji: '🗓️',
    badge: { en: 'Weekend Days', hi: 'सप्ताहांत के दिन', gu: 'સપ્તાહાંતના દિવસો' },
    prompt: {
      en: 'Which two days are at the end of the week (the weekend)?',
      hi: 'सप्ताह के अंत के दो छुट्टी वाले दिन (Weekend) कौन से हैं?',
      gu: 'અઠવાડિયાના અંતના બે રજાના દિવસો (Weekend) કયા છે?',
    },
    fact: {
      en: 'Saturday and Sunday make up the 2-day weekend!',
      hi: 'शनिवार और रविवार सप्ताहांत (Weekend) कहलाते हैं!',
      gu: 'શનિવાર અને રવિવારને સપ્તાહાંત (Weekend) કહેવાય છે!',
    },
    correctId: 'sat-sun',
    options: [
      { id: 'sat-sun', emoji: '🎉', en: 'Saturday & Sunday', hi: 'शनिवार और रविवार', gu: 'શનિવાર અને રવિવાર' },
      { id: 'mon-tue', emoji: '🎒', en: 'Monday & Tuesday', hi: 'सोमवार और मंगलवार', gu: 'સોમવાર અને મંગળવાર' },
      { id: 'wed-thu', emoji: '📚', en: 'Wednesday & Thursday', hi: 'बुधवार और गुरुवार', gu: 'બુધવાર અને ગુરુવાર' },
      { id: 'tue-fri', emoji: '✏️', en: 'Tuesday & Friday', hi: 'मंगलवार और शुक्रवार', gu: 'મંગળવાર અને શુક્રવાર' },
    ],
  },
  {
    id: 'q6',
    kind: 'months',
    bannerBg: 'from-rose-100 via-amber-50 to-indigo-100 border-rose-300',
    sceneEmoji: '🎆',
    badge: { en: 'Months of the Year', hi: 'साल के महीने', gu: 'વર્ષના મહિનાઓ' },
    prompt: {
      en: 'There are 12 months in a year. Which is the very last month?',
      hi: 'एक साल में 12 महीने होते हैं। सबसे आखिरी महीना कौन सा है?',
      gu: 'એક વર્ષમાં 12 મહિના હોય છે. સૌથી છેલ્લો મહિનો કયો છે?',
    },
    fact: {
      en: 'December is month #12 — after it, a brand-new year starts in January!',
      hi: 'दिसंबर 12वाँ महीना है — इसके बाद जनवरी से नया साल शुरू होता है!',
      gu: 'ડિસેમ્બર 12મો મહિનો છે — ત્યારબાદ જાન્યુઆરીથી નવું વર્ષ શરૂ થાય છે!',
    },
    correctId: 'dec',
    options: [
      { id: 'dec', emoji: '❄️', en: 'December', hi: 'दिसंबर', gu: 'ડિસેમ્બર' },
      { id: 'jan', emoji: '🎊', en: 'January', hi: 'जनवरी', gu: 'જાન્યુઆરી' },
      { id: 'jul', emoji: '☀️', en: 'July', hi: 'जुलाई', gu: 'જુલાઈ' },
      { id: 'mar', emoji: '🌸', en: 'March', hi: 'मार्च', gu: 'માર્ચ' },
    ],
  },
];

export default function SeasonsCalendar({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [idx, setIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const q = QUESTIONS[idx];
  const promptText = language === 'en-IN' ? q.prompt.en : language === 'hi-IN' ? q.prompt.hi : q.prompt.gu;
  const badgeText = language === 'en-IN' ? q.badge.en : language === 'hi-IN' ? q.badge.hi : q.badge.gu;
  const factText = language === 'en-IN' ? q.fact.en : language === 'hi-IN' ? q.fact.hi : q.fact.gu;

  const handleChoice = (optId: string) => {
    if (isCorrect === true) return;
    setSelectedId(optId);
    if (optId === q.correctId) {
      setIsCorrect(true);
      onScore?.(15);
      playFeedback(true, language);
      setTimeout(() => {
        if (idx + 1 < QUESTIONS.length) {
          setIdx((prev) => prev + 1);
          setSelectedId(null);
          setIsCorrect(null);
        } else {
          onComplete();
        }
      }, 1500);
    } else {
      setIsCorrect(false);
      playFeedback(false, language);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <ActivityHeader
        title={
          language === 'en-IN'
            ? 'Seasons & Calendar'
            : language === 'hi-IN'
              ? 'मौसम और कैलेंडर'
              : 'ઋતુઓ અને કેલેન્ડર'
        }
        instruction={promptText}
        language={language}
        onBack={onBack}
        progress={{ current: idx + 1, total: QUESTIONS.length }}
      />

      {/* Visual Context Banner */}
      <div className={`bg-gradient-to-br ${q.bannerBg} border-2 rounded-3xl p-5 sm:p-6 mb-6 flex flex-col items-center text-center gap-3`}>
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">{badgeText}</span>
        <div className="text-6xl">{q.sceneEmoji}</div>

        {q.kind === 'days' && (
          <div className="flex flex-wrap justify-center gap-1.5 mt-1">
            {WEEKDAYS.map((day, dIdx) => {
              const isToday = q.highlightDayIdx === dIdx;
              const isNext = q.highlightDayIdx !== undefined && q.highlightDayIdx + 1 === dIdx;
              return (
                <div
                  key={day}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 ${
                    isToday
                      ? 'bg-indigo-600 text-white border-indigo-700'
                      : isNext
                        ? 'bg-amber-200 text-amber-900 border-amber-400'
                        : 'bg-white/90 text-slate-700 border-white'
                  }`}
                >
                  {isNext ? '?' : day}
                </div>
              );
            })}
          </div>
        )}

        {q.kind === 'months' && (
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 w-full mt-1">
            {MONTHS.map((m, mIdx) => (
              <div
                key={m}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold text-center border ${
                  mIdx === 11
                    ? 'bg-amber-200 border-amber-400 text-amber-950'
                    : mIdx === 0
                      ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                      : 'bg-white/85 border-white text-slate-600'
                }`}
              >
                {mIdx === 11 ? '12?' : `${mIdx + 1} ${m}`}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Answer Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
        {q.options.map((opt) => {
          const isPicked = selectedId === opt.id;
          const label = language === 'en-IN' ? opt.en : language === 'hi-IN' ? opt.hi : opt.gu;
          return (
            <motion.button
              key={opt.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleChoice(opt.id)}
              className={`p-5 rounded-2xl border-2 text-left flex items-center gap-4 transition-all cursor-pointer ${
                isPicked && isCorrect === true
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm'
                  : isPicked && isCorrect === false
                    ? 'bg-rose-50 border-rose-400 text-rose-900'
                    : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-900'
              }`}
            >
              <span className="text-4xl shrink-0">{opt.emoji}</span>
              <span className="text-lg font-extrabold">{label}</span>
            </motion.button>
          );
        })}
      </div>

      {isCorrect === true && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-sm font-bold text-center"
        >
          {factText}
        </motion.div>
      )}
    </div>
  );
}
