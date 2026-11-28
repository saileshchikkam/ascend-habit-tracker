import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { firebaseConfigured } from './lib/firebase'
import { useAppState } from './context/AppStateContext'
import { useNotificationScheduler } from './hooks/useNotificationScheduler'
import { AnimatedBackground } from './components/layout/AnimatedBackground'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { HeroSection } from './components/dashboard/HeroSection'
import { DisciplineSpotlight } from './components/dashboard/DisciplineSpotlight'
import { HabitCard } from './components/dashboard/HabitCard'
import { AddHabitModal } from './components/modals/AddHabitModal'
import { FocusTimer } from './components/focus/FocusTimer'
import { AnalyticsView } from './components/views/AnalyticsView'
import { AchievementsView } from './components/views/AchievementsView'
import { JournalView } from './components/views/JournalView'
import { NotificationsView } from './components/views/NotificationsView'
import { SettingsView } from './components/views/SettingsView'
import { AuthView } from './components/views/AuthView'
import { DailyTodos } from './components/dashboard/DailyTodos'
import { TodayMission } from './components/dashboard/TodayMission'
import { OnboardingView } from './components/views/OnboardingView'

function Shell() {
  useNotificationScheduler()
  const { activeView, state, toggleHabit, relapseHabit, removeHabit } = useAppState()

  return (
    <motion.div
      key={activeView}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6 w-full max-w-[1600px] mx-auto px-4 pb-10"
    >
      {activeView === 'dashboard' && (
        <>
          <HeroSection />
          <TodayMission />
          <DisciplineSpotlight habits={state.habits} />
          <div className="flex flex-col gap-6 flex-1 h-full min-h-[600px]">
            <div className="grid gap-6 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1"
              >
                <DailyTodos />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex-1 h-full"
              >
                <FocusTimer />
              </motion.div>
            </div>

            <div className="flex flex-col gap-4 flex-1">
              <div className="font-display text-2xl font-bold text-white px-2 mt-2">Your Habits</div>
              <div className="flex-1 overflow-y-auto pr-2 grid gap-4 sm:grid-cols-2 content-start">
                {state.habits.length === 0 ? (
                  <div className="glass-panel p-10 text-center rounded-2xl text-v-muted sm:col-span-2 border-dashed border-2 border-white/20">
                    <div className="text-xl font-bold text-white mb-2">No active habits</div>
                    <div>Click the + button in the bottom right to begin tracking your objectives.</div>
                  </div>
                ) : (
                  state.habits.map((h, i) => (
                    <motion.div
                      key={h.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * i }}
                      className="h-fit"
                    >
                      <HabitCard
                        habit={h}
                        onToggle={() => toggleHabit(h.id)}
                        onRelapse={
                          h.category === 'discipline' || h.category === 'dopamine'
                            ? () => relapseHabit(h.id)
                            : undefined
                        }
                        onRemove={() => removeHabit(h.id)}
                      />
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {activeView === 'habits' && (
        <div className="flex flex-col gap-4 flex-1 h-full min-h-[600px]">
          <div className="font-display text-3xl font-bold text-white px-2 mt-2 mb-4">All Habits</div>
          <div className="flex-1 overflow-y-auto pr-2 grid gap-4 sm:grid-cols-2 content-start">
            {state.habits.length === 0 ? (
              <div className="glass-panel p-10 text-center rounded-2xl text-v-muted sm:col-span-2 border-dashed border-2 border-white/20">
                <div className="text-xl font-bold text-white mb-2">No active habits</div>
                <div>Click the + button in the bottom right to begin tracking your objectives.</div>
              </div>
            ) : (
              state.habits.map((h, i) => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  className="h-fit"
                >
                  <HabitCard
                    habit={h}
                    onToggle={() => toggleHabit(h.id)}
                    onRelapse={
                      h.category === 'discipline' || h.category === 'dopamine'
                        ? () => relapseHabit(h.id)
                        : undefined
                    }
                    onRemove={() => removeHabit(h.id)}
                  />
                </motion.div>
              ))
            )}
          </div>
        </div>
      )}

      {activeView === 'analytics' && <AnalyticsView />}
      {activeView === 'achievements' && <AchievementsView />}
      {activeView === 'journal' && <JournalView />}
      {activeView === 'notifications' && <NotificationsView />}
      {activeView === 'settings' && <SettingsView />}
    </motion.div>
  )
}

// Full-screen loading spinner
function LoadingScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-v-purple to-v-cyan shadow-[0_0_30px_rgba(139,92,246,0.5)]">
          <svg className="h-7 w-7 animate-spin text-white" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        </div>
        <div className="text-sm text-v-muted tracking-wider uppercase font-medium">Loading Ascend...</div>
      </div>
    </div>
  )
}

export function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const { addHabit, state, mode, persistenceStatus, enterGuest, exitSession } = useAppState()
  const handleLogout = exitSession

  if (mode === 'loading') {
    return (
      <>
        <AnimatedBackground />
        <div className="relative min-h-dvh z-10">
          <LoadingScreen />
        </div>
      </>
    )
  }

  if (mode === 'signed-out') {
    return (
      <>
        <AnimatedBackground />
        <div className="relative min-h-dvh z-10 flex flex-col">
          <div className="mx-auto w-full max-w-lg px-4 pt-6"><button type="button" onClick={enterGuest} className="w-full rounded-2xl border border-v-cyan/40 bg-v-cyan/10 px-5 py-4 text-white font-semibold">Continue on this device</button><p className="mt-2 text-xs text-v-muted text-center">No account required. Data stays in this browser; export backups in Settings.</p>{!firebaseConfigured&&<p className="mt-3 text-sm text-v-muted text-center">Cloud sign-in is not configured on this deployment.</p>}</div>
          {firebaseConfigured && <AuthView />}
        </div>
      </>
    )
  }

  return (
    <>
      <AnimatedBackground />
      <motion.div className="relative min-h-dvh z-10 flex flex-col">
        <Header onLogout={handleLogout} />
        <div role="status" data-testid="persistence-status" className="mx-auto w-full max-w-[1600px] px-4 pt-3 text-xs text-v-muted">{persistenceStatus}</div>
        <main className="relative flex-1 w-full pt-6">
          {!state.onboardingComplete && state.habits.length === 0 ? (
            <OnboardingView />
          ) : (
            <Shell />
          )}
        </main>

        <Footer />

        {state.onboardingComplete && (
          <>
            <motion.button
              type="button"
              onClick={() => setModalOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-v-purple to-v-cyan text-white shadow-[0_0_40px_rgba(139,92,246,0.45)] md:bottom-10 md:right-10"
              aria-label="Add habit"
            >
              <Plus className="h-7 w-7" />
            </motion.button>

            <AddHabitModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={addHabit} />
          </>
        )}
      </motion.div>
    </>
  )
}
