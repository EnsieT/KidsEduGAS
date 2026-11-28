export interface ExplorerProfile {
  name: string;
  avatar: string;
}

export interface ActivityStat {
  completions: number;
  starsEarned: number;
  lastPlayed: string;
}

export interface StreakData {
  count: number;
  lastDate: string; // YYYY-MM-DD
}

export const AVATAR_OPTIONS = ['👩‍🚀', '🦖', '🦊', '🦄', '🤖', '🦁', '🐼', '🧙'];

const KEYS = {
  profile: 'edufun_profile',
  stats: 'edufun_activity_stats',
  streak: 'edufun_streak',
};

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadProfile(): ExplorerProfile {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.name === 'string' && typeof parsed.avatar === 'string') {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { name: 'Explorer', avatar: '👩‍🚀' };
}

export function saveProfile(profile: ExplorerProfile) {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function loadActivityStats(): Record<string, ActivityStat> {
  try {
    const raw = localStorage.getItem(KEYS.stats);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

export function saveActivityStats(stats: Record<string, ActivityStat>) {
  localStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

export function loadStreak(): StreakData {
  try {
    const raw = localStorage.getItem(KEYS.streak);
    if (raw) {
      const parsed: StreakData = JSON.parse(raw);
      const today = getTodayKey();
      const yesterday = getYesterdayKey();
      if (parsed.lastDate === today || parsed.lastDate === yesterday) {
        return parsed;
      }
      return { count: 0, lastDate: '' };
    }
  } catch {
    // ignore
  }
  return { count: 0, lastDate: '' };
}

export function touchStreak(current: StreakData): StreakData {
  const today = getTodayKey();
  if (current.lastDate === today) return current;
  const yesterday = getYesterdayKey();
  const next: StreakData = {
    count: current.lastDate === yesterday ? current.count + 1 : 1,
    lastDate: today,
  };
  localStorage.setItem(KEYS.streak, JSON.stringify(next));
  return next;
}

export function clearAllProgress() {
  localStorage.removeItem(KEYS.stats);
  localStorage.removeItem(KEYS.streak);
  localStorage.removeItem('edufun_score');
  localStorage.removeItem('edufun_stickers');
  localStorage.removeItem('edufun_placed');
  localStorage.removeItem('edufun_completed');
}
