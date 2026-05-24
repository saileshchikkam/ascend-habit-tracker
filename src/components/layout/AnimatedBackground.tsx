import { motion } from 'framer-motion'

const blobs = [
  { className: 'left-[-10%] top-[-10%] h-[420px] w-[420px] bg-v-purple/35 blur-[120px]', delay: 0 },
  { className: 'right-[-5%] top-[10%] h-[380px] w-[380px] bg-v-cyan/25 blur-[110px]', delay: 1.2 },
  { className: 'left-[20%] bottom-[-15%] h-[520px] w-[520px] bg-v-neon/15 blur-[140px]', delay: 2.4 },
]

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-v-bg">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(6,182,212,0.18),transparent_50%)]" />
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full ${b.className}`}
          animate={{ x: [0, 30, -20, 0], y: [0, -24, 18, 0], scale: [1, 1.05, 0.98, 1] }}
          transition={{ duration: 18 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
        />
      ))}
      <Particles />
    </div>
  )
}

function Particles() {
  const items = Array.from({ length: 42 }, (_, i) => i)
  return (
    <div className="absolute inset-0 opacity-40">
      {items.map((i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-white/40"
          style={{ left: `${(i * 17) % 100}%`, top: `${(i * 23) % 100}%` }}
          animate={{ y: [0, -18, 0], opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: (i % 10) * 0.2 }}
        />
      ))}
    </div>
  )
}
