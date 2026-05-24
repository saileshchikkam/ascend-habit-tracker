import { motion } from 'framer-motion'
import { Bell, Trash2 } from 'lucide-react'
import { useAppState } from '../../context/AppStateContext'

export function NotificationsView() {
  const { state, markNotificationRead, clearNotifications } = useAppState()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-display text-2xl font-bold text-white">Notifications</div>
          <div className="text-sm text-v-muted">In-app intelligence stream + mirrored browser alerts.</div>
        </div>
        <button
          type="button"
          onClick={clearNotifications}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Trash2 className="h-4 w-4" />
          Clear all
        </button>
      </div>

      <div className="space-y-3">
        {state.notifications.length === 0 && (
          <div className="glass-panel rounded-2xl border border-white/10 p-8 text-center text-sm text-v-muted">
            <Bell className="mx-auto mb-3 h-6 w-6 text-v-muted" />
            You're clear. Stay dangerous.
          </div>
        )}
        {state.notifications.map((n) => (
          <motion.button
            key={n.id}
            type="button"
            layout
            onClick={() => markNotificationRead(n.id)}
            className={`w-full rounded-2xl border p-4 text-left transition ${
              n.read ? 'border-white/10 bg-white/5' : 'border-v-cyan/30 bg-gradient-to-r from-v-purple/15 to-v-cyan/10'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-semibold text-white">{n.title}</div>
              <span className="text-[10px] uppercase tracking-wide text-v-muted">{n.type}</span>
            </div>
            <div className="mt-2 text-sm text-v-muted">{n.body}</div>
            <div className="mt-2 text-xs text-v-muted/80">{n.createdAt}</div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
