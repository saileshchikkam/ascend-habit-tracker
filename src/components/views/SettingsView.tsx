import { motion } from 'framer-motion'
import { Bell, Moon, User, Download, LogOut, Shield, Palette } from 'lucide-react'
import { useState } from 'react'
import { useAppState } from '../../context/AppStateContext'
import { auth } from '../../lib/firebase'
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'

function Toggle(props: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  hint?: string
  disabled?: boolean
}) {
  return (
    <div className={`flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 ${props.disabled ? 'opacity-50' : ''}`}>
      <div>
        <div className="text-sm font-semibold text-white">{props.label}</div>
        {props.hint && <div className="mt-1 text-xs text-v-muted">{props.hint}</div>}
      </div>
      <button
        type="button"
        onClick={() => !props.disabled && props.onChange(!props.checked)}
        disabled={props.disabled}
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

function SectionHeader({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) {
  return (
    <div className={`flex items-center gap-2 text-sm font-bold text-white`}>
      <Icon className={`h-4 w-4 ${color}`} />
      {label}
    </div>
  )
}

export function SettingsView() {
  const { state, updateNotificationSettings } = useAppState()
  const ns = state.notificationSettings

  // Profile state
  const [displayName, setDisplayName] = useState(auth.currentUser?.displayName || '')
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  // Password state
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [savingPwd, setSavingPwd] = useState(false)

  // Data state
  const [dataMsg, setDataMsg] = useState<string | null>(null)

  const handleSaveProfile = async () => {
    if (!auth.currentUser) return
    setSavingProfile(true)
    setProfileMsg(null)
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() || auth.currentUser.email?.split('@')[0] })
      setProfileMsg({ ok: true, text: 'Profile updated successfully.' })
    } catch (err) {
      setProfileMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed to update profile.' })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async () => {
    if (!auth.currentUser || !auth.currentUser.email) return
    if (newPwd.length < 6) {
      setPwdMsg({ ok: false, text: 'New password must be at least 6 characters.' })
      return
    }
    setSavingPwd(true)
    setPwdMsg(null)
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPwd)
      await reauthenticateWithCredential(auth.currentUser, credential)
      await updatePassword(auth.currentUser, newPwd)
      setCurrentPwd('')
      setNewPwd('')
      setPwdMsg({ ok: true, text: 'Password changed successfully.' })
    } catch (err) {
      const code = (err as { code?: string }).code || ''
      const msg =
        code === 'auth/wrong-password' || code === 'auth/invalid-credential'
          ? 'Current password is incorrect.'
          : code === 'auth/requires-recent-login'
          ? 'Session expired. Please log out and log back in.'
          : (err instanceof Error ? err.message : 'Failed to change password.')
      setPwdMsg({ ok: false, text: msg })
    } finally {
      setSavingPwd(false)
    }
  }

  const handleExportData = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      habits: state.habits,
      journal: state.journal,
      moodByDate: state.moodByDate,
      xp: state.xp,
      focusSessions: state.focusSessions,
      focusMinutes: state.focusMinutes,
      achievements: state.achievements.filter((a) => a.unlocked),
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ascend-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setDataMsg('Data exported successfully.')
  }

  const handleLogout = async () => {
    await auth.signOut()
  }

  // Check if user signed in with email (can change password)
  const isEmailUser = auth.currentUser?.providerData?.some((p) => p.providerId === 'password')

  return (
    <div className="space-y-6">
      <div>
        <div className="font-display text-2xl font-bold text-white">Settings</div>
        <div className="text-sm text-v-muted">Manage your profile, appearance, and notification preferences.</div>
      </div>

      {/* ── General / Profile ── */}
      <div className="glass-panel space-y-4 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={User} label="Profile" color="text-v-cyan" />
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-v-muted">Display Name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-v-cyan/40"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-v-muted">Email</label>
            <input
              value={auth.currentUser?.email || ''}
              readOnly
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-v-muted outline-none cursor-not-allowed"
            />
          </div>
          {profileMsg && (
            <div className={`text-xs ${profileMsg.ok ? 'text-v-neon' : 'text-red-400'}`}>{profileMsg.text}</div>
          )}
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={savingProfile}
            className="rounded-2xl bg-gradient-to-r from-v-purple/40 to-v-cyan/30 px-4 py-2 text-sm font-bold text-white disabled:opacity-50 hover:from-v-purple/60 hover:to-v-cyan/50 transition-all"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      {/* ── Appearance ── */}
      <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={Palette} label="Appearance" color="text-v-purple" />
        <Toggle
          checked={!ns.darkMode}
          onChange={(v) => updateNotificationSettings({ darkMode: !v })}
          label="Light Mode"
          hint="Switch between dark and light themes."
        />
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="flex-1">
            <div className="text-sm font-semibold text-white">Motivational Intensity</div>
            <div className="mt-1 text-xs text-v-muted">Controls how aggressive notifications feel.</div>
          </div>
          <select
            value={ns.intensity}
            onChange={(e) => updateNotificationSettings({ intensity: e.target.value as typeof ns.intensity })}
            className="rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white outline-none focus:ring-2 focus:ring-v-purple/40"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* ── Browser Notifications ── */}
      <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={Bell} label="Browser Notifications" color="text-v-gold" />
        <Toggle
          checked={ns.browserEnabled}
          onChange={async (v) => {
            updateNotificationSettings({ browserEnabled: v })
            if (v && 'Notification' in window && Notification.permission === 'default') {
              await Notification.requestPermission()
            }
          }}
          label="Enable daily reminders"
          hint="Requires browser permission."
        />
        {ns.browserEnabled && (
          <>
            <label className="block text-xs font-semibold text-v-muted">
              Morning reminder time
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
              label="Evening streak protection ping"
            />
            {ns.streakProtection && (
              <label className="block text-xs font-semibold text-v-muted">
                Evening warning time
                <input
                  type="time"
                  value={ns.eveningReminderTime}
                  onChange={(e) => updateNotificationSettings({ eveningReminderTime: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
                />
              </label>
            )}
            <Toggle
              checked={ns.inactivityNudge}
              onChange={(v) => updateNotificationSettings({ inactivityNudge: v })}
              label="Inactivity nudge (2h idle)"
            />
          </>
        )}
      </div>

      {/* ── Quiet Hours ── */}
      <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={Moon} label="Quiet Hours" color="text-v-purple" />
        <div className="text-xs text-v-muted">No notifications will be sent during this window.</div>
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
      </div>

      {/* ── Streak Freeze ── */}
      <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={Shield} label="Streak Protection" color="text-v-neon" />
        <Toggle
          checked={ns.streakFreezeEnabled}
          onChange={(v) => updateNotificationSettings({ streakFreezeEnabled: v })}
          label={`Streak freeze (${state.streakFreezes} freeze${state.streakFreezes !== 1 ? 's' : ''} remaining)`}
          hint="Automatically uses a freeze on a missed day to protect your active streak."
        />
      </div>

      {/* ── Security (email users only) ── */}
      {isEmailUser && (
        <div className="glass-panel space-y-4 rounded-2xl border border-white/10 p-5">
          <SectionHeader icon={Shield} label="Security" color="text-v-gold" />
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-v-muted">Current Password</label>
              <input
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="••••••••"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-v-gold/40"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-v-muted">New Password</label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Min. 6 characters"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-v-gold/40"
              />
            </div>
            {pwdMsg && (
              <div className={`text-xs ${pwdMsg.ok ? 'text-v-neon' : 'text-red-400'}`}>{pwdMsg.text}</div>
            )}
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={savingPwd || !currentPwd || !newPwd}
              className="rounded-2xl bg-gradient-to-r from-v-gold/30 to-v-gold/10 px-4 py-2 text-sm font-bold text-white disabled:opacity-50 hover:from-v-gold/50 hover:to-v-gold/25 transition-all"
            >
              {savingPwd ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      )}

      {/* ── Data Management ── */}
      <div className="glass-panel space-y-3 rounded-2xl border border-white/10 p-5">
        <SectionHeader icon={Download} label="Data & Account" color="text-v-cyan" />

        {dataMsg && <div className="text-xs text-v-neon">{dataMsg}</div>}

        <button
          type="button"
          onClick={handleExportData}
          className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-all"
        >
          <Download className="h-4 w-4 text-v-cyan" />
          Export my data (JSON)
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl border border-v-red/20 bg-v-red/5 px-4 py-3 text-sm font-semibold text-v-red hover:bg-v-red/10 transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>

        <div className="text-xs text-v-muted pt-1">
          Your data is synced to Firebase Firestore and backed up locally in your browser.
        </div>
      </div>

      {/* ── App Info ── */}
      <div className="glass-panel rounded-2xl border border-white/10 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-white">Ascend Habit Tracker</div>
            <div className="text-xs text-v-muted mt-1">v1.0.0 · Built with React + Firebase</div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-v-purple to-v-cyan text-white font-bold text-sm">
            A
          </div>
        </div>
      </div>
    </div>
  )
}
