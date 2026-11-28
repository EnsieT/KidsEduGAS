import { useState, useRef, useEffect, type PointerEvent } from 'react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Eraser, Trash2, Download, Undo2, Pencil } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Art Studio',
    instruction: 'Sketch, stamp stickers, choose paper styles, and save your artwork!',
    clear: 'Clear',
    save: 'Save Art',
    undo: 'Undo',
    eraser: 'Eraser',
    draw: 'Brush',
    paper: { blank: 'Blank', grid: 'Dot Grid', sky: 'Sky Scene' },
  },
  'hi-IN': {
    title: 'आर्ट स्टूडियो',
    instruction: 'चित्र बनाएँ, स्टिकर लगाएँ और अपनी कलाकारी सेव करें!',
    clear: 'साफ़ करें',
    save: 'सेव करें',
    undo: 'पीछे जाएँ',
    eraser: 'इरेज़र',
    draw: 'ब्रश',
    paper: { blank: 'सादा', grid: 'बिंदु ग्रिड', sky: 'आसमान' },
  },
  'gu-IN': {
    title: 'આર્ટ સ્ટુડિયો',
    instruction: 'ચિત્ર દોરો, સ્ટીકર લગાવો અને તમારું ચિત્ર સાચવો!',
    clear: 'સાફ કરો',
    save: 'સાચવો',
    undo: 'પાછા જાઓ',
    eraser: 'રબર',
    draw: 'બ્રશ',
    paper: { blank: 'સાદું', grid: 'ડોટ ગ્રિડ', sky: 'આકાશ' },
  },
};

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
  '#6366f1', '#9333ea', '#ec4899', '#92400e', '#0f172a', '#64748b',
];

const BRUSH_SIZES = [4, 10, 18, 28];
const STAMPS = ['⭐', '❤️', '🌈', '🦖', '🚀', '🌸'];

type PaperType = 'blank' | 'grid' | 'sky';
type ToolMode = 'brush' | 'eraser' | 'stamp';

export default function FreeDraw({ language, onComplete, onBack, onScore }: ActivityProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<ImageData[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1]);
  const [tool, setTool] = useState<ToolMode>('brush');
  const [activeStamp, setActiveStamp] = useState(STAMPS[0]);
  const [paper, setPaper] = useState<PaperType>('blank');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [canUndo, setCanUndo] = useState(false);

  const t = TRANSLATIONS[language];

  const paintBackground = (type: PaperType) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (type === 'grid') {
      ctx.fillStyle = '#cbd5e1';
      for (let x = 25; x < canvas.width; x += 28) {
        for (let y = 25; y < canvas.height; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === 'sky') {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.72);
      grad.addColorStop(0, '#bae6fd');
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.72);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, canvas.height * 0.72, canvas.width, canvas.height * 0.28);
    }
  };

  useEffect(() => {
    paintBackground(paper);
    historyRef.current = [];
    setCanUndo(false);
  }, [paper]);

  useEffect(() => {
    playAudio(t.instruction, language);
  }, [language, t.instruction]);

  const saveSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [...historyRef.current.slice(-14), snap];
    setCanUndo(true);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 0);
  };

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveSnapshot();
    const { x, y } = getCoords(e);
    setHasDrawn(true);

    if (tool === 'stamp') {
      ctx.save();
      ctx.font = `${brushSize * 2 + 28}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeStamp, x, y);
      ctx.restore();
      playAudio('Pop', 'en-IN');
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? brushSize * 1.8 : brushSize;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.closePath();
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    saveSnapshot();
    paintBackground(paper);
  };

  const saveCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'edufun-artwork.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    playFeedback(true, language);

    if (hasDrawn) {
      if (onScore) onScore(15);
      onComplete();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader title={t.title} instruction={t.instruction} language={language} onBack={onBack} />

      {/* Top Tool Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {(['blank', 'grid', 'sky'] as PaperType[]).map((p) => (
            <button
              key={p}
              onClick={() => setPaper(p)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
                paper === p ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.paper[p]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Undo2 size={16} />
            <span className="hidden sm:inline">{t.undo}</span>
          </button>
          <button
            onClick={clearCanvas}
            className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">{t.clear}</span>
          </button>
          <button
            onClick={saveCanvas}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download size={16} />
            {t.save}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-4 items-center justify-center">
        {/* Left Palette & Stamps */}
        <div className="flex lg:flex-col gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 w-full lg:w-auto justify-between flex-wrap">
          <div className="flex lg:flex-col gap-2">
            <button
              onClick={() => setTool('brush')}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                tool === 'brush' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Pencil size={14} /> {t.draw}
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                tool === 'eraser' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Eraser size={14} /> {t.eraser}
            </button>
          </div>

          <div className="grid grid-cols-6 lg:grid-cols-2 gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setTool('brush');
                }}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                  tool === 'brush' && color === c ? 'scale-115 border-slate-900 shadow-xs' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>

          <div className="flex lg:grid lg:grid-cols-2 gap-1.5 items-center">
            {BRUSH_SIZES.map((sz) => (
              <button
                key={sz}
                onClick={() => setBrushSize(sz)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border ${
                  brushSize === sz ? 'bg-indigo-100 border-indigo-400' : 'bg-white border-slate-200'
                }`}
                aria-label={`Size ${sz}`}
              >
                <span className="bg-slate-800 rounded-full block" style={{ width: Math.min(20, sz * 0.75), height: Math.min(20, sz * 0.75) }} />
              </button>
            ))}
          </div>

          <div className="flex lg:grid lg:grid-cols-2 gap-1.5">
            {STAMPS.map((st) => (
              <button
                key={st}
                onClick={() => {
                  setActiveStamp(st);
                  setTool('stamp');
                }}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg cursor-pointer border ${
                  tool === 'stamp' && activeStamp === st ? 'bg-amber-100 border-amber-400' : 'bg-white border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Canvas */}
        <div className="relative bg-white rounded-2xl shadow-sm border-2 border-slate-200 overflow-hidden touch-none flex-1 max-w-[780px] w-full">
          <canvas
            ref={canvasRef}
            width={800}
            height={560}
            className="w-full h-auto aspect-[10/7] cursor-crosshair block touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
          />
        </div>
      </div>
    </div>
  );
}
