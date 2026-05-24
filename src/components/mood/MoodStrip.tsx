import { motion } from 'framer-motion'
import { Smile } from 'lucide-react'
import { useAppState } from '../../context/AppStateContext'
import { dayKey } from '../../lib/habits'

const moods = [
  { v: 1, emoji: '😣', label: 'Rough' },
  { v: 2, emoji: '😕', label: 'Low' },
  { v: 3, emoji: '🙂', label: 'OK' },
  { v: 4, emoji: '😄', label: 'Good' },
  { v: 5, emoji: '🔥', label: 'Peak' },
]

export function MoodStrip() {
  const { state, setMood } = useAppState()
  const key = dayKey(new Date())
  const current = state.moodByDate[key]

  return (
    <div className="glass-panel rounded-2xl border border-white/10 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <Smile className="h-4 w-4 text-v-gold" />
        Mood telemetry
      </div>
      <div className="mt-3 text-sm text-v-muted">Capture your emotional voltage. Patterns reveal leaks.</div>
      <div className="mt-4 flex flex-wrap gap-2">
        {moods.map((m) => {
          const active = current === m.v
          return (
            <motion.button
              key={m.v}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setMood(m.v)}
              className={`flex min-w-[92px] flex-1 items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm transition ${
                active
                  ? 'border-v-cyan/50 bg-gradient-to-r from-v-purple/25 to-v-cyan/20 text-white shadow-[0_0_26px_rgba(6,182,212,0.18)]'
                  : 'border-white/10 bg-white/5 text-v-muted hover:text-white'
              }`}
            >
              <span className="text-lg">{m.emoji}</span>
              <span className="text-xs font-semibold">{m.label}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
