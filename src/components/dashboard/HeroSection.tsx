import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { Flame, Shield, Sparkles } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useAppState } from '../../context/AppStateContext'
import { pickQuote } from '../../lib/quotes'

function greeting() {
  const h = new Date().getHours()
  const name = localStorage.getItem('vtracker_username') || 'Architect'
  if (h < 12) return `Good morning, ${name}`
  if (h < 18) return `Good afternoon, ${name}`
  return `Good evening, ${name}`
}

export function HeroSection() {
  const { state, disciplineScore, levelInfo } = useAppState()
  const quote = useMemo(() => pickQuote(new Date().getDate()), [])
  const maxStreak = state.habits.reduce((m, h) => Math.max(m, h.streak), 0)

  return (
    <div className="gradient-border">
      <div className="inner relative overflow-hidden rounded-2xl p-6 md:p-8">
        <motion.div
          className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-v-purple/30 blur-3xl"
          animate={{ rotate: [0, 360], scale: [1, 1.08, 1] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="pointer-events-none absolute -bottom-16 left-10 h-64 w-64 rounded-full bg-v-cyan/25 blur-3xl"
          animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
          transition={{ duration: 16, repeat: Infinity }}
        />

        <div className="relative flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-v-muted"
              >
                <Sparkles className="h-3.5 w-3.5 text-v-gold" />
                {format(new Date(), 'EEEE, MMM d, yyyy')}
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="font-display mt-4 text-3xl font-bold tracking-tight text-white md:text-4xl"
              >
                {greeting()}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-3 max-w-xl text-sm leading-relaxed text-v-muted md:text-base"
              >
                {quote}
              </motion.p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <StatTile
                icon={<Flame className="h-5 w-5 text-v-gold" />}
                label="Current streak"
                value={`${maxStreak}d`}
                hint="Highest chain"
              />
              <StatTile
                icon={<Shield className="h-5 w-5 text-v-neon" />}
                label="Discipline score"
                value={`${disciplineScore}`}
                hint="Consistency + XP"
              />
              <StatTile
                icon={<Sparkles className="h-5 w-5 text-v-purple" />}
                label={`Level ${levelInfo.level}`}
                value={levelInfo.title}
                hint={`${state.xp} XP total`}
              />
            </div>
          </div>

          <div>
            <div className="relative h-2 overflow-hidden rounded-full bg-white/5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-v-neon via-v-cyan to-v-purple"
                initial={{ width: 0 }}
                animate={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
            <div className="relative mt-2 flex items-center justify-between text-xs text-v-muted">
              <span>Level progress</span>
              <span>{Math.round(levelInfo.progress * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatTile(props: { icon: ReactNode; label: string; value: string; hint: string }) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      className="glass-panel flex-1 rounded-2xl border border-white/10 p-4 min-w-[140px]"
    >
      <div className="flex items-center gap-2 text-xs text-v-muted whitespace-nowrap">
        {props.icon}
        {props.label}
      </div>
      <div className="mt-2 font-display text-xl font-bold text-white truncate">{props.value}</div>
      <div className="mt-1 text-[11px] text-v-muted truncate">{props.hint}</div>
    </motion.div>
  )
}
