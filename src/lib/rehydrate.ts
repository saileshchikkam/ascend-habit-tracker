import type { Habit } from '../types'
import { dayKey, normalizeHabit, recomputeHabitStats } from './habits'

export function recomputeAllHabits(habits: Habit[]): Habit[] {
  const today = dayKey(new Date())
  return habits.map((h) => recomputeHabitStats(normalizeHabit(h, today), today))
}
