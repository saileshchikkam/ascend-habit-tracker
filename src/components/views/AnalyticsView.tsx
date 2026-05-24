import { format, startOfMonth, subDays } from 'date-fns'
import { motion } from 'framer-motion'
import { useMemo, type ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ContributionHeatmap } from '../dashboard/ContributionHeatmap'
import { useAppState } from '../../context/AppStateContext'
import { dayKey, isHabitCompletedOn } from '../../lib/habits'

function pct(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0
}

export function AnalyticsView() {
  const { state } = useAppState()
  const analytics = useMemo(() => {
    const today = new Date()
    const activeHabits = state.habits
    const daily = Array.from({ length: 30 }).map((_, i) => {
      const date = subDays(today, 29 - i)
      const key = dayKey(date)
      const due = activeHabits.filter((habit) => habit.createdAt <= key)
      const completed = due.filter((habit) => isHabitCompletedOn(habit, key)).length
      const missed = Math.max(0, due.length - completed)
      return {
        key,
        label: format(date, 'MMM d'),
        short: format(date, 'd'),
        completed,
        missed,
        total: due.length,
        consistency: pct(completed, due.length),
        xp: state.xpToday[key] || 0,
      }
    })

    const week = daily.slice(-7)
    const monthStart = dayKey(startOfMonth(today))
    const month = daily.filter((d) => d.key >= monthStart)
    const totalDue = daily.reduce((sum, d) => sum + d.total, 0)
    const totalDone = daily.reduce((sum, d) => sum + d.completed, 0)
    const totalMissed = daily.reduce((sum, d) => sum + d.missed, 0)
    const longestStreak = activeHabits.reduce((max, habit) => Math.max(max, habit.bestStreak), 0)
    const averageDailyCompletion = pct(totalDone, totalDue)
    const weeklyConsistency = pct(
      week.reduce((sum, d) => sum + d.completed, 0),
      week.reduce((sum, d) => sum + d.total, 0),
    )
    const monthlyGrowth = pct(
      month.reduce((sum, d) => sum + d.completed, 0),
      month.reduce((sum, d) => sum + d.total, 0),
    )
    const relapseFrequency = activeHabits.reduce((sum, habit) => sum + habit.relapseCount, 0)
    const habitRates = activeHabits.map((habit) => {
      const dueDays = daily.filter((d) => habit.createdAt <= d.key)
      const completed = dueDays.filter((d) => isHabitCompletedOn(habit, d.key)).length
      return {
        name: habit.title,
        success: pct(completed, dueDays.length),
        streak: habit.streak,
        relapses: habit.relapseCount,
      }
    })

    return {
      daily,
      habitRates,
      totalMissed,
      weeklyConsistency,
      monthlyGrowth,
      longestStreak,
      averageDailyCompletion,
      relapseFrequency,
    }
  }, [state.habits, state.xpToday])

  if (!state.habits.length) {
    return (
      <div className="glass-panel rounded-2xl border border-white/10 p-10 text-center">
        <div className="font-display text-2xl font-bold text-white">Your transformation begins today.</div>
        <div className="mx-auto mt-3 max-w-md text-sm text-v-muted">
          Create your first habit and ASCEND will turn your daily execution into analytics, streaks, XP, and a living heatmap.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-display text-2xl font-bold text-white">Real Analytics</div>
        <div className="text-sm text-v-muted">Completion, streaks, growth, relapse patterns, and daily XP from live habit data.</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric label="Weekly consistency" value={`${analytics.weeklyConsistency}%`} />
        <Metric label="Monthly growth" value={`${analytics.monthlyGrowth}%`} />
        <Metric label="Longest streak" value={`${analytics.longestStreak}d`} />
        <Metric label="Average daily completion" value={`${analytics.averageDailyCompletion}%`} />
        <Metric label="Relapses logged" value={`${analytics.relapseFrequency}`} />
      </div>

      <div className="glass-panel rounded-2xl border border-white/10 p-5">
        <ContributionHeatmap habits={state.habits} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel title="30-Day Consistency">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analytics.daily}>
              <defs>
                <linearGradient id="consistency" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.65} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="short" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#0b1020', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="consistency" stroke="#06b6d4" fill="url(#consistency)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Completed vs Missed">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics.daily.slice(-14)}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="short" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} />
              <Tooltip contentStyle={{ background: '#0b1020', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
              <Bar dataKey="completed" stackId="a" fill="#22c55e" radius={[6, 6, 0, 0]} />
              <Bar dataKey="missed" stackId="a" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="XP Momentum">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={analytics.daily}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="short" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} />
              <Tooltip contentStyle={{ background: '#0b1020', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
              <Line type="monotone" dataKey="xp" stroke="#f59e0b" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Habit Success Rates">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics.habitRates} layout="vertical">
              <CartesianGrid stroke="rgba(255,255,255,0.08)" horizontal={false} />
              <XAxis type="number" stroke="#94a3b8" domain={[0, 100]} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" width={100} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0b1020', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
              <Bar dataKey="success" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="glass-panel rounded-2xl border border-white/10 p-4">
      <div className="text-xs text-v-muted">{label}</div>
      <div className="mt-2 font-display text-2xl font-bold text-white">{value}</div>
    </motion.div>
  )
}

function ChartPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="glass-panel rounded-2xl border border-white/10 p-5">
      <div className="mb-4 font-display text-lg font-bold text-white">{title}</div>
      {children}
    </div>
  )
}
