import type { RestActivity } from '../../data/types'
import { weeklyActivityTotals } from '../../domain/restActivities'
import { weekRange } from '../../domain/weeklyMuscles'

interface WeeklyActivityProps {
  activities: RestActivity[]
  selectedDate: string
}

/** Shown under the muscle diagram, for the same week. Hidden when nothing was logged. */
export function WeeklyActivity({ activities, selectedDate }: WeeklyActivityProps) {
  const totals = weeklyActivityTotals(activities, weekRange(selectedDate))
  if (totals.walkMinutes === 0 && totals.stretchMinutes === 0) return null

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <h2 className="font-medium">Walking and stretching</h2>
      <p className="mt-1 text-sm text-zinc-400">Total for the same week</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <Total
          label="Walking"
          value={`${totals.walkMinutes} min${totals.walkKm > 0 ? ` · ${totals.walkKm} km` : ''}`}
        />
        <Total label="Stretching" value={`${totals.stretchMinutes} min`} />
      </div>
    </section>
  )
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-sky-400/15 px-2 py-2 text-sky-300">
      <p className="text-sm font-medium">{value}</p>
      <p className="text-[11px]">{label}</p>
    </div>
  )
}
