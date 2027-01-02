import { MUSCLES_BY_GROUP, type Exercise, type Muscle, type MuscleGroup } from './types'

const SEED_CREATED_AT = '2026-01-01T00:00:00.000Z'

interface SeedExercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  /** Main target muscles only; assisting muscles are left out. */
  muscles: readonly Muscle[]
}

// Names drawn from free-exercise-db (public domain): https://github.com/yuhonas/free-exercise-db
// Ids are saved in users' data. Never change or remove one.
const SEED: readonly SeedExercise[] = [
  {
    id: 'seed-bench-press',
    name: 'Bench Press',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-incline-bench-press',
    name: 'Incline Bench Press',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-dumbbell-fly',
    name: 'Dumbbell Fly',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-push-up',
    name: 'Push-up',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-cable-crossover',
    name: 'Cable Crossover',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-dumbbell-bench-press',
    name: 'Dumbbell Bench Press',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-decline-bench-press',
    name: 'Decline Bench Press',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-machine-chest-press',
    name: 'Machine Chest Press',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-incline-machine-press',
    name: 'Incline Machine Press',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-smith-machine-bench-press',
    name: 'Smith Machine Bench Press',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-smith-machine-incline-press',
    name: 'Smith Machine Incline Press',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-pec-deck',
    name: 'Pec Deck',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-incline-dumbbell-fly',
    name: 'Incline Dumbbell Fly',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-low-cable-crossover',
    name: 'Low Cable Crossover',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-chest-dip',
    name: 'Chest Dip',
    muscleGroup: 'chest',
    muscles: ['mid-chest', 'triceps'],
  },
  {
    id: 'seed-incline-push-up',
    name: 'Incline Push-up',
    muscleGroup: 'chest',
    muscles: ['mid-chest'],
  },
  {
    id: 'seed-decline-push-up',
    name: 'Decline Push-up',
    muscleGroup: 'chest',
    muscles: ['upper-chest'],
  },
  {
    id: 'seed-dumbbell-pullover',
    name: 'Dumbbell Pullover',
    muscleGroup: 'chest',
    muscles: ['mid-chest', 'lats'],
  },
  {
    id: 'seed-deadlift',
    name: 'Deadlift',
    muscleGroup: 'back',
    muscles: ['lower-back', 'glutes', 'hamstrings', 'traps'],
  },
  {
    id: 'seed-pull-up',
    name: 'Pull-up',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-barbell-row',
    name: 'Barbell Row',
    muscleGroup: 'back',
    muscles: ['lats', 'upper-back'],
  },
  {
    id: 'seed-lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-seated-cable-row',
    name: 'Seated Cable Row',
    muscleGroup: 'back',
    muscles: ['upper-back', 'lats'],
  },
  {
    id: 'seed-chin-up',
    name: 'Chin-up',
    muscleGroup: 'back',
    muscles: ['lats', 'biceps'],
  },
  {
    id: 'seed-assisted-pull-up',
    name: 'Assisted Pull-up',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-close-grip-lat-pulldown',
    name: 'Close-Grip Lat Pulldown',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-straight-arm-pulldown',
    name: 'Straight-Arm Pulldown',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-single-arm-lat-pulldown',
    name: 'Single-Arm Lat Pulldown',
    muscleGroup: 'back',
    muscles: ['lats'],
  },
  {
    id: 'seed-dumbbell-row',
    name: 'Dumbbell Row',
    muscleGroup: 'back',
    muscles: ['lats', 'upper-back'],
  },
  {
    id: 'seed-t-bar-row',
    name: 'T-Bar Row',
    muscleGroup: 'back',
    muscles: ['upper-back', 'lats'],
  },
  {
    id: 'seed-machine-row',
    name: 'Machine Row',
    muscleGroup: 'back',
    muscles: ['upper-back', 'lats'],
  },
  {
    id: 'seed-inverted-row',
    name: 'Inverted Row',
    muscleGroup: 'back',
    muscles: ['upper-back', 'lats'],
  },
  {
    id: 'seed-sumo-deadlift',
    name: 'Sumo Deadlift',
    muscleGroup: 'back',
    muscles: ['glutes', 'hamstrings', 'lower-back'],
  },
  {
    id: 'seed-trap-bar-deadlift',
    name: 'Trap Bar Deadlift',
    muscleGroup: 'back',
    muscles: ['quads', 'glutes', 'lower-back'],
  },
  {
    id: 'seed-rack-pull',
    name: 'Rack Pull',
    muscleGroup: 'back',
    muscles: ['lower-back', 'traps'],
  },
  {
    id: 'seed-back-extension',
    name: 'Back Extension',
    muscleGroup: 'back',
    muscles: ['lower-back', 'glutes'],
  },
  {
    id: 'seed-good-morning',
    name: 'Good Morning',
    muscleGroup: 'back',
    muscles: ['hamstrings', 'lower-back'],
  },
  {
    id: 'seed-barbell-shrug',
    name: 'Barbell Shrug',
    muscleGroup: 'back',
    muscles: ['traps'],
  },
  {
    id: 'seed-dumbbell-shrug',
    name: 'Dumbbell Shrug',
    muscleGroup: 'back',
    muscles: ['traps'],
  },
  {
    id: 'seed-overhead-press',
    name: 'Overhead Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-lateral-raise',
    name: 'Lateral Raise',
    muscleGroup: 'shoulders',
    muscles: ['side-delts'],
  },
  {
    id: 'seed-face-pull',
    name: 'Face Pull',
    muscleGroup: 'shoulders',
    muscles: ['rear-delts', 'upper-back'],
  },
  {
    id: 'seed-dumbbell-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-arnold-press',
    name: 'Arnold Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-machine-shoulder-press',
    name: 'Machine Shoulder Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-smith-machine-shoulder-press',
    name: 'Smith Machine Shoulder Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-push-press',
    name: 'Push Press',
    muscleGroup: 'shoulders',
    muscles: ['front-delts', 'side-delts'],
  },
  {
    id: 'seed-front-raise',
    name: 'Front Raise',
    muscleGroup: 'shoulders',
    muscles: ['front-delts'],
  },
  {
    id: 'seed-cable-front-raise',
    name: 'Cable Front Raise',
    muscleGroup: 'shoulders',
    muscles: ['front-delts'],
  },
  {
    id: 'seed-cable-lateral-raise',
    name: 'Cable Lateral Raise',
    muscleGroup: 'shoulders',
    muscles: ['side-delts'],
  },
  {
    id: 'seed-machine-lateral-raise',
    name: 'Machine Lateral Raise',
    muscleGroup: 'shoulders',
    muscles: ['side-delts'],
  },
  {
    id: 'seed-upright-row',
    name: 'Upright Row',
    muscleGroup: 'shoulders',
    muscles: ['side-delts', 'traps'],
  },
  {
    id: 'seed-rear-delt-fly',
    name: 'Rear Delt Fly',
    muscleGroup: 'shoulders',
    muscles: ['rear-delts'],
  },
  {
    id: 'seed-reverse-pec-deck',
    name: 'Reverse Pec Deck',
    muscleGroup: 'shoulders',
    muscles: ['rear-delts'],
  },
  {
    id: 'seed-cable-rear-delt-fly',
    name: 'Cable Rear Delt Fly',
    muscleGroup: 'shoulders',
    muscles: ['rear-delts'],
  },
  {
    id: 'seed-barbell-curl',
    name: 'Barbell Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-hammer-curl',
    name: 'Hammer Curl',
    muscleGroup: 'arms',
    muscles: ['biceps', 'forearms'],
  },
  {
    id: 'seed-tricep-pushdown',
    name: 'Tricep Pushdown',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-skull-crusher',
    name: 'Skull Crusher',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-dumbbell-curl',
    name: 'Dumbbell Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-ez-bar-curl',
    name: 'EZ-Bar Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-preacher-curl',
    name: 'Preacher Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-machine-bicep-curl',
    name: 'Machine Bicep Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-incline-dumbbell-curl',
    name: 'Incline Dumbbell Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-concentration-curl',
    name: 'Concentration Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-cable-curl',
    name: 'Cable Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-spider-curl',
    name: 'Spider Curl',
    muscleGroup: 'arms',
    muscles: ['biceps'],
  },
  {
    id: 'seed-rope-hammer-curl',
    name: 'Rope Hammer Curl',
    muscleGroup: 'arms',
    muscles: ['biceps', 'forearms'],
  },
  {
    id: 'seed-zottman-curl',
    name: 'Zottman Curl',
    muscleGroup: 'arms',
    muscles: ['biceps', 'forearms'],
  },
  {
    id: 'seed-reverse-curl',
    name: 'Reverse Curl',
    muscleGroup: 'arms',
    muscles: ['forearms'],
  },
  {
    id: 'seed-wrist-curl',
    name: 'Wrist Curl',
    muscleGroup: 'arms',
    muscles: ['forearms'],
  },
  {
    id: 'seed-reverse-wrist-curl',
    name: 'Reverse Wrist Curl',
    muscleGroup: 'arms',
    muscles: ['forearms'],
  },
  {
    id: 'seed-farmers-walk',
    name: "Farmer's Walk",
    muscleGroup: 'arms',
    muscles: ['forearms', 'traps'],
  },
  {
    id: 'seed-rope-pushdown',
    name: 'Rope Pushdown',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-overhead-tricep-extension',
    name: 'Overhead Tricep Extension',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-cable-overhead-tricep-extension',
    name: 'Cable Overhead Tricep Extension',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-tricep-kickback',
    name: 'Tricep Kickback',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-close-grip-bench-press',
    name: 'Close-Grip Bench Press',
    muscleGroup: 'arms',
    muscles: ['triceps', 'mid-chest'],
  },
  {
    id: 'seed-tricep-dip',
    name: 'Tricep Dip',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-bench-dip',
    name: 'Bench Dip',
    muscleGroup: 'arms',
    muscles: ['triceps'],
  },
  {
    id: 'seed-diamond-push-up',
    name: 'Diamond Push-up',
    muscleGroup: 'arms',
    muscles: ['triceps', 'mid-chest'],
  },
  {
    id: 'seed-squat',
    name: 'Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'legs',
    muscles: ['hamstrings', 'glutes'],
  },
  {
    id: 'seed-leg-press',
    name: 'Leg Press',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-lunges',
    name: 'Lunges',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-leg-curl',
    name: 'Leg Curl',
    muscleGroup: 'legs',
    muscles: ['hamstrings'],
  },
  {
    id: 'seed-calf-raise',
    name: 'Calf Raise',
    muscleGroup: 'legs',
    muscles: ['calves'],
  },
  {
    id: 'seed-front-squat',
    name: 'Front Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-goblet-squat',
    name: 'Goblet Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-hack-squat',
    name: 'Hack Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-smith-machine-squat',
    name: 'Smith Machine Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-bodyweight-squat',
    name: 'Bodyweight Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-walking-lunge',
    name: 'Walking Lunge',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-reverse-lunge',
    name: 'Reverse Lunge',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-step-up',
    name: 'Step-up',
    muscleGroup: 'legs',
    muscles: ['quads', 'glutes'],
  },
  {
    id: 'seed-leg-extension',
    name: 'Leg Extension',
    muscleGroup: 'legs',
    muscles: ['quads'],
  },
  {
    id: 'seed-seated-leg-curl',
    name: 'Seated Leg Curl',
    muscleGroup: 'legs',
    muscles: ['hamstrings'],
  },
  {
    id: 'seed-stiff-leg-deadlift',
    name: 'Stiff-Leg Deadlift',
    muscleGroup: 'legs',
    muscles: ['hamstrings', 'glutes'],
  },
  {
    id: 'seed-glute-ham-raise',
    name: 'Glute-Ham Raise',
    muscleGroup: 'legs',
    muscles: ['hamstrings', 'glutes'],
  },
  {
    id: 'seed-kettlebell-swing',
    name: 'Kettlebell Swing',
    muscleGroup: 'legs',
    muscles: ['glutes', 'hamstrings'],
  },
  {
    id: 'seed-hip-thrust',
    name: 'Hip Thrust',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  },
  {
    id: 'seed-glute-bridge',
    name: 'Glute Bridge',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  },
  {
    id: 'seed-cable-glute-kickback',
    name: 'Cable Glute Kickback',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  },
  {
    id: 'seed-cable-pull-through',
    name: 'Cable Pull-Through',
    muscleGroup: 'legs',
    muscles: ['glutes', 'hamstrings'],
  },
  {
    id: 'seed-hip-abduction',
    name: 'Hip Abduction',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  },
  {
    id: 'seed-seated-calf-raise',
    name: 'Seated Calf Raise',
    muscleGroup: 'legs',
    muscles: ['calves'],
  },
  {
    id: 'seed-leg-press-calf-raise',
    name: 'Leg Press Calf Raise',
    muscleGroup: 'legs',
    muscles: ['calves'],
  },
  {
    id: 'seed-plank',
    name: 'Plank',
    muscleGroup: 'core',
    muscles: ['abs', 'obliques'],
  },
  {
    id: 'seed-hanging-leg-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-crunch',
    name: 'Crunch',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-sit-up',
    name: 'Sit-up',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-decline-crunch',
    name: 'Decline Crunch',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-cable-crunch',
    name: 'Cable Crunch',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-machine-crunch',
    name: 'Machine Crunch',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-reverse-crunch',
    name: 'Reverse Crunch',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-lying-leg-raise',
    name: 'Lying Leg Raise',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-captains-chair-knee-raise',
    name: "Captain's Chair Knee Raise",
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-bicycle-crunch',
    name: 'Bicycle Crunch',
    muscleGroup: 'core',
    muscles: ['abs', 'obliques'],
  },
  {
    id: 'seed-ab-wheel-rollout',
    name: 'Ab Wheel Rollout',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-dead-bug',
    name: 'Dead Bug',
    muscleGroup: 'core',
    muscles: ['abs'],
  },
  {
    id: 'seed-russian-twist',
    name: 'Russian Twist',
    muscleGroup: 'core',
    muscles: ['obliques'],
  },
  {
    id: 'seed-side-plank',
    name: 'Side Plank',
    muscleGroup: 'core',
    muscles: ['obliques'],
  },
  {
    id: 'seed-dumbbell-side-bend',
    name: 'Dumbbell Side Bend',
    muscleGroup: 'core',
    muscles: ['obliques'],
  },
  {
    id: 'seed-cable-woodchop',
    name: 'Cable Woodchop',
    muscleGroup: 'core',
    muscles: ['obliques'],
  },
  {
    id: 'seed-pallof-press',
    name: 'Pallof Press',
    muscleGroup: 'core',
    muscles: ['obliques', 'abs'],
  },
]

const SEED_MUSCLES = new Map(SEED.map((item) => [item.id, item.muscles]))

export function seedExercises(): Exercise[] {
  return SEED.map(({ id, name, muscleGroup }) => ({
    id,
    name,
    muscleGroup,
    createdAt: SEED_CREATED_AT,
  }))
}

/**
 * Built-in exercises added to the app after this list was saved.
 * Skips names already in use, so a custom exercise is never duplicated.
 */
export function missingSeedExercises(saved: readonly Exercise[]): Exercise[] {
  const ids = new Set(saved.map((item) => item.id))
  const names = new Set(saved.map((item) => item.name.trim().toLowerCase()))
  return seedExercises().filter(
    (item) => !ids.has(item.id) && !names.has(item.name.toLowerCase()),
  )
}

/**
 * Built-in exercises a custom exercise can move to. Includes one hidden by this custom exercise's
 * own name, but not one hidden by another custom exercise, as that would leave two with one name.
 */
export function moveTargets(customId: string, saved: readonly Exercise[]): Exercise[] {
  const others = saved.filter((item) => item.id !== customId)
  return [...others.filter((item) => !isCustomExercise(item)), ...missingSeedExercises(others)]
}

export function isCustomExercise(exercise: Pick<Exercise, 'id'>): boolean {
  return !SEED_MUSCLES.has(exercise.id)
}

/**
 * Built-in muscles are looked up rather than stored, so exercises saved before muscles were mapped work too.
 * Custom exercises without picked muscles count for every muscle in their group.
 */
export function targetMuscles(exercise: Pick<Exercise, 'id' | 'muscleGroup' | 'muscles'>): readonly Muscle[] {
  return (
    SEED_MUSCLES.get(exercise.id) ?? exercise.muscles ?? MUSCLES_BY_GROUP[exercise.muscleGroup]
  )
}
