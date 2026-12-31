import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { attendedDates } from '../../domain/attendance'
import { formatDisplayDate, localDateString } from '../../domain/dates'
import { useGym } from '../../shared/hooks/gymContext'
import { formatWeight } from '../../shared/lib/format'
import { AttendanceCalendar } from './AttendanceCalendar'
import { WeeklyMuscles } from './WeeklyMuscles'

export function HistoryPage() {
  const { exercises, sets } = useGym()
  const today = localDateString()
  const [selectedDate, setSelectedDate] = useState(today)
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const attended = useMemo(() => attendedDates(sets), [sets])

  const usedExercises = exercises
    .filter((exercise) => sets.some((set) => set.exerciseId === exercise.id))
    .sort((a, b) => a.name.localeCompare(b.name))

  const daySets = sets
    .filter((set) => set.date === selectedDate)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const grouped = new Map<string, typeof daySets>()
  for (const set of daySets) {
    const list = grouped.get(set.exerciseId) ?? []
    list.push(set)
    grouped.set(set.exerciseId, list)
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <h1 className="text-2xl font-semibold">History</h1>
      <p className="mt-1 text-sm text-zinc-400">Attendance is marked on days with logged sets.</p>

      <AttendanceCalendar
        attended={attended}
        today={today}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <WeeklyMuscles
        exercises={exercises}
        sets={sets}
        today={today}
        selectedDate={selectedDate}
      />

      {usedExercises.length > 0 ? (
        <section className="mt-4">
          <h2 className="mb-2 text-sm text-zinc-400">By exercise</h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {usedExercises.map((exercise) => (
              <Link
                key={exercise.id}
                to={`/history/${exercise.id}`}
                className="flex min-h-11 shrink-0 items-center rounded-full bg-zinc-800 px-4 text-sm"
              >
                {exercise.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-5 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">{formatDisplayDate(selectedDate)}</h2>
        {daySets.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-400">No workout logged this day.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {[...grouped.entries()].map(([exerciseId, exerciseSets]) => {
              const exercise = exerciseById.get(exerciseId)
              return (
                <Link key={exerciseId} to={`/history/${exerciseId}`} className="block">
                  <p className="text-sm text-lime-300">{exercise?.name ?? 'Unknown exercise'}</p>
                  <p className="text-sm text-zinc-300">
                    {exerciseSets
                      .sort((a, b) => a.setNumber - b.setNumber)
                      .map((set) => `${set.reps}×${formatWeight(set.weightKg)}`)
                      .join(' · ')}
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
