import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useState } from 'react'
import { CATEGORY_META } from '../../lib/habits'
import type { HabitCategory, HabitColor } from '../../types'

const colors: HabitColor[] = [
  'emerald', 'violet', 'cyan', 'gold', 'rose',
  'blue', 'green', 'orange', 'pink', 'purple',
  'teal', 'yellow', 'indigo', 'fuchsia', 'sky',
]

const categories: { id: HabitCategory; label: string }[] = [
  { id: 'fitness', label: 'Fitness' },
  { id: 'mind', label: 'Mind' },
  { id: 'discipline', label: 'Discipline' },
  { id: 'focus', label: 'Focus' },
  { id: 'learning', label: 'Learning' },
  { id: 'dopamine', label: 'Dopamine Detox' },
  { id: 'health', label: 'Health' },
  { id: 'growth', label: 'Growth' },
  { id: 'custom', label: 'Custom' },
]

const icons = Object.values(CATEGORY_META).map((meta) => meta.icon)

export function AddHabitModal(props: {
  open: boolean
  onClose: () => void
  onSave: (payload: { title: string; icon: string; color: HabitColor; category: HabitCategory; xpReward?: number }) => void
}) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<HabitCategory>('fitness')
  const [icon, setIcon] = useState(CATEGORY_META.fitness.icon)
  const [color, setColor] = useState<HabitColor>(CATEGORY_META.fitness.color)
  const [xpReward, setXpReward] = useState(CATEGORY_META.fitness.xpReward)

  const chooseCategory = (next: HabitCategory) => {
    const meta = CATEGORY_META[next]
    setCategory(next)
    setIcon(meta.icon)
    setColor(meta.color)
    setXpReward(meta.xpReward)
  }

  const save = () => {
    props.onSave({ title: title.trim() || CATEGORY_META[category].label, icon, color, category, xpReward })
    setTitle('')
    props.onClose()
  }

  return (
    <AnimatePresence>
      {props.open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            aria-label="Close"
            onClick={props.onClose}
          />
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-v-bg/85 p-6 shadow-[0_0_80px_rgba(139,92,246,0.25)] backdrop-blur-2xl"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-v-purple/30 blur-3xl" />
            <div className="mb-6 flex items-start justify-between border-b border-white/5 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Create New Habit</h2>
                <p className="mt-1 text-sm text-v-muted">Pick a lane, set the reward, and give today a clear target.</p>
              </div>
              <button
                type="button"
                onClick={props.onClose}
                className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-6 space-y-4">
              <label className="block text-xs font-semibold text-v-muted">
                Title
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep Work Block"
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-v-purple/40 transition focus:ring-2"
                />
              </label>

              <div>
                <div className="text-xs font-semibold text-v-muted">Category</div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => chooseCategory(c.id)}
                      className={`rounded-2xl border px-3 py-3 text-left text-sm transition ${
                        category === c.id
                          ? 'border-v-purple/50 bg-gradient-to-r from-v-purple/25 to-v-cyan/20 text-white'
                          : 'border-white/10 bg-white/5 text-v-muted hover:text-white'
                      }`}
                    >
                      <span className="mr-2">{CATEGORY_META[c.id].icon}</span>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-v-muted">Icon</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {icons.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-lg transition ${
                        icon === ic
                          ? 'border-v-cyan/60 bg-white/10 shadow-[0_0_22px_rgba(6,182,212,0.25)]'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                <div>
                  <div className="text-xs font-semibold text-v-muted">Neon lane</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${
                          color === c
                            ? 'border-white/30 bg-white/10 text-white'
                            : 'border-white/10 text-v-muted hover:text-white'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block text-xs font-semibold text-v-muted">
                  XP reward
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={xpReward}
                    onChange={(e) => setXpReward(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-v-purple/40 transition focus:ring-2"
                  />
                </label>
              </div>
            </div>

            <div className="relative mt-6 flex gap-3">
              <button
                type="button"
                onClick={props.onClose}
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Cancel
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={save}
                className="flex-1 rounded-2xl bg-gradient-to-r from-v-purple to-v-cyan py-3 text-sm font-bold text-white shadow-[0_0_40px_rgba(139,92,246,0.35)]"
              >
                Save habit
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
