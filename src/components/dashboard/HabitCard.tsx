import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { Habit } from '../../types'
import { completionRate, dayKey, isHabitCompletedOn } from '../../lib/habits'
import { ContributionHeatmap } from './ContributionHeatmap'

const accents: Record<
  Habit['color'],
  { glow: string; bar: string; chip: string; toggle: string }
> = {
  emerald: { glow: 'hover:shadow-[0_0_40px_rgba(34,197,94,0.22)]', bar: 'from-emerald-400 to-teal-300', chip: 'border-emerald-400/30 text-emerald-300', toggle: 'ring-v-neon/60 shadow-[0_0_24px_rgba(34,197,94,0.35)] bg-emerald-400/10' },
  violet: { glow: 'hover:shadow-[0_0_40px_rgba(139,92,246,0.28)]', bar: 'from-v-purple to-fuchsia-400', chip: 'border-v-purple/35 text-v-purple', toggle: 'ring-v-purple shadow-[0_0_24px_rgba(139,92,246,0.35)] bg-v-purple/10' },
  cyan: { glow: 'hover:shadow-[0_0_40px_rgba(6,182,212,0.25)]', bar: 'from-v-cyan to-sky-300', chip: 'border-v-cyan/35 text-v-cyan', toggle: 'ring-v-cyan shadow-[0_0_24px_rgba(6,182,212,0.35)] bg-v-cyan/10' },
  gold: { glow: 'hover:shadow-[0_0_40px_rgba(245,158,11,0.22)]', bar: 'from-v-gold to-amber-200', chip: 'border-v-gold/35 text-v-gold', toggle: 'ring-v-gold shadow-[0_0_24px_rgba(245,158,11,0.35)] bg-v-gold/10' },
  rose: { glow: 'hover:shadow-[0_0_40px_rgba(244,63,94,0.22)]', bar: 'from-rose-400 to-orange-300', chip: 'border-rose-400/35 text-rose-300', toggle: 'ring-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.35)] bg-rose-400/10' },
  blue: { glow: 'hover:shadow-[0_0_40px_rgba(59,130,246,0.22)]', bar: 'from-blue-500 to-indigo-400', chip: 'border-blue-400/30 text-blue-300', toggle: 'ring-blue-400 shadow-[0_0_24px_rgba(59,130,246,0.35)] bg-blue-400/10' },
  green: { glow: 'hover:shadow-[0_0_40px_rgba(16,185,129,0.22)]', bar: 'from-green-500 to-emerald-400', chip: 'border-green-400/30 text-green-300', toggle: 'ring-green-400 shadow-[0_0_24px_rgba(16,185,129,0.35)] bg-green-400/10' },
  orange: { glow: 'hover:shadow-[0_0_40px_rgba(249,115,22,0.22)]', bar: 'from-orange-500 to-amber-400', chip: 'border-orange-400/30 text-orange-300', toggle: 'ring-orange-400 shadow-[0_0_24px_rgba(249,115,22,0.35)] bg-orange-400/10' },
  pink: { glow: 'hover:shadow-[0_0_40px_rgba(236,72,153,0.22)]', bar: 'from-pink-500 to-rose-400', chip: 'border-pink-400/30 text-pink-300', toggle: 'ring-pink-400 shadow-[0_0_24px_rgba(236,72,153,0.35)] bg-pink-400/10' },
  purple: { glow: 'hover:shadow-[0_0_40px_rgba(168,85,247,0.22)]', bar: 'from-purple-500 to-fuchsia-400', chip: 'border-purple-400/30 text-purple-300', toggle: 'ring-purple-400 shadow-[0_0_24px_rgba(168,85,247,0.35)] bg-purple-400/10' },
  teal: { glow: 'hover:shadow-[0_0_40px_rgba(20,184,166,0.22)]', bar: 'from-teal-500 to-emerald-400', chip: 'border-teal-400/30 text-teal-300', toggle: 'ring-teal-400 shadow-[0_0_24px_rgba(20,184,166,0.35)] bg-teal-400/10' },
  yellow: { glow: 'hover:shadow-[0_0_40px_rgba(234,179,8,0.22)]', bar: 'from-yellow-400 to-amber-300', chip: 'border-yellow-400/30 text-yellow-300', toggle: 'ring-yellow-400 shadow-[0_0_24px_rgba(234,179,8,0.35)] bg-yellow-400/10' },
  indigo: { glow: 'hover:shadow-[0_0_40px_rgba(99,102,241,0.22)]', bar: 'from-indigo-500 to-blue-400', chip: 'border-indigo-400/30 text-indigo-300', toggle: 'ring-indigo-400 shadow-[0_0_24px_rgba(99,102,241,0.35)] bg-indigo-400/10' },
  fuchsia: { glow: 'hover:shadow-[0_0_40px_rgba(217,70,239,0.22)]', bar: 'from-fuchsia-500 to-pink-400', chip: 'border-fuchsia-400/30 text-fuchsia-300', toggle: 'ring-fuchsia-400 shadow-[0_0_24px_rgba(217,70,239,0.35)] bg-fuchsia-400/10' },
  sky: { glow: 'hover:shadow-[0_0_40px_rgba(14,165,233,0.22)]', bar: 'from-sky-500 to-cyan-400', chip: 'border-sky-400/30 text-sky-300', toggle: 'ring-sky-400 shadow-[0_0_24px_rgba(14,165,233,0.35)] bg-sky-400/10' },
}

export function HabitCard(props: {
  habit: Habit
  onToggle: () => void
  onRelapse?: () => void
  onRemove?: () => void
}) {
  const { habit } = props
  const [expanded, setExpanded] = useState(false)
  const a = accents[habit.color] || accents.cyan
  const pct = completionRate(habit, 30)
  const discipline = habit.category === 'discipline' || habit.category === 'dopamine'
  const isCompletedToday = isHabitCompletedOn(habit, dayKey(new Date()))

  return (
    <motion.div
      layout
      className={`glass-panel relative overflow-hidden rounded-2xl border border-white/10 transition-all ${a.glow}`}
    >
      <div 
        className="p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-2xl shadow-inner shrink-0">
              {habit.icon}
            </div>
            <div className="flex-1">
              <div className="font-display text-base font-semibold text-white flex items-center gap-2">
                {habit.title}
                <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs text-v-muted">
                <span className={`rounded-full border px-2 py-0.5 ${a.chip}`}>Streak {habit.streak}d</span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-v-muted">
                  Best {habit.bestStreak}d
                </span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-v-muted">
                  30d {pct}% / +{habit.xpReward} XP
                </span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-v-muted">
                  Relapses {habit.relapseCount}
                </span>
              </div>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation()
              props.onToggle()
            }}
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:bg-white/10 ${
              isCompletedToday ? `ring-2 ${a.toggle}` : ''
            }`}
            aria-label="Toggle today"
            aria-pressed={props.habit.completedToday}
          >
            <Check className={`h-4 w-4 ${isCompletedToday ? a.chip.split(' ')[1] : ''}`} />
          </motion.button>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${a.bar}`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          />
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5 bg-black/60"
          >
            <div className="p-5">
              <ContributionHeatmap habits={[habit]} />

              <div className="mt-4 flex flex-col gap-3">
                {discipline && props.onRelapse && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-v-red/25 bg-v-red/10 px-3 py-2">
                    <div className="flex items-center gap-2 text-xs text-rose-100/90">
                      <AlertTriangle className="h-4 w-4 text-v-red" />
                      Discipline lane — log relapse with intention.
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.onRelapse!()
                      }}
                      className="rounded-lg bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white/15"
                    >
                      Relapse
                    </button>
                  </div>
                )}
                
                {props.onRemove && (
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm('Are you sure you want to delete this habit?')) {
                          props.onRemove!()
                        }
                      }}
                      className="flex items-center gap-2 rounded-lg bg-v-red/10 px-3 py-1.5 text-xs font-semibold text-v-red transition hover:bg-v-red hover:text-white"
                    >
                      Delete Habit
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
