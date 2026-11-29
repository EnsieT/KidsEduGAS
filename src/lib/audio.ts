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

export type CreatureSoundType =
  | 'roar'
  | 'trumpet'
  | 'snort'
  | 'bark'
  | 'peacock'
  | 'hoot'
  | 'penguin'
  | 'bubbles'
  | 'splash';

function scheduleGlide(
  ctx: AudioContext,
  startFreq: number,
  endFreq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.2
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export const playCreatureSound = (sound: CreatureSoundType) => {
  if (isMuted) return;
  const ctx = getSfxContext();
  if (!ctx) return;

  switch (sound) {
    case 'roar':
      scheduleGlide(ctx, 165, 72, 0, 0.55, 'sawtooth', 0.16);
      scheduleGlide(ctx, 110, 58, 0.06, 0.52, 'triangle', 0.2);
      break;
    case 'trumpet':
      scheduleGlide(ctx, 290, 640, 0, 0.24, 'sawtooth', 0.14);
      scheduleGlide(ctx, 640, 480, 0.22, 0.32, 'sawtooth', 0.13);
      scheduleGlide(ctx, 580, 720, 0.05, 0.22, 'triangle', 0.14);
      break;
    case 'snort':
      scheduleGlide(ctx, 220, 150, 0, 0.16, 'triangle', 0.16);
      scheduleGlide(ctx, 200, 140, 0.2, 0.18, 'triangle', 0.15);
      break;
    case 'bark':
      scheduleGlide(ctx, 520, 310, 0, 0.14, 'sawtooth', 0.12);
      scheduleGlide(ctx, 560, 340, 0.19, 0.16, 'sawtooth', 0.12);
      break;
    case 'peacock':
      scheduleGlide(ctx, 620, 920, 0, 0.18, 'triangle', 0.18);
      scheduleGlide(ctx, 900, 540, 0.18, 0.34, 'sawtooth', 0.11);
      break;
    case 'hoot':
      scheduleTone(ctx, 430, 0, 0.22, 'sine', 0.24);
      scheduleTone(ctx, 392, 0.3, 0.16, 'sine', 0.22);
      scheduleGlide(ctx, 415, 365, 0.5, 0.3, 'sine', 0.22);
      break;
    case 'penguin':
      scheduleGlide(ctx, 520, 680, 0, 0.12, 'triangle', 0.18);
      scheduleGlide(ctx, 620, 460, 0.16, 0.16, 'triangle', 0.18);
      scheduleGlide(ctx, 540, 660, 0.36, 0.12, 'triangle', 0.16);
      break;
    case 'bubbles':
      scheduleGlide(ctx, 280, 620, 0, 0.1, 'sine', 0.18);
      scheduleGlide(ctx, 380, 780, 0.11, 0.1, 'sine', 0.18);
      scheduleGlide(ctx, 460, 940, 0.22, 0.11, 'sine', 0.18);
      scheduleGlide(ctx, 340, 720, 0.35, 0.1, 'sine', 0.16);
      break;
    case 'splash':
      scheduleTone(ctx, 110, 0, 0.18, 'triangle', 0.22);
      scheduleTone(ctx, 123, 0.22, 0.18, 'triangle', 0.22);
      scheduleGlide(ctx, 260, 580, 0.42, 0.12, 'sine', 0.16);
      scheduleGlide(ctx, 340, 760, 0.54, 0.12, 'sine', 0.16);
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
