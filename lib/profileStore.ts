import { restoreGame } from './gamification';
import type { Profile, ActionRecord } from './types';

const PROFILE_KEY = 'trio_profile_v1';
const ACTIONS_KEY = 'trio_actions_v1';

export const defaultProfile: Profile = {
  points: 0,
  reduceCount: 0,
  reuseCount: 0,
  recycleCount: 0,
  co2Saved: 0,
  streakDays: 1,
  badges: [],
};

export function loadProfile(): Profile {
  if (typeof window === 'undefined') return defaultProfile;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return defaultProfile;
    const result = { ...defaultProfile };
    for (const key of ['points', 'reduceCount', 'reuseCount', 'recycleCount', 'co2Saved', 'streakDays'] as const) {
      if (typeof data[key] === 'number' && Number.isFinite(data[key]) && data[key] >= 0) result[key] = data[key];
    }
    result.badges = Array.isArray(data.badges) ? data.badges.filter((b: unknown) => typeof b === 'string') : [];
    if (typeof data.lastVisit === 'string') result.lastVisit = data.lastVisit;
    result.game = restoreGame(data.game);
    return result;
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(p: Profile) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch { /* session remains usable */ }
}

export function loadActions(): ActionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACTIONS_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter((a) => a && typeof a.id === 'string' && typeof a.title === 'string' && typeof a.points === 'number' && typeof a.date === 'string' && Number.isFinite(Date.parse(a.date))).slice(0, 100) : [];
  } catch {
    return [];
  }
}

export function saveActions(a: ActionRecord[]) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(ACTIONS_KEY, JSON.stringify(a)); } catch { /* session remains usable */ }
}
