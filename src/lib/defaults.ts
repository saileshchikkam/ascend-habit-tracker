import type { Achievement, AppState } from '../types'
import { format } from 'date-fns'

export const ACHIEVEMENT_DEFS: Omit<Achievement, 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'w7',
    title: '7 Day Warrior',
    description: 'Reach a 7-day streak on any habit.',
    xpReward: 120,
  },
  {
    id: 'm30',
    title: '30 Day Monk',
    description: 'Reach a 30-day streak on any habit.',
    xpReward: 400,
  },
  {
    id: 'k100',
    title: '100 Day Ascended',
    description: 'Reach a 100-day streak on any habit.',
    xpReward: 1200,
  },
  {
    id: 'focus',
    title: 'Focus Titan',
    description: 'Complete 10 focus sessions.',
    xpReward: 200,
  },
  {
    id: 'dopamine',
    title: 'Dopamine Master',
    description: 'Keep a discipline habit above 14 days without relapse.',
    xpReward: 350,
  },
  {
    id: 'consistent',
    title: 'Consistency Engine',
    description: 'Complete 50 habit check-ins across your system.',
    xpReward: 300,
  },
  {
    id: 'operator',
    title: '80% Operator',
    description: 'Hold a strong completion rhythm across your habits.',
    xpReward: 500,
  },
]



export function defaultNotificationSettings() {
  return {
    browserEnabled: false,
    reminderTime: '09:00',
    eveningReminderTime: '20:30',
    emailEnabled: false,
    email: '',
    emailDaily: true,
    emailWeekly: true,
    smsEnabled: false,
    phone: '',
    smsStreakWarnings: true,
    smsMilestones: true,
    quietStart: '22:00',
    quietEnd: '07:00',
    intensity: 'high' as const,
    inactivityNudge: true,
    streakProtection: true,
    streakFreezeEnabled: true,
    darkMode: true,
  }
}

export function createInitialState(): AppState {
  return {
    habits: [],
    journal: [],
    moodByDate: {},
    todos: {},
    xp: 0,
    achievements: ACHIEVEMENT_DEFS.map((a) => ({ ...a, unlocked: false })),
    notifications: [],
    notificationSettings: defaultNotificationSettings(),
    focusSessions: 0,
    focusMinutes: 0,
    xpToday: {},
    lastActiveDate: format(new Date(), 'yyyy-MM-dd'),
    streakFreezes: 2,
    onboardingComplete: false,
  }
}
