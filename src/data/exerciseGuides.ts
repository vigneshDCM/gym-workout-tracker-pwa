import guides from './exerciseGuides.json'

export interface ExerciseGuide {
  /** Two frames side by side: the start and end of the movement. */
  imageUrl: string
  steps: readonly string[]
  /** The drawing shows a close variation, not this exact exercise. */
  similar: boolean
}

const GUIDES = new Map<string, { steps: string[]; similar?: boolean }>(Object.entries(guides))

/** Built-in exercises only; custom exercises have no guide. */
export function exerciseGuide(exerciseId: string): ExerciseGuide | null {
  const guide = GUIDES.get(exerciseId)
  if (!guide) return null
  return {
    imageUrl: `/exercise-art/${exerciseId.replace(/^seed-/, '')}.webp`,
    steps: guide.steps,
    similar: guide.similar ?? false,
  }
}
