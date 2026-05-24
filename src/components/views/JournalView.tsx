import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppState } from '../../context/AppStateContext'

export function JournalView() {
  const { state, addJournal } = useAppState()
  const [wentWell, setWentWell] = useState('')
  const [distracted, setDistracted] = useState('')
  const [improveTomorrow, setImproveTomorrow] = useState('')

  const save = () => {
    const text = [
      wentWell && `What went well?\n${wentWell}`,
      distracted && `What distracted you?\n${distracted}`,
      improveTomorrow && `What can improve tomorrow?\n${improveTomorrow}`,
    ]
      .filter(Boolean)
      .join('\n\n')
    addJournal(text)
    setWentWell('')
    setDistracted('')
    setImproveTomorrow('')
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-display text-2xl font-bold text-white">Daily Reflection</div>
        <div className="text-sm text-v-muted">Close the loop. Notice the win, name the leak, choose tomorrow's adjustment.</div>
      </div>

      <div className="glass-panel rounded-2xl border border-white/10 p-5">
        <div className="grid gap-4 lg:grid-cols-3">
          <PromptBox label="What went well?" value={wentWell} onChange={setWentWell} placeholder="Small wins, completed habits, focus blocks..." />
          <PromptBox label="What distracted you?" value={distracted} onChange={setDistracted} placeholder="Triggers, environment, people, apps..." />
          <PromptBox label="What can improve tomorrow?" value={improveTomorrow} onChange={setImproveTomorrow} placeholder="One sharper move for tomorrow." />
        </div>
        <div className="mt-4 flex justify-end">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={save}
            className="rounded-2xl bg-gradient-to-r from-v-purple to-v-cyan px-5 py-2 text-sm font-bold text-white shadow-[0_0_30px_rgba(139,92,246,0.35)]"
          >
            Save reflection
          </motion.button>
        </div>
      </div>

      <div className="space-y-3">
        {state.journal.length === 0 && (
          <div className="glass-panel rounded-2xl border border-white/10 p-8 text-center text-sm text-v-muted">
            No reflections yet. Your patterns become visible once you start writing them down.
          </div>
        )}
        {state.journal.map((j) => (
          <div key={j.id} className="glass-panel rounded-2xl border border-white/10 p-4">
            <div className="text-xs text-v-muted">{format(new Date(j.date), 'PPpp')}</div>
            <div className="mt-2 whitespace-pre-wrap text-sm text-white/90">{j.text}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PromptBox(props: {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block text-xs font-semibold text-v-muted">
      {props.label}
      <textarea
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        rows={5}
        placeholder={props.placeholder}
        className="mt-2 w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-v-purple/40 focus:ring-2"
      />
    </label>
  )
}
