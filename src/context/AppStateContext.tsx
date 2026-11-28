import { fetchStateFromFirestore, syncStateToFirestore } from '../lib/db'
import { createInitialState } from '../lib/defaults'
import { auth, firebaseConfigured } from '../lib/firebase'
import { loadState, saveState, guestKey, accountKey } from '../lib/storage'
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
  useRef,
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
  mode: 'loading' | 'signed-out' | 'guest' | 'account'
  persistenceStatus: string
  enterGuest: () => void
  exitSession: () => Promise<void>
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
  const [state, setState] = useState<AppState>(createInitialState)
  const [mode, setMode] = useState<AppContextValue['mode']>('loading')
  const [persistenceStatus,setPersistenceStatus] = useState('Loading…')
  const [activeView, setActiveView] = useState<ViewId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [userId,setUserId] = useState<string|null>(null)
  const session = useRef(0)
  const revision = useRef(0)
  const cloudAllowed = useRef(false)
  const initialState = useRef<AppState|null>(null)
  const queue = useRef<Promise<void>>(Promise.resolve())
  const enterGuest = useCallback(()=>{
    session.current++; cloudAllowed.current=false; setUserId(null);setActiveView('dashboard')
    const next=loadState(guestKey);initialState.current=next;setState(next)
    setMode('guest');setPersistenceStatus('Device only · saved in this browser')
    try{sessionStorage.setItem('ascend-guest-active','1')}catch{}
  },[])
  const exitSession = useCallback(async()=>{
    session.current++;cloudAllowed.current=false
    try{sessionStorage.removeItem('ascend-guest-active')}catch{}
    setUserId(null);setState(createInitialState());setMode('signed-out');setActiveView('dashboard')
    if(firebaseConfigured && auth.currentUser)await auth.signOut()
  },[])
  useEffect(()=>{
    const signedOut=()=>{
      session.current++;cloudAllowed.current=false;setUserId(null)
      let guest=false;try{guest=sessionStorage.getItem('ascend-guest-active')==='1'}catch{}
      if(guest)enterGuest();else{setState(createInitialState());setMode('signed-out')}
    }
    if(!firebaseConfigured){signedOut();return}
    return auth.onAuthStateChanged(async u=>{
      if(!u){signedOut();return}
      const token=++session.current;cloudAllowed.current=false;setMode('loading');setUserId(u.uid);setActiveView('dashboard')
      try{
        const loaded=await fetchStateFromFirestore(u.uid)
        if(token!==session.current)return
        revision.current=loaded.revision;cloudAllowed.current=true
        let pending: {revision:number; state:AppState}|null=null
        try{pending=JSON.parse(localStorage.getItem(accountKey(u.uid)+':pending')||'null')}catch{}
        const next=pending?.state ? applyDailyRollover(pending.state) : loaded.state
        initialState.current=pending?.state && pending.revision===loaded.revision ? null : next
        if(pending?.state && pending.revision!==loaded.revision)cloudAllowed.current=false
        setState(next);setMode('account');setPersistenceStatus(cloudAllowed.current?'Cloud loaded · device backup enabled':'Unsynced device backup · cloud changed; export before resolving conflict')
      }catch{
        if(token!==session.current)return
        const next=loadState(accountKey(u.uid));initialState.current=next;setState(next);setMode('account')
        setPersistenceStatus('Cloud unavailable · device backup only; export before reloading')
      }
    })
  },[enterGuest])
  useEffect(()=>{
    if(mode!=='guest' && mode!=='account')return
    const key=mode==='guest'?guestKey:accountKey(userId!)
    const saved=saveState(state,key)
    if(!saved)setPersistenceStatus('Device storage unavailable · export your data')
    if(mode==='guest'){if(saved)setPersistenceStatus('Device only · saved in this browser');return}
    if(!userId || state===initialState.current)return
    try{localStorage.setItem(accountKey(userId)+':pending',JSON.stringify({revision:revision.current,state}))}catch{}
    if(!cloudAllowed.current)return
    const token=session.current
    const timer=window.setTimeout(()=>{
      queue.current=queue.current.catch(()=>{}).then(async()=>{
        if(token!==session.current||!cloudAllowed.current)return
        try{
          setPersistenceStatus('Syncing…')
          const next=await syncStateToFirestore(userId,state,revision.current)
          if(token===session.current){revision.current=next;try{const key=accountKey(userId)+':pending';const p=JSON.parse(localStorage.getItem(key)||'null');if(p&&JSON.stringify(p.state)===JSON.stringify(state))localStorage.removeItem(key);else if(p)localStorage.setItem(key,JSON.stringify({...p,revision:next}))}catch{}setPersistenceStatus(saved?'Cloud synced · device backup saved':'Cloud synced · device backup unavailable')}
        }catch{
          if(token===session.current){cloudAllowed.current=false;setPersistenceStatus('Cloud sync paused · export device backup before reloading')}
        }
      })
    },700)
    return ()=>window.clearTimeout(timer)
  },[state,mode,userId])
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
      const draft = updater(applyDailyRollover(s))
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
        if (!s.habits.some(h => h.id === id)) return s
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
        const previous = s.habits.find(h => h.id === id)!
        const today = dayKey(new Date())
        const refund = isHabitCompletedOn(previous,today) ? previous.completionHistory[today]?.xpEarned ?? previous.xpReward : 0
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
        return { ...s, habits, notifications, xp:Math.max(0,s.xp-refund),xpToday:{...s.xpToday,[today]:Math.max(0,(s.xpToday[today]||0)-refund)} }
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
      if (!todayTodos.some(t=>t.id===id)) return s
      const nextTodos = todayTodos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      
      const todo = nextTodos.find(t => t.id === id)
      const xp = todo?.completed ? s.xp + 5 : Math.max(0, s.xp - 5)
      
      return {
        ...s,
        todos: { ...s.todos, [key]: nextTodos },
        xp, xpToday:{...s.xpToday,[key]:Math.max(0,(s.xpToday[key]||0)+(todo?.completed?5:-5))}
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

    const baseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '' : null)
    if(baseUrl===null)return {ok:false,message:'Email/SMS delivery is not available on static hosting.'}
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
    mode,persistenceStatus,enterGuest,exitSession,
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
