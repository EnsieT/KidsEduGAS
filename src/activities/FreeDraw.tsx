import { useState, useRef, useEffect, type PointerEvent } from 'react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx } from '../lib/audio';
import { Eraser, Trash2, Download, Undo2, Redo2, Pencil, Sparkles, Rainbow, Smartphone } from 'lucide-react';

type PaperType = 'blank' | 'grid' | 'sky' | 'ocean' | 'space';
type StampPack = 'fun' | 'ocean' | 'space';
type ToolMode = 'brush' | 'rainbow' | 'sparkle' | 'eraser' | 'stamp';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Art Studio',
    instruction: 'Sketch with Rainbow & Sparkle brushes, stamp ocean & space stickers, and erase without losing your background!',
    clear: 'Clear',
    save: 'Save Art',
    undo: 'Undo',
    redo: 'Redo',
    eraser: 'Eraser',
    draw: 'Brush',
    rainbow: 'Rainbow',
    sparkle: 'Sparkle',
    paper: { blank: 'Blank', grid: 'Dot Grid', sky: 'Sky', ocean: 'Ocean', space: 'Space' },
    packs: { fun: 'Fun', ocean: 'Ocean', space: 'Space' },
    savedTip: 'Saved!',
    rotateHint: 'Tip: Rotate sideways for a bigger landscape canvas!',
  },
  'hi-IN': {
    title: 'आर्ट स्टूडियो',
    instruction: 'इंद्रधनुष और चमकदार ब्रश से चित्र बनाएँ, समुद्र और अंतरिक्ष स्टिकर लगाएँ और बैकग्राउंड बचाकर मिटाएँ!',
    clear: 'साफ़ करें',
    save: 'सेव करें',
    undo: 'पीछे जाएँ',
    redo: 'आगे जाएँ',
    eraser: 'इरेज़र',
    draw: 'ब्रश',
    rainbow: 'इंद्रधनुष',
    sparkle: 'चमक',
    paper: { blank: 'सादा', grid: 'बिंदु', sky: 'आसमान', ocean: 'समुद्र', space: 'अंतरिक्ष' },
    packs: { fun: 'मज़ा', ocean: 'समुद्र', space: 'अंतरिक्ष' },
    savedTip: 'सेव!',
    rotateHint: 'बड़े कैनवास के लिए फ़ोन को आड़ा (लैंडस्केप) घुमाएँ!',
  },
  'gu-IN': {
    title: 'આર્ટ સ્ટુડિયો',
    instruction: 'મેઘધનુષ અને ચમકદાર બ્રશથી ચિત્ર દોરો, સમુદ્ર અને અવકાશ સ્ટીકર લગાવો અને બેકગ્રાઉન્ડ બચાવીને ભૂંસો!',
    clear: 'સાફ કરો',
    save: 'સાચવો',
    undo: 'પાછા જાઓ',
    redo: 'આગળ જાઓ',
    eraser: 'રબર',
    draw: 'બ્રશ',
    rainbow: 'મેઘધનુષ',
    sparkle: 'ચમક',
    paper: { blank: 'સાદું', grid: 'ડોટ', sky: 'આકાશ', ocean: 'સમુદ્ર', space: 'અવકાશ' },
    packs: { fun: 'મજા', ocean: 'સમુદ્ર', space: 'અવકાશ' },
    savedTip: 'સાચવ્યું!',
    rotateHint: 'મોટા કેનવાસ માટે ફોનને આડો (લેન્ડસ્કેપ) ફેરવો!',
  },
};

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
  '#6366f1', '#9333ea', '#ec4899', '#92400e', '#0f172a', '#ffffff',
];

const BRUSH_SIZES = [5, 11, 19, 30];

const STAMP_PACKS: Record<StampPack, string[]> = {
  fun: ['⭐', '❤️', '🌈', '🦖', '🌸', '🦋', '🦄', '☀️', '☁️', '🎈', '🐱', '👑'],
  ocean: ['🐠', '🐟', '🐡', '🐙', '🐬', '🐳', '🦈', '🐢', '🦀', '🐚', '🪼', '🪸'],
  space: ['🚀', '🛸', '🪐', '🌙', '⭐', '☄️', '🌎', '👽', '👨‍🚀', '✨', '🔭', '🛰️'],
};

const PAPER_TYPES: PaperType[] = ['blank', 'grid', 'sky', 'ocean', 'space'];
const PACK_KEYS: StampPack[] = ['fun', 'ocean', 'space'];

// Widescreen 16:10 canvas gives extra room in landscape mode on phones & tablets
const CANVAS_W = 960;
const CANVAS_H = 600;
const MAX_HISTORY = 20;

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
  const [stampPack, setStampPack] = useState<StampPack>('fun');
  const [activeStamp, setActiveStamp] = useState(STAMP_PACKS.fun[0]);
  const [paper, setPaper] = useState<PaperType>('sky');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const t = TRANSLATIONS[language];

  const handlePaperChange = (nextPaper: PaperType) => {
    setPaper(nextPaper);
    // Automatically surface matching stamps (e.g., fish & coral for Ocean)
    const matchedPack: StampPack = nextPaper === 'ocean' ? 'ocean' : nextPaper === 'space' ? 'space' : 'fun';
    setStampPack(matchedPack);
    if (tool === 'stamp' && !STAMP_PACKS[matchedPack].includes(activeStamp)) {
      setActiveStamp(STAMP_PACKS[matchedPack][0]);
    }
  };

  const handlePackChange = (nextPack: StampPack) => {
    setStampPack(nextPack);
    setActiveStamp(STAMP_PACKS[nextPack][0]);
    setTool('stamp');
  };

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
      for (let x = 28; x < CANVAS_W; x += 30) {
        for (let y = 28; y < CANVAS_H; y += 30) {
          ctx.beginPath();
          ctx.arc(x, y, 2.3, 0, Math.PI * 2);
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
      ctx.arc(825, 96, 46, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy clouds
      const drawCloud = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
        ctx.arc(cx + 28 * s, cy - 11 * s, 30 * s, 0, Math.PI * 2);
        ctx.arc(cx + 58 * s, cy, 24 * s, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(135, 108, 1.05);
      drawCloud(470, 88, 0.9);

      // Rolling green hills
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.73);
      ctx.quadraticCurveTo(260, CANVAS_H * 0.64, 520, CANVAS_H * 0.73);
      ctx.quadraticCurveTo(760, CANVAS_H * 0.81, CANVAS_W, CANVAS_H * 0.69);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.8);
      ctx.quadraticCurveTo(360, CANVAS_H * 0.73, 660, CANVAS_H * 0.82);
      ctx.quadraticCurveTo(820, CANVAS_H * 0.86, CANVAS_W, CANVAS_H * 0.77);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'ocean') {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#67e8f9');
      grad.addColorStop(0.5, '#0ea5e9');
      grad.addColorStop(1, '#0369a1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Sun rays
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(110 + i * 225, 0);
        ctx.lineTo(190 + i * 225, 0);
        ctx.lineTo(340 + i * 225, CANVAS_H * 0.8);
        ctx.lineTo(195 + i * 225, CANVAS_H * 0.8);
        ctx.closePath();
        ctx.fill();
      }

      // Background seaweed blades (safe on bg layer — never erased!)
      const drawSeaweed = (x: number, h: number, colorHex: string) => {
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, CANVAS_H - 55);
        ctx.quadraticCurveTo(x - 16, CANVAS_H - 55 - h * 0.35, x + 6, CANVAS_H - 55 - h * 0.7);
        ctx.quadraticCurveTo(x + 18, CANVAS_H - 55 - h * 0.9, x - 4, CANVAS_H - 55 - h);
        ctx.stroke();
      };
      drawSeaweed(62, 115, 'rgba(16, 185, 129, 0.75)');
      drawSeaweed(94, 85, 'rgba(52, 211, 153, 0.7)');
      drawSeaweed(865, 130, 'rgba(16, 185, 129, 0.75)');
      drawSeaweed(902, 92, 'rgba(5, 150, 105, 0.72)');

      // Soft coral reef branch silhouettes on seabed
      const drawCoral = (cx: number, cy: number, colorHex: string) => {
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy - 42);
        ctx.moveTo(cx, cy - 18);
        ctx.quadraticCurveTo(cx - 22, cy - 26, cx - 24, cy - 48);
        ctx.moveTo(cx, cy - 24);
        ctx.quadraticCurveTo(cx + 22, cy - 30, cx + 22, cy - 54);
        ctx.stroke();
      };
      drawCoral(195, CANVAS_H - 64, 'rgba(251, 113, 133, 0.72)');
      drawCoral(755, CANVAS_H - 62, 'rgba(251, 146, 60, 0.72)');

      // Bubbles
      ctx.strokeStyle = 'rgba(255,255,255,0.48)';
      ctx.lineWidth = 2.2;
      [
        [130, 340, 12], [160, 275, 8], [148, 215, 6],
        [790, 370, 14], [760, 295, 9], [490, 165, 10], [525, 125, 6],
      ].forEach(([bx, by, br]) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Sandy seabed
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H * 0.85);
      ctx.quadraticCurveTo(280, CANVAS_H * 0.8, 560, CANVAS_H * 0.87);
      ctx.quadraticCurveTo(780, CANVAS_H * 0.91, CANVAS_W, CANVAS_H * 0.83);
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
      for (let i = 0; i < 75; i++) {
        const sx = (i * 137) % CANVAS_W;
        const sy = (i * 97 + 19) % CANVAS_H;
        const sr = i % 7 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.1;
        ctx.fillStyle = i % 5 === 0 ? '#fef08a' : 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft ringed planet
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(790, 140, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,230,138,0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(790, 142, 68, 15, -0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Crescent moon
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(140, 114, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#17153b';
      ctx.beginPath();
      ctx.arc(156, 106, 32, 0, Math.PI * 2);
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
      ctx.font = `${brushSize * 2 + 34}px sans-serif`;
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
    `px-2.5 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer border-2 transition-all active:scale-95 ${
      active ? `${activeStyle} shadow-xs` : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
    }`;

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader title={t.title} instruction={t.instruction} language={language} onBack={onBack} />

      {/* Subtle rotate tip on narrow portrait phones */}
      <div className="flex sm:hidden landscape:hidden items-center justify-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-1.5 mb-2.5">
        <Smartphone size={14} className="rotate-90 shrink-0" />
        <span>{t.rotateHint}</span>
      </div>

      {/* Top Tool Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 landscape:mb-2">
        <div className="inline-flex flex-wrap bg-slate-100 p-1 rounded-2xl gap-1">
          {PAPER_TYPES.map((p) => (
            <button
              key={p}
              onClick={() => handlePaperChange(p)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all ${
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
            className="px-2.5 py-1.5 sm:py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer"
            aria-label={t.undo}
          >
            <Undo2 size={16} />
            <span className="hidden md:inline">{t.undo}</span>
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="px-2.5 py-1.5 sm:py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer"
            aria-label={t.redo}
          >
            <Redo2 size={16} />
            <span className="hidden md:inline">{t.redo}</span>
          </button>
          <button
            onClick={clearCanvas}
            className="px-2.5 py-1.5 sm:py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer"
            aria-label={t.clear}
          >
            <Trash2 size={16} />
            <span className="hidden md:inline">{t.clear}</span>
          </button>
          <button
            onClick={saveCanvas}
            className="px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-transform"
          >
            <Download size={16} />
            {savedBanner ? t.savedTip : t.save}
          </button>
        </div>
      </div>

      {/* Landscape-optimized side-by-side workspace (switches at md OR landscape!) */}
      <div className="flex-1 flex flex-col md:flex-row landscape:flex-row gap-3 items-center md:items-start landscape:items-start justify-center min-h-0">
        {/* Compact Palette & Themed Stamp Drawer */}
        <div className="flex flex-col gap-2.5 landscape:gap-2 bg-slate-50 p-3 landscape:p-2.5 rounded-2xl border-2 border-slate-200 w-full md:w-[196px] landscape:w-[192px] md:shrink-0 landscape:shrink-0 shadow-2xs landscape:max-h-[calc(100dvh-10rem)] landscape:overflow-y-auto hide-scrollbar">
          {/* Brushes + Eraser */}
          <div className="grid grid-cols-4 md:grid-cols-2 landscape:grid-cols-2 gap-1.5">
            <button onClick={() => setTool('brush')} className={toolButtonClass(tool === 'brush', 'bg-indigo-600 text-white border-indigo-700')}>
              <Pencil size={13} /> {t.draw}
            </button>
            <button
              onClick={() => setTool('rainbow')}
              className={toolButtonClass(tool === 'rainbow', 'bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 text-white border-indigo-400')}
            >
              <Rainbow size={13} /> {t.rainbow}
            </button>
            <button
              onClick={() => setTool('sparkle')}
              className={toolButtonClass(tool === 'sparkle', 'bg-fuchsia-600 text-white border-fuchsia-700')}
            >
              <Sparkles size={13} /> {t.sparkle}
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={toolButtonClass(tool === 'eraser', 'bg-amber-500 text-white border-amber-600')}
            >
              <Eraser size={13} /> {t.eraser}
            </button>
          </div>

          {/* Colors + Sizes */}
          <div className="flex flex-wrap md:flex-col landscape:flex-col gap-2 items-center md:items-stretch landscape:items-stretch justify-between">
            <div className="grid grid-cols-6 md:grid-cols-4 landscape:grid-cols-4 gap-1.5">
              {COLORS.map((c) => {
                const selected = (tool === 'brush' || tool === 'sparkle') && color === c;
                return (
                  <button
                    key={c}
                    onClick={() => {
                      setColor(c);
                      if (tool === 'eraser' || tool === 'stamp' || tool === 'rainbow') setTool('brush');
                    }}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 cursor-pointer transition-transform shadow-2xs ${
                      selected ? 'scale-115 border-slate-900 ring-2 ring-indigo-300' : c === '#ffffff' ? 'border-slate-300' : 'border-white'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-1.5 items-center">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setBrushSize(sz)}
                  className={`h-8 rounded-xl flex items-center justify-center cursor-pointer border-2 transition-all ${
                    brushSize === sz ? 'bg-indigo-100 border-indigo-500 scale-105' : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                  aria-label={`Size ${sz}`}
                >
                  <span className="bg-slate-800 rounded-full block" style={{ width: Math.min(20, sz * 0.7), height: Math.min(20, sz * 0.7) }} />
                </button>
              ))}
            </div>
          </div>

          {/* Themed Stamp Pack Switcher (Fun / Ocean / Space) */}
          <div className="border-t border-slate-200 pt-2">
            <div className="grid grid-cols-3 gap-1 mb-1.5 bg-slate-200/70 p-0.5 rounded-xl">
              {PACK_KEYS.map((pack) => (
                <button
                  key={pack}
                  onClick={() => handlePackChange(pack)}
                  className={`py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold cursor-pointer transition-all ${
                    stampPack === pack ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.packs[pack]}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-6 md:grid-cols-4 landscape:grid-cols-4 gap-1">
              {STAMP_PACKS[stampPack].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setActiveStamp(st);
                    setTool('stamp');
                  }}
                  className={`h-9 rounded-xl flex items-center justify-center text-xl cursor-pointer border-2 transition-transform active:scale-90 ${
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
        </div>

        {/* Widescreen 16:10 Stacked 2-Layer Canvas (keeps exact ratio on portrait & landscape!) */}
        <div className="flex-1 w-full flex items-center justify-center min-w-0">
          <div
            className="relative bg-white rounded-3xl shadow-md border-2 border-slate-200 overflow-hidden touch-none w-full max-w-[960px] landscape:max-w-[calc((100dvh-10rem)*1.6)]"
            style={{ aspectRatio: '16 / 10' }}
          >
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
    </div>
  );
}
