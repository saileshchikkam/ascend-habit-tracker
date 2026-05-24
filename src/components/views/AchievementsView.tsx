import { motion } from 'framer-motion'
import { Lock, Sparkles } from 'lucide-react'
import { useAppState } from '../../context/AppStateContext'

export function AchievementsView() {
  const { state, levelInfo } = useAppState()

  return (
    <div className="space-y-6">
      <div className="gradient-border">
        <div className="inner rounded-2xl p-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-v-muted">Level system</div>
              <div className="mt-2 font-display text-2xl font-bold text-white">
                Level {levelInfo.level} — {levelInfo.title}
              </div>
              <div className="mt-1 text-sm text-v-muted">{state.xp} XP earned</div>
            </div>
            <div className="w-full md:w-64">
              <div className="h-3 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-v-neon via-v-cyan to-v-purple"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
                />
              </div>
              <div className="mt-2 text-right text-xs text-v-muted">
                {Math.round(levelInfo.progress * 100)}% to next level
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div>
        <div className="font-display text-2xl font-bold text-white">Achievements</div>
        <div className="text-sm text-v-muted">Gaming-grade unlocks. XP surges when you execute.</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.achievements.map((a, idx) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className={`relative overflow-hidden rounded-2xl border p-5 ${
              a.unlocked
                ? 'border-v-neon/40 bg-gradient-to-br from-v-neon/15 via-v-bg to-v-purple/15 shadow-[0_0_40px_rgba(34,197,94,0.18)]'
                : 'border-white/10 bg-white/5'
            }`}
          >
            {!a.unlocked && (
              <div className="absolute right-4 top-4 rounded-full bg-black/30 p-2 text-v-muted">
                <Lock className="h-4 w-4" />
              </div>
            )}
            <div className="flex items-center gap-2 text-xs font-semibold text-v-muted">
              <Sparkles className={`h-4 w-4 ${a.unlocked ? 'text-v-gold' : 'text-v-muted'}`} />
              +{a.xpReward} XP
            </div>
            <div className="mt-3 font-display text-lg font-bold text-white">{a.title}</div>
            <div className="mt-2 text-sm text-v-muted">{a.description}</div>
            {a.unlocked && a.unlockedAt && (
              <div className="mt-3 text-xs text-v-neon">Unlocked {a.unlockedAt}</div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
