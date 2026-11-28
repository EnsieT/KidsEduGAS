import { useState, useRef, useEffect, useCallback, type PointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Eraser, CheckCircle2, XCircle } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Handwriting Studio',
    instruction: 'Trace carefully between the primary notebook lines!',
    clear: 'Clear',
    check: 'Check',
    success: 'Neat writing!',
    fail: 'Stay closer to the guide lines!',
    modes: {
      words: '3-Letter Words',
      lower: 'Lowercase a–z',
      numbers: 'Numbers 10–20',
      upper: 'Uppercase A–Z',
    },
  },
  'hi-IN': {
    title: 'लेखन अभ्यास',
    instruction: 'नोटबुक की रेखाओं के भीतर ध्यान से लिखें!',
    clear: 'साफ़ करें',
    check: 'जाँचें',
    success: 'सुंदर लिखावट!',
    fail: 'रेखा के ऊपर लिखने की कोशिश करें!',
    modes: {
      words: 'छोटे शब्द',
      lower: 'छोटे अक्षर a–z',
      numbers: 'संख्या 10–20',
      upper: 'बड़े अक्षर A–Z',
    },
  },
  'gu-IN': {
    title: 'લેખન અભ્યાસ',
    instruction: 'નોટબુકની લીટીઓ વચ્ચે ધ્યાનથી લખો!',
    clear: 'સાફ કરો',
    check: 'ચકાસો',
    success: 'સરસ અક્ષર!',
    fail: 'માર્ગદર્શિકા પર ફરીથી લખો!',
    modes: {
      words: 'નાના શબ્દો',
      lower: 'નાના અક્ષર a–z',
      numbers: 'સંખ્યા 10–20',
      upper: 'મોટા અક્ષર A–Z',
    },
  },
};

type TraceMode = 'words' | 'lower' | 'numbers' | 'upper';

const POOLS: Record<TraceMode, string[]> = {
  words: ['cat', 'sun', 'dog', 'big', 'red', 'hat', 'run', 'bus', 'pig', 'cup'],
  lower: ['a', 'b', 'd', 'e', 'g', 'h', 'k', 'm', 'n', 'p', 'q', 'r', 's', 't', 'y'],
  numbers: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
  upper: ['A', 'B', 'E', 'F', 'G', 'H', 'K', 'M', 'Q', 'R', 'S', 'W', 'Z'],
};

const CANVAS_W = 520;
const CANVAS_H = 300;
const TOTAL_ITEMS = 5;

export default function Tracing({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<TraceMode>('words');
  const [items, setItems] = useState<string[]>(() => [...POOLS.words].sort(() => 0.5 - Math.random()).slice(0, TOTAL_ITEMS));
  const [currentIndex, setCurrentIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [feedback, setFeedback] = useState<'success' | 'fail' | null>(null);
  const t = TRANSLATIONS[language];

  const currentItem = items[currentIndex] || '';

  const getFontSpec = (text: string) => {
    const size = text.length >= 3 ? 150 : text.length === 2 ? 185 : 210;
    return `700 ${size}px "Plus Jakarta Sans", sans-serif`;
  };

  const drawTemplate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentItem) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Primary handwriting lines (top sky line, dashed fence midline, red ground baseline)
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#93c5fd'; // top line
    ctx.beginPath();
    ctx.moveTo(24, 68);
    ctx.lineTo(CANVAS_W - 24, 68);
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1'; // dashed midline
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(24, 150);
    ctx.lineTo(CANVAS_W - 24, 150);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = '#fda4af'; // baseline
    ctx.beginPath();
    ctx.moveTo(24, 224);
    ctx.lineTo(CANVAS_W - 24, 224);
    ctx.stroke();
    ctx.restore();

    // Guide text
    ctx.save();
    ctx.font = getFontSpec(currentItem);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(currentItem, CANVAS_W / 2, 222);
    ctx.restore();

    // User pen style
    ctx.strokeStyle = '#4f46e5'; // indigo-600
    ctx.lineWidth = currentItem.length >= 3 ? 16 : 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [currentItem]);

  useEffect(() => {
    if (currentItem) {
      drawTemplate();
      playAudio(`${t.instruction} ${currentItem}`, language);
    }
  }, [currentItem, drawTemplate, language, t.instruction]);

  const handleModeChange = (nextMode: TraceMode) => {
    setMode(nextMode);
    setItems([...POOLS[nextMode]].sort(() => 0.5 - Math.random()).slice(0, TOTAL_ITEMS));
    setCurrentIndex(0);
    setFeedback(null);
  };

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDrawing = (e: PointerEvent<HTMLCanvasElement>) => {
    if (feedback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || feedback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const handleCheck = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = CANVAS_W;
    maskCanvas.height = CANVAS_H;
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    maskCtx.font = getFontSpec(currentItem);
    maskCtx.textAlign = 'center';
    maskCtx.textBaseline = 'alphabetic';
    maskCtx.lineWidth = 44;
    maskCtx.lineJoin = 'round';
    maskCtx.lineCap = 'round';
    maskCtx.strokeText(currentItem, CANVAS_W / 2, 222);
    maskCtx.fillText(currentItem, CANVAS_W / 2, 222);

    const maskData = maskCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    const visibleData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;

    let totalDrawn = 0;
    let correctDrawn = 0;
    let totalTarget = 0;

    for (let i = 0; i < maskData.length; i += 4) {
      const isTarget = maskData[i + 3] > 0;
      const r = visibleData[i];
      const g = visibleData[i + 1];
      const b = visibleData[i + 2];
      // Detect indigo ink (#4f46e5 -> r~79, g~70, b~229) distinctly from guide lines/slate
      const isInk = b > 180 && r < 130 && g < 130;

      if (isTarget) totalTarget++;
      if (isInk) {
        totalDrawn++;
        if (isTarget) correctDrawn++;
      }
    }

    if (totalDrawn < 250) {
      setFeedback('fail');
      playFeedback(false, language);
      setTimeout(() => setFeedback(null), 1300);
      return;
    }

    const accuracy = correctDrawn / totalDrawn;
    const coverage = correctDrawn / Math.max(1, totalTarget);

    if (accuracy > 0.62 && coverage > 0.14) {
      setFeedback('success');
      playFeedback(true, language);
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
      if (onScore) onScore(15);

      setTimeout(() => {
        setFeedback(null);
        if (currentIndex + 1 >= items.length) {
          onComplete();
        } else {
          setCurrentIndex((i) => i + 1);
        }
      }, 1500);
    } else {
      setFeedback('fail');
      playFeedback(false, language);
      setTimeout(() => {
        setFeedback(null);
        drawTemplate();
      }, 1400);
    }
  };

  if (!currentItem) return null;

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={t.instruction}
        language={language}
        onBack={onBack}
        progress={{ current: currentIndex + 1, total: items.length }}
      />

      <div className="flex justify-center mb-4 overflow-x-auto hide-scrollbar">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['words', 'lower', 'numbers', 'upper'] as TraceMode[]).map((m) => (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <div className="relative bg-white rounded-3xl shadow-sm border-2 border-slate-200 overflow-hidden touch-none w-full max-w-[520px]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            className="cursor-crosshair w-full h-auto block"
          />

          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`absolute inset-0 flex flex-col items-center justify-center bg-white/85 backdrop-blur-xs ${
                  feedback === 'success' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {feedback === 'success' ? <CheckCircle2 className="w-20 h-20" /> : <XCircle className="w-20 h-20" />}
                <span className="text-2xl font-extrabold mt-3">
                  {feedback === 'success' ? t.success : t.fail}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-4">
          <button
            onClick={drawTemplate}
            className="px-6 py-3 bg-white text-slate-700 border-2 border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <Eraser size={18} />
            {t.clear}
          </button>

          <button
            onClick={handleCheck}
            className="px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <CheckCircle2 size={18} />
            {t.check}
          </button>
        </div>
      </div>
    </div>
  );
}
