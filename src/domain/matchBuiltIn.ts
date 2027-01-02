import type { Exercise } from '../data/types'

const ALIASES: Record<string, string> = {
  db: 'dumbbell',
  bb: 'barbell',
  kb: 'kettlebell',
  rdl: 'romanian deadlift',
  ohp: 'overhead press',
  flye: 'fly',
  flies: 'fly',
  bicep: 'biceps',
  tricep: 'triceps',
}

const MIN_SCORE = 0.66

/** Words of a name with spelling differences removed: "DB Push ups" and "Dumbbell Push-up" match. */
function nameWords(name: string): Set<string> {
  const words = name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\b(push|pull|chin|sit|step) (ups?|downs?|overs?)\b/g, '$1$2')
    .replace(/\bdead lift/g, 'deadlift')
    .split(' ')
    .filter(Boolean)
    .map((word) => (word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word))
    .flatMap((word) => (ALIASES[word] ?? word).split(' '))
  return new Set(words)
}

/** Closest built-in exercise in the same muscle group, or null when nothing is close. */
export function suggestBuiltIn(
  custom: Pick<Exercise, 'name' | 'muscleGroup'>,
  builtIns: readonly Exercise[],
): Exercise | null {
  const exact = builtIns.find(
    (item) => item.name.toLowerCase() === custom.name.trim().toLowerCase(),
  )
  if (exact) return exact

  const wanted = nameWords(custom.name)
  let best: Exercise | null = null
  let bestScore = 0
  for (const item of builtIns) {
    if (item.muscleGroup !== custom.muscleGroup) continue
    const words = nameWords(item.name)
    const shared = [...wanted].filter((word) => words.has(word)).length
    const score = (2 * shared) / (wanted.size + words.size)
    if (score >= MIN_SCORE && score > bestScore) {
      best = item
      bestScore = score
    }
  }
  return best
}
