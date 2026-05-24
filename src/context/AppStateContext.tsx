import { fetchStateFromFirestore, syncStateToFirestore } from '../lib/db'
import { createInitialState } from '../lib/defaults'
import { auth } from '../lib/firebase'
import { loadState, saveState } from '../lib/storage'
import type { AppState, Habit, HabitCategory, HabitColor, JournalEntry, ViewId } from '../types'
import {
  CATEGORY_META,
  applyDailyRollover,
  dayKey,
  disciplineScore,
  isHabitCompletedOn,
  levelFromXp,
  normalizeHabit,
  recomputeHabitStats,
} from '../lib/habits'
import { format } from 'date-fns'
import confetti from 'canvas-confetti'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type AddHabitInput = {
  title: string
  icon: string
  color: HabitColor
  category: HabitCategory
  xpReward?: number
}

type AppContextValue = {
  state: AppState
  activeView: ViewId
  setActiveView: (v: ViewId) => void
  sidebarCollapsed: boolean
  setSidebarCollapsed: (v: boolean) => void
  disciplineScore: number
  levelInfo: ReturnType<typeof levelFromXp>
  toggleHabit: (id: string) => void
  relapseHabit: (id: string) => void
  addHabit: (input: AddHabitInput) => void
  removeHabit: (id: string) => void
  addJournal: (text: string) => void
  setMood: (value: number) => void
  updateNotificationSettings: (patch: Partial<AppState['notificationSettings']>) => void
  pushNotification: (title: string, body: string, type?: AppState['notifications'][number]['type']) => void
  markNotificationRead: (id: string) => void
  clearNotifications: () => void
  addTodo: (text: string) => void
  toggleTodo: (id: string) => void
  removeTodo: (id: string) => void
  sendTestEmail: () => Promise<{ ok: boolean; message: string }>
  sendTestSms: () => Promise<{ ok: boolean; message: string }>
  registerFocusSession: (minutes?: number) => void
  completeOnboarding: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

function evaluateAchievements(prev: AppState, next: AppState): AppState {
  const maxStreak = next.habits.reduce((m, h) => Math.max(m, h.streak), 0)
  const longestDiscipline = next.habits
    .filter((h) => h.category === 'discipline' || h.category === 'dopamine')
    .reduce((m, h) => Math.max(m, h.streak), 0)
  const totalCompletions = next.habits.reduce(
    (sum, h) => sum + Object.values(h.completionHistory || {}).filter((d) => d.completed).length,
    0,
  )
  const averageCompletion = next.habits.length
    ? next.habits.reduce((sum, h) => sum + Object.values(h.completionHistory || {}).filter((d) => d.completed).length, 0) /
      Math.max(1, next.habits.length * 30)
    : 0

  let xp = next.xp
  const achievements = next.achievements.map((a) => {
    if (a.unlocked) return a
    let unlock = false
    if (a.id === 'w7' && maxStreak >= 7) unlock = true
    if (a.id === 'm30' && maxStreak >= 30) unlock = true
    if (a.id === 'k100' && maxStreak >= 100) unlock = true
    if (a.id === 'focus' && next.focusSessions >= 10) unlock = true
    if (a.id === 'dopamine' && longestDiscipline >= 14) unlock = true
    if (a.id === 'consistent' && totalCompletions >= 50) unlock = true
    if (a.id === 'operator' && averageCompletion >= 0.8 && totalCompletions >= 30) unlock = true
    if (unlock) {
      xp += a.xpReward
      return {
        ...a,
        unlocked: true,
        unlockedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
      }
    }
    return a
  })

  const newly = achievements.filter((a, i) => a.unlocked && !prev.achievements[i]?.unlocked)
  const notifications = [...next.notifications]
  for (const a of newly) {
    notifications.unshift({
      id: crypto.randomUUID(),
      title: `Achievement unlocked: ${a.title}`,
      body: `+${a.xpReward} XP — ${a.description}`,
      createdAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
      read: false,
      type: 'milestone',
    })
  }

  return { ...next, achievements, xp, notifications }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => applyDailyRollover(loadState()))
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState<ViewId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  // Listen for auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) {
        setUserId(u.uid)
      } else {
        setUserId(null)
        setState(applyDailyRollover(createInitialState())) // clear state on logout
        setLoading(false)
      }
    })
    return unsubscribe
  }, [])

  // Fetch initial state from Firestore when user logs in
  useEffect(() => {
    if (!userId) return
    let mounted = true
    setLoading(true)
    fetchStateFromFirestore(userId).then((s) => {
      if (mounted) {
        // Evaluate achievements on initial load in case rollover triggered something
        const evaluated = evaluateAchievements(s, s)
        setState(evaluated)
        setLoading(false)
      }
    })
    return () => { mounted = false }
  }, [userId])

  // Save state back to Firestore and local storage as backup whenever it changes
  // Added debouncing to prevent excessive Firestore writes
  useEffect(() => {
    if (loading || !userId) return
    const timer = setTimeout(() => {
      syncStateToFirestore(userId, state)
      saveState(state) // Fallback local save
    }, 1000)
    return () => clearTimeout(timer)
  }, [state, userId, loading])

  useEffect(() => {
    const id = window.setInterval(() => {
      setState((s) => {
        const next = applyDailyRollover(s)
        if (next !== s) {
          return evaluateAchievements(s, next)
        }
        return s
      })
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  const setWithAchievements = useCallback((updater: (s: AppState) => AppState) => {
    setState((s) => {
      const draft = updater(s)
      const maxStreak = draft.habits.reduce((m, h) => Math.max(m, h.streak), 0)
      const milestones = new Set([7, 30, 100])
      const prevMax = s.habits.reduce((m, h) => Math.max(m, h.streak), 0)
      const crossed = [...milestones].some((m) => maxStreak >= m && prevMax < m)
      if (crossed) {
        confetti({
          particleCount: 140,
          spread: 80,
          origin: { y: 0.25 },
          colors: ['#22C55E', '#8B5CF6', '#06B6D4', '#F59E0B'],
        })
      }
      return evaluateAchievements(s, draft)
    })
  }, [])

  const toggleHabit = useCallback(
    (id: string) => {
      setWithAchievements((s) => {
        const habits = s.habits.map((h) => {
          if (h.id !== id) return h
          const key = dayKey(new Date())
          const wasCompleted = isHabitCompletedOn(h, key)
          const completionHistory = { ...h.completionHistory }
          completionHistory[key] = wasCompleted
            ? { completed: false, missed: false, xpEarned: 0 }
            : {
                completed: true,
                completedAt: new Date().toISOString(),
                xpEarned: h.xpReward,
              }
          const completions = { ...h.completions, [key]: !wasCompleted }
          return recomputeHabitStats({ ...h, completions, completionHistory, updatedAt: new Date().toISOString() })
        })
        const h = habits.find((x) => x.id === id)
        const today = dayKey(new Date())
        const gained = h ? isHabitCompletedOn(h, today) : false
        const reward = h?.xpReward || 0
        const xp = gained ? s.xp + reward : Math.max(0, s.xp - reward)
        const xpToday = {
          ...s.xpToday,
          [today]: Math.max(0, (s.xpToday[today] || 0) + (gained ? reward : -reward)),
        }
        return { ...s, habits, xp, xpToday, lastActiveDate: today }
      })
    },
    [setWithAchievements],
  )

  const relapseHabit = useCallback(
    (id: string) => {
      setWithAchievements((s) => {
        const habits = s.habits.map((h) => {
          if (h.id !== id) return h
          const key = dayKey(new Date())
          const completions = { ...h.completions }
          delete completions[key]
          const completionHistory = { ...h.completionHistory }
          completionHistory[key] = { completed: false, missed: true }
          const next: Habit = {
            ...h,
            completions,
            completionHistory,
            lastRelapse: key,
            chainStart: key,
            relapseCount: h.relapseCount + 1,
            streak: 0,
            completedToday: false,
            updatedAt: new Date().toISOString(),
          }
          return recomputeHabitStats(next)
        })
        const notifications = [
          {
            id: crypto.randomUUID(),
            title: 'Relapse logged — reset with clarity',
            body: 'The system restarts your streak. Learn, adjust, execute again.',
            createdAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
            read: false,
            type: 'warning' as const,
          },
          ...s.notifications,
        ]
        return { ...s, habits, notifications }
      })
    },
    [setWithAchievements],
  )

  const addHabit = useCallback(
    (input: AddHabitInput) => {
      setWithAchievements((s) => {
        const h: Habit = {
          id: crypto.randomUUID(),
          title: input.title.trim() || 'New Habit',
          icon: input.icon || CATEGORY_META[input.category].icon,
          color: input.color || CATEGORY_META[input.category].color,
          category: input.category,
          completions: {},
          completionHistory: {},
          completedToday: false,
          streak: 0,
          bestStreak: 0,
          relapseCount: 0,
          xpReward: input.xpReward || CATEGORY_META[input.category].xpReward,
          createdAt: dayKey(new Date()),
          updatedAt: new Date().toISOString(),
        }
        return { ...s, habits: [...s.habits, normalizeHabit(h)], onboardingComplete: true }
      })
    },
    [setWithAchievements],
  )

  const removeHabit = useCallback(
    (id: string) => {
      setWithAchievements((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== id),
      }))
    },
    [setWithAchievements]
  )

  const addJournal = useCallback((text: string) => {
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      date: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
      text: text.trim(),
    }
    if (!entry.text) return
    setState((s) => ({ ...s, journal: [entry, ...s.journal].slice(0, 200) }))
  }, [])

  const setMood = useCallback((value: number) => {
    const key = dayKey(new Date())
    setState((s) => ({
      ...s,
      moodByDate: { ...s.moodByDate, [key]: value },
    }))
  }, [])

  const updateNotificationSettings = useCallback((patch: Partial<AppState['notificationSettings']>) => {
    setState((s) => ({
      ...s,
      notificationSettings: { ...s.notificationSettings, ...patch },
    }))
  }, [])

  const pushNotification = useCallback(
    (title: string, body: string, type: AppState['notifications'][number]['type'] = 'info') => {
      setState((s) => ({
        ...s,
        notifications: [
          {
            id: crypto.randomUUID(),
            title,
            body,
            createdAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
            read: false,
            type,
          },
          ...s.notifications,
        ].slice(0, 200),
      }))
    },
    [],
  )

  const markNotificationRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
  }, [])

  const clearNotifications = useCallback(() => {
    setState((s) => ({ ...s, notifications: [] }))
  }, [])

  const addTodo = useCallback((text: string) => {
    const key = dayKey(new Date())
    setState((s) => {
      const todayTodos = s.todos[key] || []
      return {
        ...s,
        todos: {
          ...s.todos,
          [key]: [...todayTodos, { id: crypto.randomUUID(), text, completed: false }]
        }
      }
    })
  }, [])

  const toggleTodo = useCallback((id: string) => {
    const key = dayKey(new Date())
    setWithAchievements((s) => {
      const todayTodos = s.todos[key] || []
      const nextTodos = todayTodos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      
      const todo = nextTodos.find(t => t.id === id)
      const xp = todo?.completed ? s.xp + 5 : Math.max(0, s.xp - 5)
      
      return {
        ...s,
        todos: { ...s.todos, [key]: nextTodos },
        xp
      }
    })
  }, [setWithAchievements])

  const removeTodo = useCallback((id: string) => {
    const key = dayKey(new Date())
    setState((s) => {
      const todayTodos = s.todos[key] || []
      return {
        ...s,
        todos: { ...s.todos, [key]: todayTodos.filter(t => t.id !== id) }
      }
    })
  }, [])

  const registerFocusSession = useCallback((minutes = 25) => {
    const today = dayKey(new Date())
    setWithAchievements((s) => ({
      ...s,
      focusSessions: s.focusSessions + 1,
      focusMinutes: s.focusMinutes + minutes,
      xp: s.xp + Math.round(minutes * 0.6),
      xpToday: { ...s.xpToday, [today]: (s.xpToday[today] || 0) + Math.round(minutes * 0.6) },
    }))
  }, [setWithAchievements])

  const completeOnboarding = useCallback(() => {
    setState((s) => ({ ...s, onboardingComplete: true }))
  }, [])

  const sendTestEmail = useCallback(async () => {
    const email = state.notificationSettings.email.trim()
    if (!email) return { ok: false, message: 'Add an email address first.' }

    const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
    try {
      const response = await fetch(`${baseUrl}/api/email/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          streak: state.habits.reduce((max, habit) => Math.max(max, habit.streak), 0),
        }),
      })
      const payload = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        return { ok: false, message: payload.error || 'Email test failed.' }
      }
      return { ok: true, message: 'Success! Test email sent.' }
    } catch {
      return { ok: false, message: 'Email API unavailable. Run npm run dev:full for local email tests.' }
    }
  }, [state.habits, state.notificationSettings.email])

  const sendTestSms = useCallback(async () => {
    const phone = state.notificationSettings.phone.trim()
    if (!phone) return { ok: false, message: 'Add a phone number first.' }

    const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
    try {
      const response = await fetch(`${baseUrl}/api/sms/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phone,
          streak: state.habits.reduce((max, habit) => Math.max(max, habit.streak), 0),
        }),
      })
      const payload = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        return { ok: false, message: payload.error || 'SMS test failed.' }
      }
      return { ok: true, message: 'Success! Test SMS sent.' }
    } catch {
      return { ok: false, message: 'SMS API unavailable. Run npm run dev:full for local SMS tests.' }
    }
  }, [state.habits, state.notificationSettings.phone])

  const discipline = useMemo(
    () => disciplineScore(state.habits, state.xp),
    [state.habits, state.xp],
  )
  const levelInfo = useMemo(() => levelFromXp(state.xp), [state.xp])

  const value: AppContextValue = {
    state,
    activeView,
    setActiveView,
    sidebarCollapsed,
    setSidebarCollapsed,
    disciplineScore: discipline,
    levelInfo,
    toggleHabit,
    relapseHabit,
    addHabit,
    removeHabit,
    addJournal,
    setMood,
    updateNotificationSettings,
    pushNotification,
    markNotificationRead,
    clearNotifications,
    registerFocusSession,
    completeOnboarding,
    sendTestEmail,
    sendTestSms,
    addTodo,
    toggleTodo,
    removeTodo,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}
