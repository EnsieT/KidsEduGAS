import { Language } from '../types';

export let isMuted = false;

export const toggleMute = () => {
  isMuted = !isMuted;
  if (isMuted && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  return isMuted;
};

let sfxCtx: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sfxCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sfxCtx = new AudioCtx();
  }
  if (sfxCtx.state === 'suspended') {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

export type SfxType = 'pop' | 'correct' | 'wrong' | 'win' | 'step' | 'coin';

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.22
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const playSfx = (effect: SfxType) => {
  if (isMuted) return;
  const ctx = getSfxContext();
  if (!ctx) return;

  switch (effect) {
    case 'pop':
      scheduleTone(ctx, 520, 0, 0.09, 'sine', 0.16);
      scheduleTone(ctx, 680, 0.04, 0.08, 'sine', 0.12);
      break;
    case 'step':
      scheduleTone(ctx, 360, 0, 0.08, 'triangle', 0.15);
      break;
    case 'coin':
      scheduleTone(ctx, 987.77, 0, 0.1, 'sine', 0.18);
      scheduleTone(ctx, 1318.51, 0.08, 0.22, 'sine', 0.2);
      break;
    case 'correct':
      scheduleTone(ctx, 523.25, 0, 0.14, 'triangle', 0.22);
      scheduleTone(ctx, 659.25, 0.1, 0.16, 'triangle', 0.22);
      scheduleTone(ctx, 783.99, 0.2, 0.24, 'triangle', 0.24);
      break;
    case 'wrong':
      scheduleTone(ctx, 260, 0, 0.16, 'sawtooth', 0.1);
      scheduleTone(ctx, 210, 0.12, 0.22, 'sawtooth', 0.09);
      break;
    case 'win':
      scheduleTone(ctx, 523.25, 0, 0.14, 'triangle', 0.22);
      scheduleTone(ctx, 659.25, 0.12, 0.14, 'triangle', 0.22);
      scheduleTone(ctx, 783.99, 0.24, 0.14, 'triangle', 0.22);
      scheduleTone(ctx, 1046.5, 0.36, 0.42, 'triangle', 0.26);
      break;
  }
};

const PRAISE: Record<Language, string[]> = {
  'en-IN': ['Awesome job!', 'You got it!', 'Well done!', 'Brilliant!', 'Spot on!'],
  'hi-IN': ['बहुत बढ़िया!', 'शाबाश!', 'बिल्कुल सही!', 'कमाल कर दिया!'],
  'gu-IN': ['ખૂબ સરસ!', 'શાબાશ!', 'બિલકુલ સાચું!', 'અદ્ભુત!'],
};

const RETRY: Record<Language, string[]> = {
  'en-IN': ['Try again!', 'Almost there, try another one!', 'Give it another go!'],
  'hi-IN': ['फिर से कोशिश करें!', 'एक और बार प्रयास करें!'],
  'gu-IN': ['ફરી પ્રયાસ કરો!', 'બીજો વિકલ્પ અજમાવો!'],
};

export const playFeedback = (isCorrect: boolean, lang: Language) => {
  playSfx(isCorrect ? 'correct' : 'wrong');
  const pool = isCorrect ? PRAISE[lang] : RETRY[lang];
  const line = pool[Math.floor(Math.random() * pool.length)];
  playAudio(line, lang);
};

export const playAudio = (text: string, lang: Language) => {
  if (isMuted || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;

  const voices = window.speechSynthesis.getVoices();
  const langVoices = voices.filter((v) => v.lang.startsWith(lang.split('-')[0]));

  const preferredVoice = langVoices.find((v) => {
    const name = v.name.toLowerCase();
    return (
      name.includes('natural') ||
      name.includes('premium') ||
      name.includes('samantha') ||
      name.includes('victoria') ||
      name.includes('zira') ||
      name.includes('aria') ||
      name.includes('jenny') ||
      name.includes('swara') ||
      name.includes('dhwani') ||
      name.includes('veena') ||
      name.includes('lekha') ||
      (name.includes('google') && name.includes('female'))
    );
  });

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  } else if (langVoices.length > 0) {
    const googleVoice = langVoices.find((v) => v.name.includes('Google'));
    utterance.voice = googleVoice || (langVoices.length > 1 ? langVoices[1] : langVoices[0]);
  }

  utterance.rate = 0.96;
  utterance.pitch = 1.05;

  window.speechSynthesis.speak(utterance);
};
