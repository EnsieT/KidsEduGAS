import { useState, useRef, useEffect, type PointerEvent } from 'react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';
import { Eraser, Trash2, Download, Undo2, Redo2, Pencil, Sparkles, Rainbow } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Art Studio',
    instruction: 'Sketch with Rainbow & Sparkle brushes, stamp stickers, and erase without losing your background!',
    clear: 'Clear',
    save: 'Save Art',
    undo: 'Undo',
    redo: 'Redo',
    eraser: 'Eraser',
    draw: 'Brush',
    rainbow: 'Rainbow',
    sparkle: 'Sparkle',
    paper: { blank: 'Blank', grid: 'Dot Grid', sky: 'Sky Scene', ocean: 'Ocean', space: 'Space' },
    savedTip: 'Masterpiece saved!',
  },
  'hi-IN': {
    title: 'आर्ट स्टूडियो',
    instruction: 'इंद्रधनुष और चमकदार ब्रश से चित्र बनाएँ, स्टिकर लगाएँ और बैकग्राउंड बचाकर मिटाएँ!',
    clear: 'साफ़ करें',
    save: 'सेव करें',
    undo: 'पीछे जाएँ',
    redo: 'आगे जाएँ',
    eraser: 'इरेज़र',
    draw: 'ब्रश',
    rainbow: 'इंद्रधनुष',
    sparkle: 'चमक',
    paper: { blank: 'सादा', grid: 'बिंदु ग्रिड', sky: 'आसमान', ocean: 'समुद्र', space: 'अंतरिक्ष' },
    savedTip: 'चित्र सेव हो गया!',
  },
  'gu-IN': {
    title: 'આર્ટ સ્ટુડિયો',
    instruction: 'મેઘધનુષ અને ચમકદાર બ્રશથી ચિત્ર દોરો, સ્ટીકર લગાવો અને બેકગ્રાઉન્ડ બચાવીને ભૂંસો!',
    clear: 'સાફ કરો',
    save: 'સાચવો',
    undo: 'પાછા જાઓ',
    redo: 'આગળ જાઓ',
    eraser: 'રબર',
    draw: 'બ્રશ',
    rainbow: 'મેઘધનુષ',
    sparkle: 'ચમક',
    paper: { blank: 'સાદું', grid: 'ડોટ ગ્રિડ', sky: 'આકાશ', ocean: 'સમુદ્ર', space: 'અવકાશ' },
    savedTip: 'ચિત્ર સાચવાઈ ગયું!',
  },
};

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
  '#6366f1', '#9333ea', '#ec4899', '#92400e', '#0f172a', '#ffffff',
];

const BRUSH_SIZES = [5, 11, 19, 30];
const STAMPS = ['⭐', '❤️', '🌈', '🦖', '🚀', '🌸', '🦋', '🦄', '☀️', '☁️', '🎈', '🐱'];
const PAPER_TYPES: PaperType[] = ['blank', 'grid', 'sky', 'ocean', 'space'];

const CANVAS_W = 800;
const CANVAS_H = 560;
const MAX_HISTORY = 20;

type PaperType = 'blank' | 'grid' | 'sky' | 'ocean' | 'space';
type ToolMode = 'brush' | 'rainbow' | 'sparkle' | 'eraser' | 'stamp';

export default function FreeDraw({ language, onComplete, onBack, onScore }: ActivityProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const hueRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1]);
  const [tool, setTool] = useState<ToolMode>('brush');
  const [activeStamp, setActiveStamp] = useState(STAMPS[0]);
  const [paper, setPaper] = useState<PaperType>('sky');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const t = TRANSLATIONS[language];

  // Paints ONLY onto the separate background canvas so the eraser never damages it
  const paintBackground = (type: PaperType) => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (type === 'grid') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#cbd5e1';
      for (let x = 26; x < CANVAS_W; x += 28) {
        for (let y = 26; y < CANVAS_H; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === 'sky') {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.72);
      grad.addColorStop(0, '#7dd3fc');
      grad.addColorStop(0.6, '#bae6fd');
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.72);

      // Soft sun glow
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(690, 92, 42, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy clouds
      const drawCloud = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2);
        ctx.arc(cx + 26 * s, cy - 10 * s, 28 * s, 0, Math.PI * 2);
        ctx.arc(cx + 54 * s, cy, 22 * s, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(120, 100, 1);
      drawCloud(410, 82, 0.85);

      // Rolling green hills
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.73);
      ctx.quadraticCurveTo(220, CANVAS_H * 0.64, 440, CANVAS_H * 0.73);
      ctx.quadraticCurveTo(640, CANVAS_H * 0.8, CANVAS_W, CANVAS_H * 0.69);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.8);
      ctx.quadraticCurveTo(300, CANVAS_H * 0.73, 560, CANVAS_H * 0.82);
      ctx.quadraticCurveTo(700, CANVAS_H * 0.86, CANVAS_W, CANVAS_H * 0.77);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'ocean') {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#67e8f9');
      grad.addColorStop(0.55, '#0ea5e9');
      grad.addColorStop(1, '#0369a1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Sun rays
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(100 + i * 190, 0);
        ctx.lineTo(170 + i * 190, 0);
        ctx.lineTo(290 + i * 190, CANVAS_H * 0.78);
        ctx.lineTo(170 + i * 190, CANVAS_H * 0.78);
        ctx.closePath();
        ctx.fill();
      }

      // Bubbles
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      [
        [110, 320, 12], [140, 260, 8], [130, 200, 6],
        [660, 360, 14], [635, 290, 9], [420, 160, 10],
      ].forEach(([bx, by, br]) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Sandy seabed
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.85);
      ctx.quadraticCurveTo(240, CANVAS_H * 0.8, 480, CANVAS_H * 0.87);
      ctx.quadraticCurveTo(660, CANVAS_H * 0.91, CANVAS_W, CANVAS_H * 0.83);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'space') {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, '#1e1b4b');
      grad.addColorStop(1, '#312e81');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Stars (deterministic layout so switching papers looks consistent)
      for (let i = 0; i < 65; i++) {
        const sx = (i * 127) % CANVAS_W;
        const sy = (i * 89 + 19) % CANVAS_H;
        const sr = i % 7 === 0 ? 2.5 : i % 3 === 0 ? 1.7 : 1.1;
        ctx.fillStyle = i % 5 === 0 ? '#fef08a' : 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft ringed planet
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(665, 130, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,230,138,0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(665, 132, 62, 14, -0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Crescent moon
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(125, 108, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#17153b';
      ctx.beginPath();
      ctx.arc(140, 100, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  useEffect(() => {
    paintBackground(paper);
  }, [paper]);

  useEffect(() => {
    playAudio(t.instruction, language);
  }, [language, t.instruction]);

  const updateUndoRedoState = () => {
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  };

  const saveSnapshot = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [...historyRef.current.slice(-(MAX_HISTORY - 1)), snap];
    redoRef.current = [];
    updateUndoRedoState();
  };

  const handleUndo = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    redoRef.current.push(ctx.getImageData(0, 0, CANVAS_W, CANVAS_H));
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
    updateUndoRedoState();
  };

  const handleRedo = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas || redoRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, CANVAS_W, CANVAS_H));
    const next = redoRef.current.pop();
    if (next) ctx.putImageData(next, 0, 0);
    updateUndoRedoState();
  };

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
      y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
    };
  };

  const drawSparklesAround = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (radius + 10);
      const sx = x + Math.cos(angle) * dist;
      const sy = y + Math.sin(angle) * dist;
      const size = Math.random() * 3.2 + 1.5;
      ctx.fillStyle = Math.random() > 0.35 ? '#fef08a' : '#ffffff';
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveSnapshot();
    const { x, y } = getCoords(e);
    setHasDrawn(true);
    setSavedBanner(false);

    if (tool === 'stamp') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = `${brushSize * 2 + 28}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeStamp, x, y);
      ctx.restore();
      playSfx('pop');
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    lastPointRef.current = { x, y };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      // destination-out removes pixels ONLY from the transparent drawing layer
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.beginPath();
      ctx.arc(x, y, (brushSize * 2.1) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (tool === 'rainbow') {
      ctx.globalCompositeOperation = 'source-over';
      const hueColor = `hsl(${hueRef.current}, 90%, 55%)`;
      hueRef.current = (hueRef.current + 8) % 360;
      ctx.fillStyle = hueColor;
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (tool === 'sparkle') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      drawSparklesAround(ctx, x, y, brushSize);
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    setIsDrawing(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    const prev = lastPointRef.current;
    if (!canvas || !prev) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoords(e);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(x, y);

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = brushSize * 2.1;
      ctx.stroke();
    } else if (tool === 'rainbow') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = `hsl(${hueRef.current}, 90%, 55%)`;
      hueRef.current = (hueRef.current + 6) % 360;
      ctx.lineWidth = brushSize;
      ctx.stroke();
    } else if (tool === 'sparkle') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = brushSize;
      ctx.stroke();
      drawSparklesAround(ctx, x, y, brushSize);
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.stroke();
    }

    ctx.restore();
    lastPointRef.current = { x, y };
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    lastPointRef.current = null;
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    saveSnapshot();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    playSfx('step');
  };

  const saveCanvas = () => {
    const bgCanvas = bgCanvasRef.current;
    const drawCanvas = drawCanvasRef.current;
    if (!bgCanvas || !drawCanvas) return;

    // Composite background + transparent drawing layer onto one PNG
    const out = document.createElement('canvas');
    out.width = CANVAS_W;
    out.height = CANVAS_H;
    const outCtx = out.getContext('2d');
    if (!outCtx) return;
    outCtx.drawImage(bgCanvas, 0, 0);
    outCtx.drawImage(drawCanvas, 0, 0);

    const link = document.createElement('a');
    link.download = 'edufun-artwork.png';
    link.href = out.toDataURL('image/png');
    link.click();
    playFeedback(true, language);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);

    if (hasDrawn) {
      if (onScore) onScore(15);
      onComplete();
    }
  };

  const toolButtonClass = (active: boolean, activeStyle: string) =>
    `px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-2 transition-all active:scale-95 ${
      active ? `${activeStyle} shadow-xs` : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
    }`;

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader title={t.title} instruction={t.instruction} language={language} onBack={onBack} />

      {/* Top Tool Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="inline-flex flex-wrap bg-slate-100 p-1 rounded-2xl gap-1">
          {PAPER_TYPES.map((p) => (
            <button
              key={p}
              onClick={() => setPaper(p)}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                paper === p ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.paper[p]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            aria-label={t.undo}
          >
            <Undo2 size={16} />
            <span className="hidden sm:inline">{t.undo}</span>
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            aria-label={t.redo}
          >
            <Redo2 size={16} />
            <span className="hidden sm:inline">{t.redo}</span>
          </button>
          <button
            onClick={clearCanvas}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            aria-label={t.clear}
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">{t.clear}</span>
          </button>
          <button
            onClick={saveCanvas}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-transform"
          >
            <Download size={16} />
            {savedBanner ? t.savedTip : t.save}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-4 items-center lg:items-start justify-center">
        {/* Left Palette & Stamps */}
        <div className="flex lg:flex-col gap-3 bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-200 w-full lg:w-[152px] justify-between flex-wrap shadow-2xs">
          <div className="flex flex-wrap lg:flex-col gap-1.5">
            <button onClick={() => setTool('brush')} className={toolButtonClass(tool === 'brush', 'bg-indigo-600 text-white border-indigo-700')}>
              <Pencil size={14} /> {t.draw}
            </button>
            <button
              onClick={() => setTool('rainbow')}
              className={toolButtonClass(tool === 'rainbow', 'bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 text-white border-indigo-400')}
            >
              <Rainbow size={14} /> {t.rainbow}
            </button>
            <button
              onClick={() => setTool('sparkle')}
              className={toolButtonClass(tool === 'sparkle', 'bg-fuchsia-600 text-white border-fuchsia-700')}
            >
              <Sparkles size={14} /> {t.sparkle}
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={toolButtonClass(tool === 'eraser', 'bg-amber-500 text-white border-amber-600')}
            >
              <Eraser size={14} /> {t.eraser}
            </button>
          </div>

          <div className="grid grid-cols-6 lg:grid-cols-3 gap-1.5">
            {COLORS.map((c) => {
              const selected = (tool === 'brush' || tool === 'sparkle') && color === c;
              return (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c);
                    if (tool === 'eraser' || tool === 'stamp' || tool === 'rainbow') setTool('brush');
                  }}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform shadow-2xs ${
                    selected ? 'scale-115 border-slate-900 ring-2 ring-indigo-300' : c === '#ffffff' ? 'border-slate-300' : 'border-white'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              );
            })}
          </div>

          <div className="flex lg:grid lg:grid-cols-4 gap-1.5 items-center">
            {BRUSH_SIZES.map((sz) => (
              <button
                key={sz}
                onClick={() => setBrushSize(sz)}
                className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer border-2 transition-all ${
                  brushSize === sz ? 'bg-indigo-100 border-indigo-500 scale-105' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
                aria-label={`Size ${sz}`}
              >
                <span className="bg-slate-800 rounded-full block" style={{ width: Math.min(20, sz * 0.7), height: Math.min(20, sz * 0.7) }} />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-6 lg:grid-cols-3 gap-1.5">
            {STAMPS.map((st) => (
              <button
                key={st}
                onClick={() => {
                  setActiveStamp(st);
                  setTool('stamp');
                }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-xl cursor-pointer border-2 transition-transform active:scale-90 ${
                  tool === 'stamp' && activeStamp === st
                    ? 'bg-amber-100 border-amber-400 scale-105 shadow-xs'
                    : 'bg-white border-slate-200 hover:bg-amber-50/50'
                }`}
                aria-label={`Stamp ${st}`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Stacked 2-Layer Canvas (Background underneath, transparent drawing on top) */}
        <div className="relative bg-white rounded-3xl shadow-md border-2 border-slate-200 overflow-hidden touch-none flex-1 max-w-[780px] w-full aspect-[10/7]">
          <canvas
            ref={bgCanvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="absolute inset-0 w-full h-full pointer-events-none block"
          />
          <canvas
            ref={drawCanvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className={`relative z-10 w-full h-full block touch-none ${
              tool === 'eraser' ? 'cursor-cell' : tool === 'stamp' ? 'cursor-pointer' : 'cursor-crosshair'
            }`}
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
