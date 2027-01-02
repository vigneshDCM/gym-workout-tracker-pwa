import { Link } from 'react-router-dom'
import type { Exercise } from '../../data/types'
import { ExerciseAnimation } from './ExerciseAnimation'

/** Small looping drawing that opens the exercise details. */
export function ExerciseThumb({
  exercise,
  showInfo = true,
}: {
  exercise: Pick<Exercise, 'id' | 'name'>
  showInfo?: boolean
}) {
  return (
    <Link
      to={`/exercises/${exercise.id}`}
      aria-label={`${exercise.name} details`}
      className="relative block w-14 shrink-0 rounded-xl bg-zinc-800 p-0.5"
    >
      <ExerciseAnimation exerciseId={exercise.id} />
      {showInfo ? (
        <span
          aria-hidden="true"
          className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime-400 font-serif text-[11px] font-bold text-zinc-950 italic"
        >
          i
        </span>
      ) : null}
    </Link>
  )
}
