import { MUSCLES, type Exercise, type WorkoutSet } from '../../data/types'
import { parseLocalDate } from '../../domain/dates'
import { weekRange, weeklySetCounts } from '../../domain/weeklyMuscles'
import { muscleLabel } from '../../shared/lib/format'
import { BodyDiagram } from './BodyDiagram'

interface WeeklyMusclesProps {
  exercises: Exercise[]
  sets: WorkoutSet[]
  today: string
  selectedDate: string
}

export function WeeklyMuscles({ exercises, sets, today, selectedDate }: WeeklyMusclesProps) {
  const week = weekRange(selectedDate)
  const counts = weeklySetCounts(exercises, sets, week)
  const targeted = MUSCLES.filter((muscle) => counts.has(muscle))
  const isThisWeek = week.start === weekRange(today).start

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <h2 className="font-medium">Muscles targeted</h2>
      <p className="mt-1 text-sm text-zinc-400">
        {isThisWeek ? 'This week · ' : ''}
        {shortDate(week.start)} – {shortDate(week.end)}
      </p>

      <div className="mt-4">
        <BodyDiagram targeted={new Set(targeted)} />
      </div>

      {targeted.length === 0 ? (
        <p className="mt-4 text-center text-sm text-zinc-400">No sets logged in this week.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
          {targeted.map((muscle) => {
            const count = counts.get(muscle) ?? 0
            return (
              <li key={muscle} className="rounded-2xl bg-lime-400/15 px-2 py-2 text-lime-300">
                <p className="text-sm font-medium">{muscleLabel(muscle)}</p>
                <p className="text-[11px]">
                  {count} {count === 1 ? 'set' : 'sets'}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function shortDate(value: string): string {
  return (
    parseLocalDate(value)?.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) ??
    value
  )
}
