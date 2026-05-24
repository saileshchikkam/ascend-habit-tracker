import { motion } from 'framer-motion'
import { Bell, Mail, MessageSquare, Moon } from 'lucide-react'
import { useState } from 'react'
import { useAppState } from '../../context/AppStateContext'

function Toggle(props: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div>
        <div className="text-sm font-semibold text-white">{props.label}</div>
        {props.hint && <div className="mt-1 text-xs text-v-muted">{props.hint}</div>}
      </div>
      <button
        type="button"
        onClick={() => props.onChange(!props.checked)}
        className={`relative h-8 w-14 rounded-full border transition ${
          props.checked
            ? 'border-v-neon/40 bg-gradient-to-r from-v-neon/40 to-v-cyan/30 shadow-[0_0_24px_rgba(34,197,94,0.25)]'
            : 'border-white/10 bg-black/30'
        }`}
        aria-pressed={props.checked}
      >
        <motion.span
          layout
          className="absolute top-1 h-6 w-6 rounded-full bg-white shadow"
          animate={{ left: props.checked ? 30 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 34 }}
        />
      </button>
    </div>
  )
}

export function SettingsView() {
  const { state, updateNotificationSettings, sendTestEmail, sendTestSms } = useAppState()
  const ns = state.notificationSettings
  const [msg, setMsg] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <div className="font-display text-2xl font-bold text-white">Settings</div>
        <div className="text-sm text-v-muted">Control intensity, quiet hours, and outbound channels.</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Bell className="h-4 w-4 text-v-cyan" />
            Browser notifications
          </div>
          <Toggle
            checked={ns.browserEnabled}
            onChange={async (v) => {
              updateNotificationSettings({ browserEnabled: v })
              if (v && 'Notification' in window && Notification.permission === 'default') {
                await Notification.requestPermission()
              }
            }}
            label="Enable daily + streak protection"
            hint="Requires permission. Works best with the API server for email/SMS."
          />
          <label className="block text-xs font-semibold text-v-muted">
            Reminder time
            <input
              type="time"
              value={ns.reminderTime}
              onChange={(e) => updateNotificationSettings({ reminderTime: e.target.value })}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
            />
          </label>
          <Toggle
            checked={ns.streakProtection}
            onChange={(v) => updateNotificationSettings({ streakProtection: v })}
            label="Streak protection ping (evening)"
          />
          <label className="block text-xs font-semibold text-v-muted">
            Evening warning time
            <input
              type="time"
              value={ns.eveningReminderTime}
              onChange={(e) => updateNotificationSettings({ eveningReminderTime: e.target.value })}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
            />
          </label>
          <Toggle
            checked={ns.inactivityNudge}
            onChange={(v) => updateNotificationSettings({ inactivityNudge: v })}
            label="Inactivity nudge (2h idle)"
          />
        </div>

        <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Moon className="h-4 w-4 text-v-purple" />
            Quiet hours
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-v-muted">
              Start
              <input
                type="time"
                value={ns.quietStart}
                onChange={(e) => updateNotificationSettings({ quietStart: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs font-semibold text-v-muted">
              End
              <input
                type="time"
                value={ns.quietEnd}
                onChange={(e) => updateNotificationSettings({ quietEnd: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold text-v-muted">
            Motivational intensity
            <select
              value={ns.intensity}
              onChange={(e) =>
                updateNotificationSettings({ intensity: e.target.value as typeof ns.intensity })
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <Toggle
            checked={ns.darkMode}
            onChange={(v) => updateNotificationSettings({ darkMode: v })}
            label="Dark mode"
            hint="Saved to Firestore and restored on every device."
          />
          <Toggle
            checked={ns.streakFreezeEnabled}
            onChange={(v) => updateNotificationSettings({ streakFreezeEnabled: v })}
            label={`Streak freeze protection (${state.streakFreezes} left)`}
            hint="Uses one freeze on a missed day instead of breaking a live streak."
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Mail className="h-4 w-4 text-v-gold" />
            Email reminders (Resend or SMTP)
          </div>
          <Toggle
            checked={ns.emailEnabled}
            onChange={(v) => updateNotificationSettings({ emailEnabled: v })}
            label="Enable email channel"
          />
          <Toggle
            checked={ns.emailDaily}
            onChange={(v) => updateNotificationSettings({ emailDaily: v })}
            label="Daily motivational email"
          />
          <Toggle
            checked={ns.emailWeekly}
            onChange={(v) => updateNotificationSettings({ emailWeekly: v })}
            label="Weekly progress report"
          />
          <input
            value={ns.email}
            onChange={(e) => updateNotificationSettings({ email: e.target.value })}
            placeholder="you@domain.com"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-v-purple/40"
          />
          <button
            type="button"
            onClick={async () => {
              const r = await sendTestEmail()
              setMsg(r.message)
            }}
            className="w-full rounded-2xl bg-gradient-to-r from-v-purple/40 to-v-cyan/30 py-2 text-sm font-bold text-white"
          >
            Send test email
          </button>
          <div className="text-xs text-v-muted">
            Scheduled delivery requires the optional backend/Firebase Functions. The test button calls `/api/email/test` when the API is running.
          </div>
        </div>

        <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <MessageSquare className="h-4 w-4 text-v-neon" />
            SMS (Twilio)
          </div>
          <Toggle
            checked={ns.smsEnabled}
            onChange={(v) => updateNotificationSettings({ smsEnabled: v })}
            label="Enable SMS channel"
          />
          <Toggle
            checked={ns.smsStreakWarnings}
            onChange={(v) => updateNotificationSettings({ smsStreakWarnings: v })}
            label="Streak warning SMS"
          />
          <Toggle
            checked={ns.smsMilestones}
            onChange={(v) => updateNotificationSettings({ smsMilestones: v })}
            label="Milestone celebration SMS"
          />
          <input
            value={ns.phone}
            onChange={(e) => updateNotificationSettings({ phone: e.target.value })}
            placeholder="+14155552671"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-v-neon/40"
          />
          <button
            type="button"
            onClick={async () => {
              const r = await sendTestSms()
              setMsg(r.message)
            }}
            className="w-full rounded-2xl bg-gradient-to-r from-v-neon/30 to-v-cyan/25 py-2 text-sm font-bold text-white"
          >
            Send test SMS
          </button>
          <div className="text-xs text-v-muted">
            Twilio needs backend environment variables. If unavailable, ASCEND shows a clear API message instead of fake success.
          </div>
        </div>
      </div>

      {msg && <div className="text-sm text-v-muted">{msg}</div>}
    </div>
  )
}
