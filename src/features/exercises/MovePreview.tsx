import { exerciseGuide } from '../../data/exerciseGuides'
import { targetMuscles } from '../../data/seed'
import type { Exercise } from '../../data/types'
import { muscleGroupLabel, muscleLabel } from '../../shared/lib/format'
import { ExerciseAnimation } from './ExerciseAnimation'

/** Shows the chosen built-in exercise, so the user can check it is the right one before moving. */
export function MovePreview({ exercise }: { exercise: Exercise }) {
  const guide = exerciseGuide(exercise.id)

  return (
    <section
      aria-label={`Preview of ${exercise.name}`}
      className="mt-3 rounded-2xl bg-zinc-950 p-3"
    >
      <div className="mx-auto max-w-48">
        <ExerciseAnimation
          key={exercise.id}
          exerciseId={exercise.id}
          alt={`${exercise.name}, start and end positions`}
        />
      </div>
      {guide?.similar ? (
        <p className="mt-1 text-center text-xs text-zinc-400">Drawing shows a similar movement.</p>
      ) : null}
      <h3 className="mt-2 font-medium">{exercise.name}</h3>
      <p className="text-sm text-zinc-400">{muscleGroupLabel(exercise.muscleGroup)}</p>
      <p className="mt-1 text-sm text-zinc-300">
        Muscles: {targetMuscles(exercise).map(muscleLabel).join(', ')}
      </p>
      {guide ? (
        <details className="mt-1 text-sm">
          <summary className="cursor-pointer py-3 text-lime-300">
            How to do it
          </summary>
          <ol className="list-decimal space-y-2 pl-5 text-zinc-300 marker:text-lime-300">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      ) : null}
    </section>
  )
}
