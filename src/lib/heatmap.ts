import { eachDayOfInterval, format, subDays } from 'date-fns'
import type { Habit } from '../types'
import { dayKey } from './habits'

export type HeatCell = { date: string; score: number; total: number; completed: number; missed: boolean }

/** Aggregate completion intensity per day across habits (0..1) */
export function buildHeatmap(habits: Habit[], days = 371): HeatCell[] {
  const end = new Date()
  const start = subDays(end, days - 1)
  const range = eachDayOfInterval({ start, end })
  return range.map((d) => {
    const key = dayKey(d)
    const active = habits.filter((h) => h.createdAt <= key)
    if (!active.length) return { date: key, score: 0, total: 0, completed: 0, missed: false }
    const completed = active.reduce((sum, h) => {
      const done = Boolean(h.completionHistory?.[key]?.completed || h.completions[key])
      return sum + (done ? 1 : 0)
    }, 0)
    const score = completed / active.length
    return { date: key, score, total: active.length, completed, missed: completed === 0 }
  })
}

export function heatColor(score: number): 'empty' | 'miss' | 'mid' | 'good' | 'max' {
  if (score <= 0) return 'empty'
  if (score < 0.35) return 'miss'
  if (score < 0.7) return 'mid'
  if (score < 1) return 'good'
  return 'max'
}

export function formatTip(date: string) {
  return format(new Date(date + 'T12:00:00'), 'EEE, MMM d')
}
