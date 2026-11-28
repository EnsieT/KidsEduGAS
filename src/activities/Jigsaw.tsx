import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { Eye, EyeOff } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Jigsaw Puzzle',
    instruction: 'Tap two tiles to swap them and complete the picture!',
    preview: 'Hold Preview',
    swaps: 'Swaps',
    modes: { standard: '3×3 (9 pcs)', challenge: '4×4 (16 pcs)' },
  },
  'hi-IN': {
    title: 'जिगसॉ पहेली',
    instruction: 'चित्र पूरा करने के लिए दो टुकड़ों को टैप करके बदलें!',
    preview: 'पूर्वावलोकन',
    swaps: 'चालें',
    modes: { standard: '3×3 (9 टुकड़े)', challenge: '4×4 (16 टुकड़े)' },
  },
  'gu-IN': {
    title: 'જીગ્સૉ કોયડો',
    instruction: 'ચિત્ર પૂર્ણ કરવા બે ટુકડાઓ પર ટૅપ કરીને બદલો!',
    preview: 'પૂર્વાવલોકન',
    swaps: 'ચાલ',
    modes: { standard: '3×3 (9 ટુકડા)', challenge: '4×4 (16 ટુકડા)' },
  },
};

const SVG_ROCKET = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#1e1b4b"/>
  <circle cx="48" cy="52" r="3" fill="#fde047"/>
  <circle cx="250" cy="70" r="4" fill="#fff"/>
  <circle cx="70" cy="230" r="3" fill="#fff"/>
  <circle cx="240" cy="240" r="18" fill="#fbbf24"/>
  <path d="M 150 38 Q 186 100 186 184 L 114 184 Q 114 100 150 38 Z" fill="#f1f5f9"/>
  <path d="M 114 184 L 84 226 L 128 184 Z" fill="#ef4444"/>
  <path d="M 186 184 L 216 226 L 172 184 Z" fill="#ef4444"/>
  <circle cx="150" cy="120" r="20" fill="#38bdf8" stroke="#0284c7" stroke-width="5"/>
  <path d="M 128 184 Q 150 232 172 184 Z" fill="#f97316"/>
  <path d="M 138 184 Q 150 212 162 184 Z" fill="#fde047"/>
</svg>
`);

const SVG_CASTLE = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="210" fill="#7dd3fc"/>
  <rect y="210" width="300" height="90" fill="#4ade80"/>
  <circle cx="250" cy="55" r="26" fill="#fde047"/>
  <rect x="70" y="120" width="160" height="100" fill="#e2e8f0"/>
  <rect x="50" y="90" width="45" height="130" fill="#cbd5e1"/>
  <rect x="205" y="90" width="45" height="130" fill="#cbd5e1"/>
  <polygon points="72,40 42,90 102,90" fill="#4f46e5"/>
  <polygon points="227,40 197,90 257,90" fill="#4f46e5"/>
  <polygon points="150,60 115,120 185,120" fill="#ec4899"/>
  <path d="M 128 220 V 170 A 22 22 0 0 1 172 170 V 220 Z" fill="#78350f"/>
  <rect x="65" y="130" width="15" height="25" rx="7" fill="#1e293b"/>
  <rect x="220" y="130" width="15" height="25" rx="7" fill="#1e293b"/>
</svg>
`);

const SVG_REEF = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#0284c7"/>
  <rect y="235" width="300" height="65" fill="#fde68a"/>
  <circle cx="65" cy="60" r="10" fill="#bae6fd" opacity="0.6"/>
  <circle cx="80" cy="40" r="6" fill="#bae6fd" opacity="0.6"/>
  <ellipse cx="145" cy="145" rx="58" ry="34" fill="#fb923c"/>
  <polygon points="200,145 245,112 245,178" fill="#ea580c"/>
  <rect x="125" y="114" width="14" height="62" fill="#ffffff" opacity="0.9"/>
  <circle cx="110" cy="138" r="7" fill="#0f172a"/>
  <circle cx="108" cy="136" r="2.5" fill="#ffffff"/>
  <path d="M 40 245 Q 55 190 45 160" stroke="#16a34a" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M 255 245 Q 240 190 260 165" stroke="#22c55e" stroke-width="14" fill="none" stroke-linecap="round"/>
  <circle cx="180" cy="255" r="14" fill="#ec4899"/>
</svg>
`);

const SVG_HOUSE = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <rect width="300" height="215" fill="#bae6fd"/>
  <rect y="215" width="300" height="85" fill="#86efac"/>
  <circle cx="52" cy="52" r="24" fill="#facc15"/>
  <rect x="80" y="130" width="140" height="105" fill="#fef3c7"/>
  <polygon points="150,48 56,130 244,130" fill="#ef4444"/>
  <rect x="130" y="175" width="40" height="60" rx="4" fill="#7c3aed"/>
  <circle cx="160" cy="206" r="4" fill="#fbbf24"/>
  <rect x="96" y="148" width="28" height="28" rx="4" fill="#38bdf8"/>
  <rect x="176" y="148" width="28" height="28" rx="4" fill="#38bdf8"/>
</svg>
`);

const IMAGES = [
  `data:image/svg+xml;utf8,${SVG_ROCKET}`,
  `data:image/svg+xml;utf8,${SVG_CASTLE}`,
  `data:image/svg+xml;utf8,${SVG_REEF}`,
  `data:image/svg+xml;utf8,${SVG_HOUSE}`,
];

export default function Jigsaw({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [gridSize, setGridSize] = useState<3 | 4>(3);
  const [images] = useState<string[]>(() => [...IMAGES].sort(() => Math.random() - 0.5));
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [pieces, setPieces] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [swaps, setSwaps] = useState(0);
  const t = TRANSLATIONS[language];

  const imageUrl = images[currentImageIndex];

  const generateLevel = useCallback((size: 3 | 4) => {
    const count = size * size;
    const arr = Array.from({ length: count }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((p, idx) => p === idx)) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    setPieces(arr);
    setSelected(null);
    setSwaps(0);
  }, []);

  useEffect(() => {
    if (imageUrl) {
      generateLevel(gridSize);
      playAudio(t.instruction, language);
    }
  }, [imageUrl, gridSize, generateLevel, language, t.instruction]);

  const handlePieceClick = (index: number) => {
    if (selected === null) {
      setSelected(index);
      return;
    }
    if (selected === index) {
      setSelected(null);
      return;
    }

    const newPieces = [...pieces];
    [newPieces[selected], newPieces[index]] = [newPieces[index], newPieces[selected]];
    setPieces(newPieces);
    setSelected(null);
    setSwaps((s) => s + 1);

    if (newPieces.every((p, i) => p === i)) {
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
      playFeedback(true, language);
      if (onScore) onScore(gridSize === 4 ? 25 : 15);
      setTimeout(() => {
        const nextIndex = currentImageIndex + 1;
        if (nextIndex >= images.length) {
          onComplete();
        } else {
          setCurrentImageIndex(nextIndex);
        }
      }, 1800);
    }
  };

  if (!imageUrl) return null;

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={t.instruction}
        language={language}
        onBack={onBack}
        progress={{ current: currentImageIndex + 1, total: images.length }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
          {([3, 4] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => setGridSize(sz)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                gridSize === sz ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sz === 3 ? t.modes.standard : t.modes.challenge}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-600 font-mono-num">
            {t.swaps}: <span className="text-slate-900">{swaps}</span>
          </span>
          <button
            className="flex items-center gap-2 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer select-none"
            onPointerDown={() => setShowPreview(true)}
            onPointerUp={() => setShowPreview(false)}
            onPointerLeave={() => setShowPreview(false)}
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            {t.preview}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-2">
        <div className="w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] relative bg-slate-200 p-2 rounded-2xl shadow-md border border-slate-300">
          <AnimatePresence>
            {showPreview && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-2 z-20 rounded-xl overflow-hidden"
                style={{ backgroundImage: `url(${imageUrl})`, backgroundSize: '100% 100%' }}
              />
            )}
          </AnimatePresence>

          <div
            className="w-full h-full grid gap-1"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {pieces.map((piece, i) => {
              const x = (piece % gridSize) * (100 / (gridSize - 1));
              const y = Math.floor(piece / gridSize) * (100 / (gridSize - 1));
              return (
                <motion.div
                  key={i}
                  whileHover={{ scale: 0.97 }}
                  onClick={() => handlePieceClick(i)}
                  className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-transform ${
                    selected === i ? 'border-indigo-600 scale-95 ring-2 ring-indigo-300' : 'border-white/40'
                  }`}
                  style={{
                    backgroundImage: `url(${imageUrl})`,
                    backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                    backgroundPosition: `${x}% ${y}%`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
