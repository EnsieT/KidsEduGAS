import { ArrowLeft, Volume2 } from 'lucide-react';
import { Language } from '../types';
import { playAudio } from '../lib/audio';

interface ActivityHeaderProps {
  title: string;
  instruction: string;
  language: Language;
  onBack: () => void;
  progress?: { current: number; total: number };
}

export function ActivityHeader({ title, instruction, language, onBack, progress }: ActivityHeaderProps) {
  const pct = progress && progress.total > 0 ? Math.min(100, Math.round((progress.current / progress.total) * 100)) : null;

  return (
    <div className="mb-5 pb-4 landscape:mb-2.5 landscape:pb-2 border-b border-slate-200/80">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="h-11 px-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors flex items-center gap-2 font-semibold text-sm shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">
            {language === 'en-IN' ? 'Back' : language === 'hi-IN' ? 'वापस' : 'પાછા'}
          </span>
        </button>

        <div className="flex-1 text-center min-w-0 px-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
            {title}
          </h2>
          {instruction && (
            <p className="text-sm sm:text-base font-medium text-slate-600 mt-0.5 line-clamp-2">
              {instruction}
            </p>
          )}
        </div>

        <button
          onClick={() => playAudio(instruction, language)}
          className="h-11 px-4 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors flex items-center gap-2 font-semibold text-sm shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
          aria-label="Read instruction aloud"
        >
          <Volume2 size={18} />
          <span className="hidden sm:inline">
            {language === 'en-IN' ? 'Listen' : language === 'hi-IN' ? 'सुनें' : 'સાંભળો'}
          </span>
        </button>
      </div>

      {progress && pct !== null && (
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-500 font-mono-num shrink-0">
            {progress.current} / {progress.total}
          </span>
        </div>
      )}
    </div>
  );
}
