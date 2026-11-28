import { Language } from '../types';

export let isMuted = false;

export const toggleMute = () => {
  isMuted = !isMuted;
  if (isMuted && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  return isMuted;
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
  const langVoices = voices.filter(v => v.lang.startsWith(lang.split('-')[0]));

  const preferredVoice = langVoices.find(v => {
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
    const googleVoice = langVoices.find(v => v.name.includes('Google'));
    utterance.voice = googleVoice || (langVoices.length > 1 ? langVoices[1] : langVoices[0]);
  }

  utterance.rate = 0.96;
  utterance.pitch = 1.05;

  window.speechSynthesis.speak(utterance);
};
