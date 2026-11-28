import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback } from '../lib/audio';
import { RotateCcw } from 'lucide-react';

const TRANSLATIONS = {
  'en-IN': {
    title: 'Melody Studio',
    freeInst: 'Play your own songs on the rainbow keyboard!',
    songInst: 'Follow the glowing key to play the melody!',
    freePlay: 'Free Play',
    sound: 'Sound',
    reset: 'Restart Song',
  },
  'hi-IN': {
    title: 'संगीत स्टूडियो',
    freeInst: 'कीबोर्ड पर अपनी धुन बनाएँ या गाना बजाएँ!',
    songInst: 'गाना बजाने के लिए चमकती कुंजी दबाएँ!',
    freePlay: 'अपनी धुन',
    sound: 'आवाज़',
    reset: 'फिर से बजाएँ',
  },
  'gu-IN': {
    title: 'સંગીત સ્ટુડિયો',
    freeInst: 'કીબોર્ડ પર તમારી પોતાની ધૂન બનાવો!',
    songInst: 'ગીત વગાડવા ચમકતી કી દબાવો!',
    freePlay: 'ફ્રી પ્લે',
    sound: 'અવાજ',
    reset: 'ફરી શરૂ કરો',
  },
};

const NOTES = [
  { id: 'C4', label: 'C', freq: 261.63, color: 'bg-rose-500' },
  { id: 'D4', label: 'D', freq: 293.66, color: 'bg-orange-500' },
  { id: 'E4', label: 'E', freq: 329.63, color: 'bg-amber-500' },
  { id: 'F4', label: 'F', freq: 349.23, color: 'bg-emerald-500' },
  { id: 'G4', label: 'G', freq: 392.00, color: 'bg-teal-500' },
  { id: 'A4', label: 'A', freq: 440.00, color: 'bg-sky-500' },
  { id: 'B4', label: 'B', freq: 493.88, color: 'bg-indigo-500' },
  { id: 'C5', label: 'C+', freq: 523.25, color: 'bg-purple-500' },
];

const SONGS = [
  { id: 'twinkle', name: 'Twinkle Star', notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'] },
  { id: 'mary', name: 'Mary Lamb', notes: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', 'D4', 'D4', 'D4', 'E4', 'G4', 'G4'] },
  { id: 'jingle', name: 'Jingle Bells', notes: ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4'] },
];

type WaveType = 'triangle' | 'sine' | 'square';

let audioCtx: AudioContext | null = null;

export default function MusicMaker({ language, onBack, onScore }: ActivityProps) {
  const [selectedSongId, setSelectedSongId] = useState<string>('twinkle');
  const [stepIdx, setStepIdx] = useState(0);
  const [wave, setWave] = useState<WaveType>('triangle');
  const t = TRANSLATIONS[language];

  const activeSong = SONGS.find((s) => s.id === selectedSongId) || null;
  const targetNoteId = activeSong ? activeSong.notes[stepIdx] : null;
  const instruction = activeSong ? t.songInst : t.freeInst;

  useEffect(() => {
    playAudio(instruction, language);
  }, [selectedSongId, language, instruction]);

  const playTone = (freq: number) => {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(wave === 'square' ? 0.18 : 0.4, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.008, audioCtx.currentTime + 0.75);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.75);
  };

  const handleKeyPress = (note: (typeof NOTES)[0]) => {
    playTone(note.freq);
    if (!activeSong) return;

    if (note.id === targetNoteId) {
      const nextStep = stepIdx + 1;
      if (nextStep >= activeSong.notes.length) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        playFeedback(true, language);
        if (onScore) onScore(15);
        setStepIdx(0);
      } else {
        setStepIdx(nextStep);
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ActivityHeader
        title={t.title}
        instruction={instruction}
        language={language}
        onBack={onBack}
        progress={activeSong ? { current: stepIdx, total: activeSong.notes.length } : undefined}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
          {SONGS.map((song) => (
            <button
              key={song.id}
              onClick={() => {
                setSelectedSongId(song.id);
                setStepIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedSongId === song.id ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {song.name}
            </button>
          ))}
          <button
            onClick={() => {
              setSelectedSongId('free');
              setStepIdx(0);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              selectedSongId === 'free' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.freePlay}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
            {([
              { id: 'triangle', label: 'Bell' },
              { id: 'sine', label: 'Flute' },
              { id: 'square', label: 'Chiptune' },
            ] as const).map((w) => (
              <button
                key={w.id}
                onClick={() => setWave(w.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  wave === w.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
          {activeSong && (
            <button
              onClick={() => setStepIdx(0)}
              className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer"
              title={t.reset}
              aria-label={t.reset}
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-2">
        {activeSong && (
          <div className="flex flex-wrap justify-center gap-1.5 max-w-2xl">
            {activeSong.notes.map((nId, idx) => {
              const label = NOTES.find((n) => n.id === nId)?.label ?? nId;
              const isCurrent = idx === stepIdx;
              const isDone = idx < stepIdx;
              return (
                <span
                  key={idx}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-extrabold font-mono-num border ${
                    isCurrent
                      ? 'bg-indigo-600 text-white border-indigo-700 scale-110 shadow-sm'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {label}
                </span>
              );
            })}
          </div>
        )}

        <div className="flex gap-1.5 sm:gap-3 p-4 sm:p-6 bg-slate-50 rounded-3xl border border-slate-200 shadow-sm w-full max-w-2xl justify-center">
          {NOTES.map((n) => {
            const isTarget = targetNoteId === n.id;
            return (
              <motion.button
                key={n.id}
                whileHover={{ y: -4 }}
                whileTap={{ y: 6, scale: 0.96 }}
                onClick={() => handleKeyPress(n)}
                className={`flex-1 max-w-[68px] h-48 sm:h-60 rounded-b-2xl rounded-t-xl shadow-sm flex flex-col items-center justify-end pb-5 text-white font-extrabold text-lg sm:text-2xl cursor-pointer transition-all ${n.color} ${
                  isTarget ? 'ring-4 ring-slate-900 -translate-y-2 shadow-lg' : 'opacity-90 hover:opacity-100'
                }`}
              >
                {isTarget && <span className="mb-auto mt-3 text-xl">▼</span>}
                <span>{n.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
