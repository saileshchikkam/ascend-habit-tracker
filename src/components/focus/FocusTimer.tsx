import { motion } from 'framer-motion'
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppState } from '../../context/AppStateContext'

export function FocusTimer() {
  const { registerFocusSession } = useAppState()
  const [targetMinutes, setTargetMinutes] = useState(25)
  const targetSeconds = targetMinutes * 60
  const [seconds, setSeconds] = useState(targetSeconds)
  const [running, setRunning] = useState(false)
  const [ambient, setAmbient] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)

  const deadline = useRef(0)
  useEffect(() => {
    if (!running) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline.current-Date.now())/1000))
      setSeconds(remaining)
      if(remaining===0 && deadline.current!==0){
        deadline.current=0;setRunning(false);registerFocusSession(targetMinutes);setSeconds(targetSeconds)
      }
    }
    const id=window.setInterval(tick,250)
    return ()=>window.clearInterval(id)
  },[running,registerFocusSession,targetMinutes,targetSeconds])

  useEffect(() => {
    if (!ambient || !running) {
      audioRef.current?.close()
      audioRef.current = null
      return
    }

    const ctx = new AudioContext()
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = 174
    gain.gain.value = 0.015
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start()
    audioRef.current = ctx

    return () => {
      oscillator.stop()
      ctx.close()
      audioRef.current = null
    }
  }, [ambient, running])

  const label = useMemo(() => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }, [seconds])

  return (
    <div className="glass-panel rounded-2xl border border-white/10 p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-display text-lg font-bold text-white">Flow State Timer</div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-v-muted">
            {[25, 50].map((minutes) => (
              <button
                key={minutes}
                type="button"
                disabled={running}
                onClick={() => {setTargetMinutes(minutes);setSeconds(minutes*60)}}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                  targetMinutes === minutes
                    ? 'border-v-cyan/50 bg-v-cyan/15 text-white'
                    : 'border-white/10 bg-white/5 text-v-muted hover:text-white'
                }`}
              >
                {minutes}m
              </button>
            ))}
            <span>deep execution. Earn XP on completion.</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAmbient((v) => !v)}
            className={`rounded-xl border border-white/10 p-2 text-white hover:bg-white/10 ${ambient ? 'bg-v-cyan/20' : 'bg-white/5'}`}
            aria-label="Ambient sound"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              deadline.current=0;setRunning(false)
              setSeconds(targetSeconds)
            }}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-white hover:bg-white/10"
            aria-label="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => { if(running){setSeconds(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));deadline.current=0;setRunning(false)}else{deadline.current=Date.now()+seconds*1000;setRunning(true)} }}
            className="rounded-xl bg-gradient-to-r from-v-purple to-v-cyan px-4 py-2 text-sm font-bold text-white shadow-[0_0_30px_rgba(139,92,246,0.35)]"
          >
            {running ? (
              <span className="inline-flex items-center gap-2">
                <Pause className="h-4 w-4" /> Pause
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Play className="h-4 w-4" /> Start
              </span>
            )}
          </motion.button>
        </div>
      </div>

      <div className="mt-5">
        <div className="font-display text-5xl font-bold tracking-tight text-white md:text-6xl">{label}</div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-v-neon via-v-cyan to-v-purple"
            animate={{ width: `${((targetSeconds - seconds) / targetSeconds) * 100}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
      </div>
    </div>
  )
}
