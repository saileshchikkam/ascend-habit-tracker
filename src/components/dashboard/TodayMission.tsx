import { motion } from 'framer-motion'
import { CheckCircle2, Flame, Target, Trophy, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAppState } from '../../context/AppStateContext'
import { dayKey, isHabitCompletedOn } from '../../lib/habits'

export function TodayMission() {
  const { state, disciplineScore, levelInfo } = useAppState()
  const today = dayKey(new Date())
  const completed = state.habits.filter((habit) => isHabitCompletedOn(habit, today)).length
  const total = state.habits.length
  const remaining = Math.max(0, total - completed)
  const xpToday = state.xpToday[today] || 0
  const maxStreak = state.habits.reduce((max, habit) => Math.max(max, habit.streak), 0)
  const progress = total ? Math.round((completed / total) * 100) : 0

  return (
    <div className="relative overflow-hidden rounded-2xl border border-v-cyan/20 bg-gradient-to-br from-v-purple/20 via-v-bg to-v-cyan/15 p-5 shadow-[0_0_50px_rgba(6,182,212,0.12)]">
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-v-cyan/20 blur-3xl" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-v-cyan">
            <Target className="h-3.5 w-3.5" />
            Today's Mission
          </div>
          <div className="mt-3 font-display text-2xl font-bold text-white">
            {total === 0
              ? 'Your transformation begins today.'
              : remaining === 0
                ? 'Mission complete. Bank the win.'
                : `${remaining} habit${remaining === 1 ? '' : 's'} remaining.`}
          </div>
          <div className="mt-2 text-sm text-v-muted">
            {total === 0
              ? 'Create your first habit and give your future self a scoreboard.'
              : `You completed ${completed}/${total}. Keep the chain alive.`}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-v-neon via-v-cyan to-v-purple"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[520px]">
          <MissionStat icon={<CheckCircle2 className="h-4 w-4 text-v-neon" />} label="Done" value={`${completed}/${total}`} />
          <MissionStat icon={<Zap className="h-4 w-4 text-v-gold" />} label="XP today" value={`+${xpToday}`} />
          <MissionStat icon={<Flame className="h-4 w-4 text-v-gold" />} label="Top streak" value={`${maxStreak}d`} />
          <MissionStat icon={<Trophy className="h-4 w-4 text-v-purple" />} label="Level" value={`${levelInfo.level} / ${disciplineScore}`} />
        </div>
      </div>
    </div>
  )
}

function MissionStat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-2 text-xs text-v-muted">
        {icon}
        {label}
      </div>
      <div className="mt-2 font-display text-xl font-bold text-white">{value}</div>
    </div>
  )
}
