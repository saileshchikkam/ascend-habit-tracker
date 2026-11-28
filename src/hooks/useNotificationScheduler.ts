import { useEffect, useRef } from 'react'
import { useAppState } from '../context/AppStateContext'
import { dayKey, isHabitCompletedOn } from '../lib/habits'

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((x) => Number(x))
  if (Number.isNaN(h) || Number.isNaN(m)) return 9 * 60
  return h * 60 + m
}

function nowMinutes(d: Date): number {
  return d.getHours() * 60 + d.getMinutes()
}

function inQuietHours(now: Date, start: string, end: string): boolean {
  const cur = nowMinutes(now)
  const a = parseMinutes(start)
  const b = parseMinutes(end)
  if (a === b) return false
  if (a < b) return cur >= a && cur < b
  return cur >= a || cur < b
}

function sendBrowserNotification(title: string, body: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  navigator.serviceWorker?.ready
    .then((registration) => registration.showNotification(title, { body, icon: '/favicon.svg', badge: '/favicon.svg' }))
    .catch(() => new Notification(title, { body, icon: '/favicon.svg' }))
}

export function useNotificationScheduler() {
  const { state, pushNotification } = useAppState()
  const lastBrowserKey = useRef<string | null>(null)
  const lastActivity = useRef<number>(Date.now())
  const lastInAppNudge = useRef<string | null>(null)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    const bump = () => {
      lastActivity.current = Date.now()
    }
    window.addEventListener('pointerdown', bump, { passive: true })
    window.addEventListener('keydown', bump)
    return () => {
      window.removeEventListener('pointerdown', bump)
      window.removeEventListener('keydown', bump)
    }
  }, [])

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const { notificationSettings: ns, habits } = state
      const key = dayKey(now)
      const maxStreak = habits.reduce((m, h) => Math.max(m, h.streak), 0)
      const remaining = habits.filter((h) => !isHabitCompletedOn(h, key)).length

      if (ns.browserEnabled && !inQuietHours(now, ns.quietStart, ns.quietEnd)) {
        const cur = nowMinutes(now)
        if (cur === parseMinutes(ns.reminderTime)) {
          const dedupe = `${key}-daily`
          if (lastBrowserKey.current !== dedupe) {
            lastBrowserKey.current = dedupe
            const body =
              remaining > 0
                ? `Day ${maxStreak} Strong. You still have ${remaining} habit${remaining === 1 ? '' : 's'} remaining.`
                : `Day ${maxStreak} Strong. Today's mission is complete.`
            sendBrowserNotification('ASCEND Daily Reminder', body)
            pushNotification('Daily reminder', body, 'info')

            // Trigger Email if enabled
            if (import.meta.env.DEV && ns.emailEnabled && ns.emailDaily) {
              const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
              fetch(`${baseUrl}/api/email/daily`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ to: ns.email, streak: maxStreak, stats: { completed: habits.length - remaining, total: habits.length } })
              }).catch(() => console.warn('Email trigger failed'))
            }
          }
        }

        if (ns.streakProtection && cur === parseMinutes(ns.eveningReminderTime)) {
          const dedupe = `${key}-streak`
          if (lastBrowserKey.current !== dedupe) {
            lastBrowserKey.current = dedupe
            if (remaining > 0) {
              const body = `Don't break the chain. ${remaining} habit${remaining === 1 ? '' : 's'} left before midnight.`
              sendBrowserNotification('ASCEND Streak Protection', body)
              pushNotification('Streak protection', body, 'warning')

              // Trigger SMS if enabled
              if (import.meta.env.DEV && ns.smsEnabled && ns.smsStreakWarnings) {
                const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
                fetch(`${baseUrl}/api/sms/alert`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ to: ns.phone, body: `ASCEND: ${body}` })
                }).catch(() => console.warn('SMS trigger failed'))
              }
            }
          }
        }
      }

      if (state.notificationSettings.inactivityNudge && Date.now() - lastActivity.current > 1000 * 60 * 120) {
        const dedupe = `${key}-idle`
        if (lastInAppNudge.current !== dedupe) {
          lastInAppNudge.current = dedupe
          const body = 'Pulse check: step back into your system.'
          if(ns.browserEnabled && !inQuietHours(now,ns.quietStart,ns.quietEnd))sendBrowserNotification('ASCEND', body)
          pushNotification('Inactivity nudge', body, 'info')
        }
      }
    }

    const id = window.setInterval(tick, 60_000)
    tick()
    return () => window.clearInterval(id)
  }, [state, pushNotification])
}
