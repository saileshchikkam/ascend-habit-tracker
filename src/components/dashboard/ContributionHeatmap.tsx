import CalendarHeatmap from 'react-calendar-heatmap'
import { subDays } from 'date-fns'
import { useMemo, useState } from 'react'
import { buildHeatmap, formatTip, heatColor } from '../../lib/heatmap'
import type { Habit } from '../../types'

type Range = 'month' | 'year'

const classByTone: Record<ReturnType<typeof heatColor>, string> = {
  empty: 'color-empty',
  miss: 'color-miss',
  mid: 'color-mid',
  good: 'color-good',
  max: 'color-max',
}

export function ContributionHeatmap({ habits }: { habits: Habit[] }) {
  const [range, setRange] = useState<Range>('year')
  const days = range === 'year' ? 371 : 35
  const cells = useMemo(() => buildHeatmap(habits, days), [habits, days])
  const endDate = new Date()
  const startDate = subDays(endDate, days - 1)

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-display text-sm font-bold text-white">Daily Attendance</div>
          <div className="text-xs text-v-muted">Green means executed. Red means missed. Empty means no habit was due.</div>
        </div>
        <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
          {(['month', 'year'] as Range[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRange(item)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                range === item ? 'bg-white/10 text-white' : 'text-v-muted hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="ascend-heatmap overflow-x-auto rounded-2xl border border-white/10 bg-black/20 p-3">
        <CalendarHeatmap
          startDate={startDate}
          endDate={endDate}
          values={cells.map((cell) => ({
            date: cell.date,
            count: Math.round(cell.score * 100),
            score: cell.score,
            missed: cell.missed,
            total: cell.total,
            completed: cell.completed,
          }))}
          classForValue={(value) => {
            if (!value) return classByTone.empty
            return classByTone[value.missed ? 'miss' : heatColor(value.score || 0)]
          }}
          titleForValue={(value) => {
            if (!value) return 'No data'
            const label = value.missed ? 'missed' : `${value.completed}/${value.total} completed`
            return `${formatTip(value.date)} - ${label}`
          }}
          showWeekdayLabels={range === 'year'}
          gutterSize={3}
        />
      </div>
    </div>
  )
}
