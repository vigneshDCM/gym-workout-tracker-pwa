import { Link, useNavigate, useParams } from 'react-router-dom'
import { exerciseGuide } from '../../data/exerciseGuides'
import { isCustomExercise, targetMuscles } from '../../data/seed'
import { BackButton } from '../../shared/components/BackButton'
import { useGym } from '../../shared/hooks/gymContext'
import { muscleLabel } from '../../shared/lib/format'
import { BodyDiagram } from '../history/BodyDiagram'
import { ExerciseAnimation } from './ExerciseAnimation'

export function ExerciseDetailPage() {
  const { exerciseId = '' } = useParams()
  const navigate = useNavigate()
  const { exercises } = useGym()
  const exercise = exercises.find((item) => item.id === exerciseId)

  if (!exercise) {
    return (
      <div className="p-4">
        <p>Exercise not found.</p>
        <div className="mt-4">
          <BackButton to="/exercises" />
        </div>
      </div>
    )
  }

  const guide = exerciseGuide(exercise.id)
  const muscles = targetMuscles(exercise)

  return (
    <div className="px-3 pt-3 pb-6">
      <header className="flex items-center gap-2">
        <BackButton onClick={() => navigate(-1)} />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold">{exercise.name}</h1>
          <p className="text-sm capitalize text-zinc-400">{exercise.muscleGroup}</p>
        </div>
        {isCustomExercise(exercise) ? (
          <Link
            to={`/exercises/${exercise.id}/edit`}
            className="flex min-h-11 shrink-0 items-center rounded-xl px-2 text-sm text-lime-300"
          >
            Edit
          </Link>
        ) : null}
      </header>

      {guide ? (
        <figure className="mt-4 rounded-3xl bg-zinc-900 p-4">
          <div className="mx-auto max-w-72">
            <ExerciseAnimation
              exerciseId={exercise.id}
              alt={`${exercise.name}, start and end positions`}
            />
          </div>
          {guide.similar ? (
            <figcaption className="mt-2 text-center text-sm text-zinc-400">
              Drawing shows a similar movement. Follow the steps below.
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {/* Replaces this page, so Back from the log returns to where the user started. */}
      <Link
        to={`/log/${exercise.id}`}
        replace
        className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
      >
        Log sets
      </Link>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">How to do it</h2>
        {guide ? (
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-zinc-300 marker:text-lime-300">
            {guide.steps.map((step) => (
              <li key={step} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-zinc-400">
            Custom exercises do not have a drawing or steps.
          </p>
        )}
      </section>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">Muscles worked</h2>
        <p className="mt-1 mb-3 text-sm text-zinc-300">{muscles.map(muscleLabel).join(', ')}</p>
        <BodyDiagram targeted={new Set(muscles)} />
      </section>

      {guide ? (
        <p className="mt-4 px-1 text-xs text-zinc-500">
          Drawing adapted from{' '}
          <a className="underline" href="https://github.com/everkinetic/data">
            Everkinetic
          </a>{' '}
          and{' '}
          <a className="underline" href="https://github.com/bryllim/workout-guide">
            Bryl Lim
          </a>
          ,{' '}
          <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </a>
          .
        </p>
      ) : null}
    </div>
  )
}
