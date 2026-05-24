import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  Target,
  X,
  LogOut,
  Sun,
  Moon
} from 'lucide-react'
import { useState, useEffect } from 'react'
import type { ViewId } from '../../types'
import { useAppState } from '../../context/AppStateContext'

const nav: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'habits', label: 'Habits', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: Activity },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
]

interface HeaderProps {
  onLogout?: () => void
}

export function Header({ onLogout }: HeaderProps = {}) {
  const { activeView, setActiveView, state, updateNotificationSettings } = useAppState()
  const [mobileOpen, setMobileOpen] = useState(false)
  const unread = state.notifications.filter((n) => !n.read).length
  
  const isLight = !state.notificationSettings.darkMode

  useEffect(() => {
    document.documentElement.classList.toggle('light', isLight)
  }, [isLight])

  return (
    <>
      <header className="glass-panel sticky top-0 z-40 hidden md:flex items-center justify-between border-b border-white/10 px-6 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-3 no-invert">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-v-purple to-v-cyan shadow-[0_0_20px_rgba(139,92,246,0.3)]">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="font-display text-lg font-bold tracking-tight text-white leading-tight">Ascend</div>
            <div className="text-[10px] text-v-muted font-medium">The Habit Tracker</div>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          {nav.map((item) => {
            const active = activeView === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className="group relative flex items-center gap-2 rounded-xl px-4 py-2 transition"
              >
                {active && (
                  <motion.span
                    layoutId="navpill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-v-purple/30 to-v-cyan/20 shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 ${
                    active ? 'text-white' : 'text-v-muted group-hover:text-white'
                  }`}
                />
                <span
                  className={`relative z-10 text-sm font-medium ${
                    active ? 'text-white' : 'text-v-muted group-hover:text-white'
                  }`}
                >
                  {item.label}
                </span>
                {item.id === 'notifications' && unread > 0 && (
                  <span className="relative z-10 ml-1 rounded-full bg-v-red/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {unread}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateNotificationSettings({ darkMode: isLight })}
            className="flex items-center justify-center h-9 w-9 rounded-xl border border-white/10 bg-white/5 text-v-muted hover:text-white transition-colors"
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-v-red hover:bg-v-red/10 transition"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          )}
        </div>
      </header>

      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-v-bg/80 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-2 no-invert">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-v-purple to-v-cyan">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="font-display text-sm font-bold text-white leading-tight">Ascend</div>
            <div className="text-[9px] text-v-muted">The Habit Tracker</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateNotificationSettings({ darkMode: isLight })}
            className="rounded-xl bg-white/10 p-2 text-white"
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl bg-white/10 p-2 text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ y: -300 }}
              animate={{ y: 0 }}
              exit={{ y: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="glass-panel absolute left-0 right-0 top-0 flex flex-col border-b border-white/10 rounded-b-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
                <div className="font-display text-sm font-bold text-white">Navigate</div>
                <button
                  type="button"
                  className="rounded-lg bg-white/10 p-2 text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex flex-col gap-1 p-3">
                {nav.map((item) => {
                  const active = activeView === item.id
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id)
                        setMobileOpen(false)
                      }}
                      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${
                        active
                          ? 'bg-gradient-to-r from-v-purple/35 to-v-cyan/25 text-white'
                          : 'text-v-muted hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                      {item.id === 'notifications' && unread > 0 && (
                        <span className="ml-auto rounded-full bg-v-red/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {unread}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>

              {onLogout && (
                <div className="p-3 border-t border-white/10 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      onLogout()
                      setMobileOpen(false)
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-v-red hover:bg-v-red/10 transition"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
