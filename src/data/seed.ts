import type { Exercise, MuscleGroup } from './types'

const SEED_CREATED_AT = '2026-01-01T00:00:00.000Z'

const SEED: ReadonlyArray<{ id: string; name: string; muscleGroup: MuscleGroup }> = [
  { id: 'seed-bench-press', name: 'Bench Press', muscleGroup: 'chest' },
  { id: 'seed-incline-bench-press', name: 'Incline Bench Press', muscleGroup: 'chest' },
  { id: 'seed-dumbbell-fly', name: 'Dumbbell Fly', muscleGroup: 'chest' },
  { id: 'seed-push-up', name: 'Push-up', muscleGroup: 'chest' },
  { id: 'seed-cable-crossover', name: 'Cable Crossover', muscleGroup: 'chest' },
  { id: 'seed-deadlift', name: 'Deadlift', muscleGroup: 'back' },
  { id: 'seed-pull-up', name: 'Pull-up', muscleGroup: 'back' },
  { id: 'seed-barbell-row', name: 'Barbell Row', muscleGroup: 'back' },
  { id: 'seed-lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'back' },
  { id: 'seed-seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'back' },
  { id: 'seed-overhead-press', name: 'Overhead Press', muscleGroup: 'shoulders' },
  { id: 'seed-lateral-raise', name: 'Lateral Raise', muscleGroup: 'shoulders' },
  { id: 'seed-face-pull', name: 'Face Pull', muscleGroup: 'shoulders' },
  { id: 'seed-barbell-curl', name: 'Barbell Curl', muscleGroup: 'arms' },
  { id: 'seed-hammer-curl', name: 'Hammer Curl', muscleGroup: 'arms' },
  { id: 'seed-tricep-pushdown', name: 'Tricep Pushdown', muscleGroup: 'arms' },
  { id: 'seed-skull-crusher', name: 'Skull Crusher', muscleGroup: 'arms' },
  { id: 'seed-squat', name: 'Squat', muscleGroup: 'legs' },
  { id: 'seed-romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'legs' },
  { id: 'seed-leg-press', name: 'Leg Press', muscleGroup: 'legs' },
  { id: 'seed-lunges', name: 'Lunges', muscleGroup: 'legs' },
  { id: 'seed-leg-curl', name: 'Leg Curl', muscleGroup: 'legs' },
  { id: 'seed-calf-raise', name: 'Calf Raise', muscleGroup: 'legs' },
  { id: 'seed-plank', name: 'Plank', muscleGroup: 'core' },
  { id: 'seed-hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'core' },
]

const SEED_IDS = new Set(SEED.map((item) => item.id))

export function seedExercises(): Exercise[] {
  return SEED.map((item) => ({
    ...item,
    createdAt: SEED_CREATED_AT,
  }))
}

export function isCustomExercise(exercise: Pick<Exercise, 'id'>): boolean {
  return !SEED_IDS.has(exercise.id)
}
