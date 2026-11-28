import { useState } from 'react';
import { motion } from 'motion/react';
import { Trash2, CheckCircle2 } from 'lucide-react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';

type Currency = 'INR' | 'USD';

interface PayRound {
  type: 'pay';
  emoji: string;
  name: { en: string; hi: string; gu: string };
  price: number;
}

interface ChangeRound {
  type: 'change';
  emoji: string;
  name: { en: string; hi: string; gu: string };
  price: number;
  paid: number;
  options: number[];
}

type ShopRound = PayRound | ChangeRound;

const ROUNDS: ShopRound[] = [
  { type: 'pay', emoji: '🪀', name: { en: 'Spinning Yo-Yo', hi: 'यो-यो खिलौना', gu: 'યો-યો રમકડું' }, price: 7 },
  { type: 'pay', emoji: '🏎️', name: { en: 'Turbo Race Car', hi: 'रेस कार', gu: 'રેસ કાર' }, price: 12 },
  { type: 'pay', emoji: '🦖', name: { en: 'Dino Explorer', hi: 'डायनासोर खिलौना', gu: 'ડાયનાસોર રમકડું' }, price: 16 },
  { type: 'pay', emoji: '🚀', name: { en: 'Mini Space Rocket', hi: 'मिनी रॉकेट', gu: 'મિની રોકેટ' }, price: 19 },
  {
    type: 'change',
    emoji: '🧸',
    name: { en: 'Cuddly Teddy', hi: 'टेडी बियर', gu: 'ટેડી બિયર' },
    price: 14,
    paid: 20,
    options: [4, 6, 7, 8],
  },
  {
    type: 'change',
    emoji: '🤖',
    name: { en: 'Friendly Robot', hi: 'रोबोट खिलौना', gu: 'રોબોટ રમકડું' },
    price: 13,
    paid: 20,
    options: [5, 6, 7, 9],
  },
];

const DENOMS = [
  { value: 1, style: 'bg-amber-100 border-amber-400 text-amber-900 rounded-full w-16 h-16' },
  { value: 2, style: 'bg-sky-100 border-sky-400 text-sky-900 rounded-full w-16 h-16' },
  { value: 5, style: 'bg-emerald-100 border-emerald-500 text-emerald-900 rounded-2xl px-5 h-16' },
  { value: 10, style: 'bg-fuchsia-100 border-fuchsia-500 text-fuchsia-900 rounded-2xl px-6 h-16' },
];

export default function ToyShop({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [roundIdx, setRoundIdx] = useState(0);
  const [tray, setTray] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [locked, setLocked] = useState(false);

  const sym = currency === 'INR' ? '₹' : '$';
  const round = ROUNDS[roundIdx];
  const trayTotal = tray.reduce((s, v) => s + v, 0);

  const toyName = language === 'en-IN' ? round.name.en : language === 'hi-IN' ? round.name.hi : round.name.gu;

  const instruction =
    round.type === 'pay'
      ? language === 'en-IN'
        ? `Tap coins and notes to pay exact ${sym}${round.price} for the ${toyName}!`
        : language === 'hi-IN'
          ? `${toyName} के लिए ठीक ${sym}${round.price} देने हेतु सिक्के और नोट चुनें!`
          : `${toyName} માટે બરાબર ${sym}${round.price} ચૂકવવા સિક્કા અને નોટો પસંદ કરો!`
      : language === 'en-IN'
        ? `You paid ${sym}${round.paid} for a ${sym}${round.price} toy. How much change do you get back?`
        : language === 'hi-IN'
          ? `आपने ${sym}${round.price} के खिलौने के लिए ${sym}${round.paid} दिए। कितने पैसे वापस मिलेंगे?`
          : `તમે ${sym}${round.price} ના રમકડા માટે ${sym}${round.paid} આપ્યા. કેટલા પૈસા પાછા મળશે?`;

  const advanceRound = () => {
    setTimeout(() => {
      if (roundIdx + 1 < ROUNDS.length) {
        setRoundIdx((prev) => prev + 1);
        setTray([]);
        setFeedback(null);
        setLocked(false);
      } else {
        onComplete();
      }
    }, 1250);
  };

  const addCoin = (val: number) => {
    if (locked || tray.length >= 12) return;
    playSfx('coin');
    setTray((prev) => [...prev, val]);
    setFeedback(null);
  };

  const removeCoin = (idx: number) => {
    if (locked) return;
    playSfx('pop');
    setTray((prev) => prev.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const checkPayment = () => {
    if (locked || round.type !== 'pay') return;
    if (trayTotal === round.price) {
      setLocked(true);
      onScore?.(15);
      playFeedback(true, language);
      setFeedback({
        tone: 'success',
        text:
          language === 'en-IN'
            ? `Exact payment! You bought the ${toyName}!`
            : language === 'hi-IN'
              ? `बिल्कुल सही भुगतान! आपने ${toyName} खरीद लिया!`
              : `બરાબર ચૂકવણી! તમે ${toyName} ખરીદ્યું!`,
      });
      advanceRound();
    } else if (trayTotal < round.price) {
      const diff = round.price - trayTotal;
      playSfx('wrong');
      const msg =
        language === 'en-IN'
          ? `Need ${sym}${diff} more to reach ${sym}${round.price}!`
          : language === 'hi-IN'
            ? `${sym}${round.price} पूरा करने के लिए ${sym}${diff} और जोड़ें!`
            : `${sym}${round.price} પૂરા કરવા ${sym}${diff} વધુ ઉમેરો!`;
      setFeedback({ tone: 'error', text: msg });
      playAudio(msg, language);
    } else {
      const diff = trayTotal - round.price;
      playSfx('wrong');
      const msg =
        language === 'en-IN'
          ? `That's ${sym}${diff} too much — tap a coin on the counter to take it back!`
          : language === 'hi-IN'
            ? `यह ${sym}${diff} ज़्यादा है — काउंटर से सिक्का हटाने के लिए उस पर टैप करें!`
            : `આ ${sym}${diff} વધારે છે — કાઉન્ટર પરથી સિક્કો દૂર કરવા તેના પર ટેપ કરો!`;
      setFeedback({ tone: 'error', text: msg });
      playAudio(msg, language);
    }
  };

  const checkChange = (choice: number) => {
    if (locked || round.type !== 'change') return;
    const expected = round.paid - round.price;
    if (choice === expected) {
      setLocked(true);
      onScore?.(15);
      playFeedback(true, language);
      setFeedback({
        tone: 'success',
        text:
          language === 'en-IN'
            ? `Correct! ${sym}${round.paid} − ${sym}${round.price} = ${sym}${expected} change!`
            : language === 'hi-IN'
              ? `सही! ${sym}${round.paid} − ${sym}${round.price} = ${sym}${expected} वापस मिलेंगे!`
              : `સાચું! ${sym}${round.paid} − ${sym}${round.price} = ${sym}${expected} પાછા મળશે!`,
      });
      advanceRound();
    } else {
      playFeedback(false, language);
      setFeedback({
        tone: 'error',
        text:
          language === 'en-IN'
            ? `Try counting up from ${sym}${round.price} to ${sym}${round.paid}!`
            : language === 'hi-IN'
              ? `${sym}${round.price} से ${sym}${round.paid} तक गिनकर देखें!`
              : `${sym}${round.price} થી ${sym}${round.paid} સુધી ગણીને જુઓ!`,
      });
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <ActivityHeader
        title={
          language === 'en-IN'
            ? 'Toy Shop Money Math'
            : language === 'hi-IN'
              ? 'खिलौने की दुकान'
              : 'રમકડાની દુકાન'
        }
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={{ current: roundIdx + 1, total: ROUNDS.length }}
      />

      {/* Currency Switcher */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <span className="text-xs font-bold text-slate-500">
          {round.type === 'pay'
            ? language === 'en-IN'
              ? 'Part 1 · Exact Payment'
              : language === 'hi-IN'
                ? 'भाग 1 · सही भुगतान'
                : 'ભાગ 1 · બરાબર ચૂકવણી'
            : language === 'en-IN'
              ? 'Part 2 · Make Change'
              : language === 'hi-IN'
                ? 'भाग 2 · बचे पैसे गिनें'
                : 'ભાગ 2 · બાકી પૈસા ગણો'}
        </span>
        <div className="inline-flex bg-slate-100 p-1 rounded-xl">
          {(['INR', 'USD'] as Currency[]).map((cur) => (
            <button
              key={cur}
              onClick={() => {
                playSfx('pop');
                setCurrency(cur);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                currency === cur ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              {cur === 'INR' ? '₹ Rupees' : '$ Dollars'}
            </button>
          ))}
        </div>
      </div>

      {/* Toy Display Card */}
      <div className="bg-gradient-to-br from-amber-50 via-white to-rose-50 border-2 border-amber-200 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-white border-2 border-amber-200 shadow-xs flex items-center justify-center text-5xl">
            {round.emoji}
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">{toyName}</h3>
            <p className="text-sm font-medium text-slate-600">
              {round.type === 'pay'
                ? language === 'en-IN'
                  ? 'Price tag'
                  : language === 'hi-IN'
                    ? 'कीमत'
                    : 'કિંમત'
                : language === 'en-IN'
                  ? `Paid with a ${sym}${round.paid} note`
                  : language === 'hi-IN'
                    ? `${sym}${round.paid} का नोट दिया`
                    : `${sym}${round.paid} ની નોટ આપી`}
            </p>
          </div>
        </div>
        <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-extrabold text-3xl font-mono-num shadow-sm">
          {sym}{round.price}
        </div>
      </div>

      {round.type === 'pay' ? (
        <div className="flex flex-col gap-5 flex-1">
          {/* Payment Counter Tray */}
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-extrabold text-slate-800">
                {language === 'en-IN' ? 'Payment Counter' : language === 'hi-IN' ? 'भुगतान काउंटर' : 'ચૂકવણી કાઉન્ટર'}
              </span>
              <span className="text-base font-extrabold font-mono-num text-indigo-700">
                {sym}{trayTotal} / {sym}{round.price}
              </span>
            </div>

            <div className="min-h-[76px] flex flex-wrap items-center gap-2">
              {tray.length === 0 ? (
                <p className="text-sm font-medium text-slate-400 w-full text-center py-3">
                  {language === 'en-IN'
                    ? 'Tap coins or notes below to put them on the counter'
                    : language === 'hi-IN'
                      ? 'नीचे से सिक्के या नोट चुनकर यहाँ रखें'
                      : 'નીચેથી સિક્કા અથવા નોટો અહીં મૂકો'}
                </p>
              ) : (
                tray.map((val, idx) => (
                  <motion.button
                    key={`${val}-${idx}`}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => removeCoin(idx)}
                    className={`px-3.5 py-2 border-2 font-extrabold font-mono-num text-base cursor-pointer shadow-2xs ${
                      val >= 5 ? 'rounded-xl bg-emerald-100 border-emerald-400 text-emerald-900' : 'rounded-full bg-amber-100 border-amber-400 text-amber-900'
                    }`}
                  >
                    {sym}{val}
                  </motion.button>
                ))
              )}
            </div>
          </div>

          {/* Wallet Coins & Notes */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {DENOMS.map((d) => (
              <motion.button
                key={d.value}
                whileTap={{ scale: 0.94 }}
                onClick={() => addCoin(d.value)}
                disabled={locked}
                className={`border-2 font-extrabold font-mono-num text-xl shadow-xs flex items-center justify-center cursor-pointer transition-transform hover:-translate-y-0.5 ${d.style}`}
              >
                {sym}{d.value}
              </motion.button>
            ))}
          </div>

          {/* Pay & Clear Actions */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                playSfx('pop');
                setTray([]);
                setFeedback(null);
              }}
              disabled={locked || tray.length === 0}
              className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={18} />
              {language === 'en-IN' ? 'Clear' : language === 'hi-IN' ? 'साफ़' : 'સાફ'}
            </button>
            <button
              onClick={checkPayment}
              disabled={locked || tray.length === 0}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white rounded-2xl font-extrabold text-base shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 size={20} />
              {language === 'en-IN' ? 'Pay Now' : language === 'hi-IN' ? 'भुगतान करें' : 'ચૂકવો'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 flex-1 justify-center">
          <div className="text-center bg-sky-50 border-2 border-sky-200 rounded-2xl px-6 py-4">
            <div className="text-xs font-bold text-sky-700 mb-1">
              {language === 'en-IN' ? 'Make Change Equation' : language === 'hi-IN' ? 'बाकी पैसे का हिसाब' : 'બાકી પૈસાનો હિસાબ'}
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono-num text-slate-900">
              {sym}{round.paid} − {sym}{round.price} = ?
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-xl">
            {round.options.map((opt) => (
              <motion.button
                key={opt}
                whileTap={{ scale: 0.95 }}
                onClick={() => checkChange(opt)}
                disabled={locked}
                className="py-5 bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-400 rounded-2xl text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 shadow-xs cursor-pointer"
              >
                {sym}{opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 px-4 py-3 rounded-2xl text-sm font-bold text-center border-2 ${
            feedback.tone === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </motion.div>
      )}
    </div>
  );
}
