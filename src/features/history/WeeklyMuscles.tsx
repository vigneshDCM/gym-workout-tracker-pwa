import { MUSCLE_GROUPS, type Exercise, type WorkoutSet } from '../../data/types'
import { parseLocalDate } from '../../domain/dates'
import { weekRange, weeklySetCounts } from '../../domain/weeklyMuscles'
import { muscleGroupLabel } from '../../shared/lib/format'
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
  const targeted = new Set(MUSCLE_GROUPS.filter((group) => counts[group] > 0))
  const isThisWeek = week.start === weekRange(today).start

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <h2 className="font-medium">Muscles targeted</h2>
      <p className="mt-1 text-sm text-zinc-400">
        {isThisWeek ? 'This week · ' : ''}
        {shortDate(week.start)} – {shortDate(week.end)}
      </p>

      <div className="mt-4">
        <BodyDiagram targeted={targeted} />
      </div>

      <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
        {MUSCLE_GROUPS.map((group) => (
          <li
            key={group}
            className={`rounded-2xl px-2 py-2 ${
              counts[group] > 0 ? 'bg-lime-400/15 text-lime-300' : 'bg-zinc-950 text-zinc-400'
            }`}
          >
            <p className="text-sm font-medium">{muscleGroupLabel(group)}</p>
            <p className="text-[11px]">
              {counts[group]} {counts[group] === 1 ? 'set' : 'sets'}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function shortDate(value: string): string {
  return (
    parseLocalDate(value)?.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) ??
    value
  )
}
