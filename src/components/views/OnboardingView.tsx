import { motion } from 'framer-motion'
import { useState } from 'react'
import { CATEGORY_META } from '../../lib/habits'
import type { HabitCategory } from '../../types'
import { useAppState } from '../../context/AppStateContext'

const goals = ['Build discipline', 'Improve health', 'Study daily', 'Deep work', 'Dopamine detox']

export function OnboardingView() {
  const { addHabit, updateNotificationSettings, completeOnboarding } = useAppState()
  const [title, setTitle] = useState('Workout')
  const [category, setCategory] = useState<HabitCategory>('fitness')
  const [reminderTime, setReminderTime] = useState('09:00')
  const [goal, setGoal] = useState(goals[0])

  const start = () => {
    const meta = CATEGORY_META[category]
    addHabit({
      title: title.trim() || goal,
      category,
      icon: meta.icon,
      color: meta.color,
      xpReward: meta.xpReward,
    })
    updateNotificationSettings({ reminderTime, browserEnabled: false })
    completeOnboarding()
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <div className="gradient-border">
        <div className="inner rounded-2xl p-6 md:p-8">
          <div className="text-xs font-bold uppercase tracking-[0.28em] text-v-cyan">ASCEND onboarding</div>
          <h1 className="mt-3 font-display text-3xl font-bold text-white">Your transformation begins today.</h1>
          <p className="mt-2 max-w-2xl text-sm text-v-muted">
            Set one clear habit, choose a lane, and ASCEND will start tracking streaks, XP, analytics, heatmap history, and reminders.
          </p>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <label className="block text-xs font-semibold text-v-muted">
              First habit
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-v-purple/40 focus:ring-2"
              />
            </label>
            <label className="block text-xs font-semibold text-v-muted">
              Reminder time
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-v-purple/40 focus:ring-2"
              />
            </label>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold text-v-muted">Goal</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {goals.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setGoal(item)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    goal === item ? 'border-v-cyan/50 bg-v-cyan/15 text-white' : 'border-white/10 text-v-muted hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {(Object.keys(CATEGORY_META) as HabitCategory[]).slice(0, 7).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`rounded-2xl border px-3 py-3 text-left text-sm transition ${
                  category === item
                    ? 'border-v-purple/50 bg-gradient-to-r from-v-purple/25 to-v-cyan/20 text-white'
                    : 'border-white/10 bg-white/5 text-v-muted hover:text-white'
                }`}
              >
                <span className="mr-2">{CATEGORY_META[item].icon}</span>
                {CATEGORY_META[item].label}
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={start}
              className="rounded-2xl bg-gradient-to-r from-v-purple to-v-cyan px-6 py-3 text-sm font-bold text-white shadow-[0_0_40px_rgba(139,92,246,0.35)]"
            >
              Start Ascending
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
