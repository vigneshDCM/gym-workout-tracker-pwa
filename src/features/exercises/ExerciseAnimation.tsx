import { exerciseGuide } from '../../data/exerciseGuides'

/** Loops between the two frames of an exercise drawing. Fills the width of its parent. */
export function ExerciseAnimation({ exerciseId, alt = '' }: { exerciseId: string; alt?: string }) {
  const guide = exerciseGuide(exerciseId)

  if (!guide) {
    return (
      <span className="flex aspect-square w-full items-center justify-center text-zinc-500">
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" aria-hidden="true">
          <path
            d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
    )
  }

  return (
    <span className="block aspect-square w-full overflow-hidden">
      <img
        src={guide.imageUrl}
        alt={alt}
        width={768}
        height={384}
        loading="lazy"
        decoding="async"
        className="exercise-frames block h-full w-[200%] max-w-none"
      />
    </span>
  )
}
