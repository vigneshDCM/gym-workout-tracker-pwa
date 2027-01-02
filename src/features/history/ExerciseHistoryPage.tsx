import { Link, useParams } from 'react-router-dom'
import { isCustomExercise } from '../../data/seed'
import { formatDisplayDate } from '../../domain/dates'
import { useGym } from '../../shared/hooks/gymContext'
import { BackButton } from '../../shared/components/BackButton'
import { ExerciseThumb } from '../exercises/ExerciseThumb'
import { formatWeight } from '../../shared/lib/format'

export function ExerciseHistoryPage() {
  const { exerciseId = '' } = useParams()
  const { exercises, sets } = useGym()
  const exercise = exercises.find((item) => item.id === exerciseId)
  const exerciseSets = sets
    .filter((set) => set.exerciseId === exerciseId)
    .sort((a, b) => b.date.localeCompare(a.date) || a.setNumber - b.setNumber)

  const dates = [...new Set(exerciseSets.map((set) => set.date))]

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton to="/history" />
        {exercise ? <ExerciseThumb exercise={exercise} /> : null}
        <h1 className="min-w-0 flex-1 truncate pl-1 text-2xl font-semibold">
          {exercise?.name ?? 'Exercise'}
        </h1>
        {exercise && isCustomExercise(exercise) ? (
          <Link
            to={`/exercises/${exercise.id}/edit`}
            className="flex min-h-11 shrink-0 items-center rounded-xl px-2 text-sm text-lime-300"
          >
            Edit
          </Link>
        ) : null}
      </div>
      <Link
        to={`/log/${exerciseId}`}
        className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
      >
        Log set
      </Link>

      {dates.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-zinc-900 px-4 py-6 text-zinc-400">No sets yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {dates.map((date) => (
            <section key={date} className="rounded-3xl bg-zinc-900 p-4">
              <h2 className="font-medium">{formatDisplayDate(date)}</h2>
              <ul className="mt-2 space-y-1 text-sm text-zinc-300">
                {exerciseSets
                  .filter((set) => set.date === date)
                  .map((set) => (
                    <li key={set.id}>
                      Set {set.setNumber}: {set.reps} × {formatWeight(set.weightKg)}
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
