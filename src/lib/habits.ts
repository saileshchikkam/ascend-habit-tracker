import { differenceInCalendarDays, format, parseISO, subDays } from 'date-fns'
import type { AppState, Habit, HabitCategory, HabitColor } from '../types'

export function dayKey(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

export function computeStreak(
  completions: Record<string, boolean> | Habit['completionHistory'],
  anchor: Date = new Date(),
  chainStart?: string,
): number {
  const startBoundary = chainStart

  const walk = (start: Date) => {
    let d = start
    let streak = 0
    for (;;) {
      const key = dayKey(d)
      if (startBoundary && key < startBoundary) break
      const value = completions[key]
      const completed = typeof value === 'boolean' ? value : value?.completed
      const frozen = typeof value === 'boolean' ? false : value?.frozen
      if (frozen) {
        d = subDays(d, 1)
        continue
      }
      if (completed) {
        streak++
        d = subDays(d, 1)
      } else break
      if (streak > 5000) break
    }
    return streak
  }

  const active = (value: boolean | Habit['completionHistory'][string] | undefined) => typeof value === 'boolean' ? value : Boolean(value?.completed || value?.frozen)
  if (active(completions[dayKey(anchor)])) return walk(anchor)
  const y = subDays(anchor, 1)
  if (active(completions[dayKey(y)])) return walk(y)
  return 0
}

export function computeBestStreak(completions: Record<string, boolean> | Habit['completionHistory'], chainStart?: string): number {
  const days = Object.keys(completions).filter(k => (!chainStart || k >= chainStart) && (typeof completions[k] === 'boolean' ? completions[k] : (completions[k] as Habit['completionHistory'][string])?.completed || (completions[k] as Habit['completionHistory'][string])?.frozen)).sort()
  let best = 0, current = 0, previous: string | undefined
  for (const day of days) {
    if (previous && differenceInCalendarDays(parseISO(day), parseISO(previous)) !== 1) current = 0
    const record = completions[day]
    if (typeof record === 'boolean' ? record : record?.completed && !record.frozen) current++
    best = Math.max(best, current)
    previous = day
  }
  return best
}

export function completionRate(habit: Habit, lastDays: number): number {
  const end = new Date()
  let done = 0
  let total = 0
  for (let i = 0; i < lastDays; i++) {
    const d = subDays(end, i)
    const key = dayKey(d)
    if (key < habit.createdAt.slice(0,10)) continue
    total++
    if (isHabitCompletedOn(habit, key)) done++
  }
  return total ? Math.round((done / total) * 100) : 0
}

export function disciplineScore(habits: Habit[], xp: number): number {
  if (!habits.length) return 0
  const rates = habits.map((h) => completionRate(h, 14))
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length
  const streakBoost = Math.min(
    25,
    habits.reduce((m, h) => Math.max(m, h.streak), 0),
  )
  const xpBoost = Math.min(25, Math.floor(xp / 120))
  return Math.min(100, Math.round(avg * 0.5 + streakBoost + xpBoost))
}

export function levelFromXp(xp: number): { level: number; title: string; next: number; progress: number } {
  const thresholds = [0, 120, 300, 600, 1000, 1500, 2200, 3100, 4300, 5800, 7600, 9800, 12500, 16000, 20000, 25000, 31000, 38000, 46000, 55000]
  let level = 1
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]!) {
      level = i + 1
      break
    }
  }
  const titles = [
    'Beginner',
    'Initiate',
    'Discipline Seeker',
    'Consistency Adept',
    'Consistent',
    'Focus Vanguard',
    'Habit Architect',
    'Neon Stoic',
    'Flow Builder',
    'Discipline Warrior',
    'Flow Ascendant',
    'Dopamine Sovereign',
    'Legend Operator',
    'Momentum Architect',
    'Deep Work Adept',
    'System Builder',
    'Identity Shifter',
    'Consistency Master',
    'Discipline Oracle',
    'Ascended',
  ]
  const title = titles[Math.min(level - 1, titles.length - 1)]!
  const curFloor = thresholds[level - 1] ?? 0
  const nextCeil = thresholds[level] ?? curFloor + 3000
  const span = Math.max(1, nextCeil - curFloor)
  const progress = Math.min(1, (xp - curFloor) / span)
  return { level, title, next: nextCeil, progress }
}

export const CATEGORY_META: Record<
  HabitCategory,
  { label: string; icon: string; color: HabitColor; gradient: string; xpReward: number }
> = {
  fitness: { label: 'Fitness', icon: '💪', color: 'emerald', gradient: 'from-emerald-400 to-teal-300', xpReward: 15 },
  mind: { label: 'Mind', icon: '🧠', color: 'violet', gradient: 'from-violet-400 to-fuchsia-400', xpReward: 12 },
  discipline: { label: 'Discipline', icon: '🔥', color: 'gold', gradient: 'from-amber-400 to-orange-400', xpReward: 18 },
  focus: { label: 'Focus', icon: '🎯', color: 'cyan', gradient: 'from-cyan-400 to-sky-400', xpReward: 15 },
  learning: { label: 'Learning', icon: '📚', color: 'blue', gradient: 'from-blue-400 to-indigo-400', xpReward: 12 },
  dopamine: { label: 'Dopamine Detox', icon: '⚡', color: 'fuchsia', gradient: 'from-fuchsia-400 to-pink-400', xpReward: 20 },
  health: { label: 'Health', icon: '💧', color: 'green', gradient: 'from-green-400 to-emerald-400', xpReward: 12 },
  growth: { label: 'Growth', icon: '🌱', color: 'teal', gradient: 'from-teal-400 to-cyan-400', xpReward: 12 },
  custom: { label: 'Custom', icon: '✨', color: 'purple', gradient: 'from-purple-400 to-cyan-400', xpReward: 10 },
}

function completedMapFromHistory(habit: Partial<Habit>) {
  const fromHistory = Object.fromEntries(
    Object.entries(habit.completionHistory || {}).map(([date, record]) => [date, Boolean(record?.completed)]),
  )
  return { ...(habit.completions || {}), ...fromHistory }
}

export function isHabitCompletedOn(habit: Habit, date: string): boolean {
  return Boolean(habit.completionHistory?.[date]?.completed ?? habit.completions?.[date])
}

export function normalizeHabit(raw: Partial<Habit>, today = dayKey(new Date())): Habit {
  const category = raw.category || 'custom'
  const meta = CATEGORY_META[category] || CATEGORY_META.custom
  const completions = completedMapFromHistory(raw)
  const completionHistory = { ...(raw.completionHistory || {}) }
  for (const [date, completed] of Object.entries(completions)) {
    if (!completionHistory[date]) {
      completionHistory[date] = { completed, completedAt: completed ? `${date}T12:00:00` : undefined }
    }
  }

  const base: Habit = {
    id: raw.id || crypto.randomUUID(),
    title: raw.title?.trim() || 'New Habit',
    icon: raw.icon || meta.icon,
    color: raw.color || meta.color,
    category,
    completions,
    completionHistory,
    completedToday: Boolean(completions[today] || completionHistory[today]?.completed),
    streak: raw.streak || 0,
    bestStreak: raw.bestStreak || 0,
    relapseCount: raw.relapseCount || 0,
    xpReward: raw.xpReward || meta.xpReward,
    lastRelapse: raw.lastRelapse,
    chainStart: raw.chainStart,
    createdAt: (raw.createdAt || today).slice(0,10),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  }
  return recomputeHabitStats(base, today)
}

export function recomputeHabitStats(habit: Habit, today = dayKey(new Date())): Habit {
  const completions = completedMapFromHistory(habit)
  const completionHistory = { ...habit.completionHistory }
  const streak = computeStreak(completionHistory, new Date(`${today}T12:00:00`), habit.chainStart)
  const bestStreak = Math.max(habit.bestStreak || 0, computeBestStreak(completionHistory, habit.chainStart), streak)
  return {
    ...habit,
    completions,
    completionHistory,
    completedToday: isHabitCompletedOn({ ...habit, completions, completionHistory }, today),
    streak,
    bestStreak,
  }
}

export function applyDailyRollover(state: AppState, today = dayKey(new Date())): AppState {
  if (state.lastActiveDate >= today) return state

  let streakFreezes = state.streakFreezes ?? 0
  const lastActive = parseISO(state.lastActiveDate)
  const todayDate = parseISO(today)
  const daysDiff = differenceInCalendarDays(todayDate, lastActive)
  if (!Number.isFinite(daysDiff) || daysDiff <= 0) return {...state,lastActiveDate:today}

  let habits = [...state.habits]

  // Catch up for each day missed
  for (let i = Math.max(1, daysDiff - 366); i <= daysDiff; i++) {
    const d = subDays(todayDate, daysDiff - i)
    const currentKey = dayKey(d)
    const yesterday = dayKey(subDays(d, 1))

    habits = habits.map((raw) => {
      const habit = normalizeHabit(raw, currentKey)
      const history = { ...habit.completionHistory }
      
      // If we are processing a day in the past (between lastActive and today)
      // we check if it was missed
      const wasDue = habit.createdAt <= yesterday
      const missed = wasDue && !isHabitCompletedOn(habit, yesterday)

      if (missed && !history[yesterday]?.frozen && !history[yesterday]?.completed) {
        if (state.notificationSettings.streakFreezeEnabled && streakFreezes > 0 && computeStreak(history, subDays(d, 2), habit.chainStart) > 0) {
          streakFreezes -= 1
          history[yesterday] = { ...history[yesterday], completed: false, missed: false, frozen: true }
        } else {
          history[yesterday] = { ...history[yesterday], completed: false, missed: true }
        }
      }

      return recomputeHabitStats(
        {
          ...habit,
          completionHistory: history,
          completions: Object.fromEntries(Object.entries(history).map(([date, record]) => [date, record.completed])),
          updatedAt: new Date().toISOString(),
        },
        currentKey,
      )
    })
  }

  return { 
    ...state, 
    habits, 
    streakFreezes, 
    lastActiveDate: today,
    xpToday: state.xpToday 
  }
}
