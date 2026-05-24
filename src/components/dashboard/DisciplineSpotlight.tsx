import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import type { Habit } from '../../types'

const milestones = [7, 14, 30, 60, 90, 180, 365]

function nextMilestone(streak: number) {
  return milestones.find((m) => m > streak) ?? streak + 30
}

export function DisciplineSpotlight({ habits }: { habits: Habit[] }) {
  const lanes = habits.filter((h) => h.category === 'discipline' || h.category === 'dopamine')
  if (!lanes.length) return null

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {lanes.map((h) => {
        const next = nextMilestone(h.streak)
        const progress = Math.min(1, h.streak / next)
        const status = h.streak >= 14 ? 'Neural lock stable' : h.streak >= 7 ? 'Momentum rising' : 'Ignition phase'
        return (
          <motion.div
            key={h.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-v-purple/30 bg-gradient-to-br from-v-purple/25 via-v-bg to-v-cyan/15 p-6 shadow-[0_0_60px_rgba(139,92,246,0.18)]"
          >
            <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-v-cyan/20 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[11px] font-semibold text-v-muted">
                  <Zap className="h-3.5 w-3.5 text-v-gold" />
                  Discipline OS
                </div>
                <div className="mt-3 font-display text-2xl font-bold text-white">
                  Day {h.streak} <span className="text-glow-green text-v-neon">Strong</span>
                </div>
                <div className="mt-2 text-sm text-v-muted">{h.title}</div>
                <div className="mt-3 text-xs text-white/80">{status}</div>
                {h.lastRelapse && (
                  <div className="mt-2 text-[11px] text-v-muted">Last reset logged — chain restarts clean.</div>
                )}
              </div>
              <div className="text-5xl drop-shadow-[0_0_25px_rgba(6,182,212,0.35)]">{h.icon}</div>
            </div>

            <div className="relative mt-5">
              <div className="flex items-center justify-between text-xs text-v-muted">
                <span>Milestone {next}d</span>
                <span>{Math.round(progress * 100)}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-v-neon via-v-cyan to-v-purple"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
