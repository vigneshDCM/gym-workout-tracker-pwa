import { Link } from 'react-router-dom'
import { formatDisplayDate, localDateString } from '../../domain/dates'
import { todaySetsForExercise } from '../../domain/lastSession'
import { activitiesOnDate } from '../../domain/restActivities'
import { useGym } from '../../shared/hooks/gymContext'
import { formatWeight } from '../../shared/lib/format'
import { RestActivityList } from '../rest/RestActivityList'
import { useWalkTimer } from '../rest/walkTimerStore'
import { ExerciseThumb } from '../exercises/ExerciseThumb'

export function TodayPage() {
  const { exercises, sets, activities } = useGym()
  const walkTimer = useWalkTimer()
  const today = localDateString()
  const logged = exercises
    .map((exercise) => ({
      exercise,
      sets: todaySetsForExercise(sets, exercise.id, today),
    }))
    .filter((item) => item.sets.length > 0)
  const todayActivities = activitiesOnDate(activities, today)

  return (
    <div className="px-3 pt-4">
      <h1 className="text-2xl font-semibold">Today</h1>
      <p className="mt-1 text-sm text-zinc-400">{formatDisplayDate(today)}</p>
      <Link
        to="/exercises"
        className="mt-4 flex h-14 items-center justify-center rounded-2xl bg-lime-400 text-lg font-semibold text-zinc-950"
      >
        Add exercise
      </Link>

      <section className="mt-4">
        <h2 className="text-sm text-zinc-400">Rest day</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Link
            to="/rest/walk"
            className="flex h-12 items-center justify-center rounded-2xl bg-zinc-800 font-medium text-sky-300"
          >
            {walkTimer ? 'Continue walk' : 'Log walk'}
          </Link>
          <Link
            to="/rest/stretch"
            className="flex h-12 items-center justify-center rounded-2xl bg-zinc-800 font-medium text-sky-300"
          >
            Log stretching
          </Link>
        </div>
        {todayActivities.length > 0 ? (
          <div className="mt-3 rounded-3xl bg-zinc-900 p-4">
            <RestActivityList activities={todayActivities} />
          </div>
        ) : null}
      </section>

      {logged.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-zinc-900 px-4 py-6 text-zinc-400">
          No exercises logged yet. Add one to start.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {logged.map(({ exercise, sets: exerciseSets }) => (
            <li key={exercise.id} className="flex items-start gap-3 rounded-3xl bg-zinc-900 p-4">
              <ExerciseThumb exercise={exercise} />
              <Link to={`/log/${exercise.id}`} className="block min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-medium">{exercise.name}</p>
                  <p className="text-sm capitalize text-zinc-400">{exercise.muscleGroup}</p>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-zinc-300">
                  {exerciseSets.map((set) => (
                    <li key={set.id}>
                      Set {set.setNumber}: {set.reps} × {formatWeight(set.weightKg)}
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
