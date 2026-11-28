import { createInitialState, defaultNotificationSettings } from './defaults'
import type { AppState } from '../types'
import { STORAGE_KEY } from '../types'
import { recomputeAllHabits } from './rehydrate'
import { applyDailyRollover, dayKey } from './habits'

export function loadState(key = STORAGE_KEY): AppState {
  const base = createInitialState()
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || typeof parsed !== 'object') return base

    const merged: AppState = {
      ...base,
      ...parsed,
      habits: Array.isArray(parsed.habits) ? parsed.habits : base.habits,
      journal: Array.isArray(parsed.journal) ? parsed.journal : base.journal,
      moodByDate: parsed.moodByDate && typeof parsed.moodByDate === 'object' ? parsed.moodByDate : {},
      todos: parsed.todos && typeof parsed.todos === 'object' ? parsed.todos : {},
      xp: typeof parsed.xp === 'number' ? parsed.xp : base.xp,
      achievements: Array.isArray(parsed.achievements) && parsed.achievements.length
        ? parsed.achievements
        : base.achievements,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      notificationSettings: {
        ...defaultNotificationSettings(),
        ...parsed.notificationSettings,
      },
      focusSessions: typeof parsed.focusSessions === 'number' ? parsed.focusSessions : base.focusSessions,
    }

    merged.habits = recomputeAllHabits(merged.habits)
    return applyDailyRollover({
      ...merged,
      focusMinutes: typeof parsed.focusMinutes === 'number' ? parsed.focusMinutes : base.focusMinutes,
      xpToday: parsed.xpToday && typeof parsed.xpToday === 'object' ? parsed.xpToday : {},
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : dayKey(new Date()),
      streakFreezes: typeof parsed.streakFreezes === 'number' ? parsed.streakFreezes : base.streakFreezes,
      onboardingComplete: typeof parsed.onboardingComplete === 'boolean' ? parsed.onboardingComplete : base.onboardingComplete,
    })
  } catch {
    return base
  }
}

export function saveState(state: AppState, key = STORAGE_KEY): boolean {
  try { localStorage.setItem(key, JSON.stringify(state)); return true } catch { return false }
}
export const guestKey = 'ascend-guest-v4'
export const accountKey = (uid: string) => 'ascend-account-v4:' + uid

