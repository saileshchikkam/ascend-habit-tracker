export type ViewId =
  | 'dashboard'
  | 'habits'
  | 'analytics'
  | 'achievements'
  | 'journal'
  | 'notifications'
  | 'settings'

export type HabitCategory =
  | 'fitness'
  | 'mind'
  | 'discipline'
  | 'focus'
  | 'learning'
  | 'dopamine'
  | 'health'
  | 'growth'
  | 'custom'

// Expanded colors to 15 bright, vibrant, eye-catchy options
export type HabitColor = 
  | 'emerald' | 'violet' | 'cyan' | 'gold' | 'rose'
  | 'blue' | 'green' | 'orange' | 'pink' | 'purple'
  | 'teal' | 'yellow' | 'indigo' | 'fuchsia' | 'sky'

export interface Habit {
  id: string
  title: string
  icon: string
  color: HabitColor
  category: HabitCategory
  /** Legacy YYYY-MM-DD -> completed map, kept for migration and compatibility */
  completions: Record<string, boolean>
  /** YYYY-MM-DD -> rich completion record */
  completionHistory: Record<string, HabitDayRecord>
  completedToday: boolean
  streak: number
  bestStreak: number
  relapseCount: number
  xpReward: number
  lastRelapse?: string
  /** After a relapse, only completions on/after this date count toward streak */
  chainStart?: string
  createdAt: string
  updatedAt: string
}

export interface HabitDayRecord {
  completed: boolean
  completedAt?: string
  missed?: boolean
  frozen?: boolean
  xpEarned?: number
}

export interface JournalEntry {
  id: string
  date: string
  text?: string
  wentWell?: string
  distracted?: string
  improveTomorrow?: string
}

export interface MoodEntry {
  date: string
  value: number
}

export interface Todo {
  id: string
  text: string
  completed: boolean
}

export interface InAppNotification {
  id: string
  title: string
  body: string
  createdAt: string
  read: boolean
  type: 'info' | 'success' | 'warning' | 'milestone'
}

export type MotivationalIntensity = 'low' | 'medium' | 'high'

export interface NotificationSettings {
  browserEnabled: boolean
  reminderTime: string
  eveningReminderTime: string
  emailEnabled: boolean
  email: string
  emailDaily: boolean
  emailWeekly: boolean
  smsEnabled: boolean
  phone: string
  smsStreakWarnings: boolean
  smsMilestones: boolean
  quietStart: string
  quietEnd: string
  intensity: MotivationalIntensity
  inactivityNudge: boolean
  streakProtection: boolean
  streakFreezeEnabled: boolean
  darkMode: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  xpReward: number
  unlocked: boolean
  unlockedAt?: string
}

export interface AppState {
  habits: Habit[]
  journal: JournalEntry[]
  moodByDate: Record<string, number>
  todos: Record<string, Todo[]> // YYYY-MM-DD -> daily todos
  xp: number
  achievements: Achievement[]
  notifications: InAppNotification[]
  notificationSettings: NotificationSettings
  focusSessions: number
  focusMinutes: number
  xpToday: Record<string, number>
  lastActiveDate: string
  streakFreezes: number
  onboardingComplete: boolean
  lastReminderSent?: string
}

export const STORAGE_KEY = 'vtracker-state-v3'
