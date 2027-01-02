import type { RestActivity, RestKind, Stretch } from '../data/types'
import type { WeekRange } from './weeklyMuscles'

export const STRETCH_GUIDE: Record<Stretch, { name: string; cue: string }> = {
  neck: { name: 'Neck', cue: 'Tilt your ear toward your shoulder.' },
  chest: { name: 'Chest', cue: 'Forearm on a door frame, turn your body away.' },
  shoulders: { name: 'Shoulders', cue: 'Pull one arm across your chest.' },
  triceps: { name: 'Triceps', cue: 'Hand behind your head, ease the elbow back.' },
  'upper-back': { name: 'Upper back', cue: 'Clasp your hands in front and round your back.' },
  'lower-back': { name: 'Lower back', cue: "Child's pose: sit back on your heels, arms forward." },
  'hip-flexors': { name: 'Hip flexors', cue: 'Half kneel and shift your hips forward.' },
  glutes: { name: 'Glutes', cue: 'On your back, ankle over knee, pull the leg in.' },
  hamstrings: { name: 'Hamstrings', cue: 'One leg straight, hinge forward from the hips.' },
  quads: { name: 'Quads', cue: 'Standing, pull your heel toward your glutes.' },
  'inner-thighs': { name: 'Inner thighs', cue: 'Sit with soles together, let your knees drop.' },
  calves: { name: 'Calves', cue: 'Hands on a wall, press your back heel down.' },
}

export function restKindLabel(kind: RestKind): string {
  return kind === 'walk' ? 'Walking' : 'Stretching'
}

export function activityDetails(activity: RestActivity): string {
  const parts = [`${activity.minutes} min`]
  if (activity.distanceKm !== undefined) parts.push(`${activity.distanceKm} km`)
  if (activity.stretches?.length) {
    parts.push(activity.stretches.map((stretch) => STRETCH_GUIDE[stretch].name).join(', '))
  }
  return parts.join(' · ')
}

export function activitiesOnDate(activities: RestActivity[], date: string): RestActivity[] {
  return activities
    .filter((item) => item.date === date)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

/** The most recently logged activity of a kind, used to suggest the next duration. */
export function latestActivity(activities: RestActivity[], kind: RestKind): RestActivity | null {
  return (
    activities
      .filter((item) => item.kind === kind)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
  )
}

export interface WeeklyActivityTotals {
  walkMinutes: number
  walkKm: number
  stretchMinutes: number
}

export function weeklyActivityTotals(
  activities: RestActivity[],
  week: WeekRange,
): WeeklyActivityTotals {
  const totals: WeeklyActivityTotals = { walkMinutes: 0, walkKm: 0, stretchMinutes: 0 }
  for (const item of activities) {
    if (item.date < week.start || item.date > week.end) continue
    if (item.kind === 'walk') {
      totals.walkMinutes += item.minutes
      totals.walkKm += item.distanceKm ?? 0
    } else {
      totals.stretchMinutes += item.minutes
    }
  }
  totals.walkKm = Math.round(totals.walkKm * 100) / 100
  return totals
}
