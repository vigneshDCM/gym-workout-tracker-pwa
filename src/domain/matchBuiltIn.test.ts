import { expect, it } from 'vitest'
import { seedExercises } from '../data/seed'
import type { MuscleGroup } from '../data/types'
import { suggestBuiltIn } from './matchBuiltIn'

const suggest = (name: string, muscleGroup: MuscleGroup) =>
  suggestBuiltIn({ name, muscleGroup }, seedExercises())?.name ?? null

it.each([
  ['goblet squats', 'legs', 'Goblet Squat'],
  ['DB Row', 'back', 'Dumbbell Row'],
  ['Push ups', 'chest', 'Push-up'],
  ['Triceps pushdown', 'arms', 'Tricep Pushdown'],
  ['RDL', 'legs', 'Romanian Deadlift'],
  ['Leg extensions', 'legs', 'Leg Extension'],
  ['Farmers walk', 'arms', "Farmer's Walk"],
] as const)('suggests a built-in for %s', (name, group, expected) => {
  expect(suggest(name, group)).toBe(expected)
})

it('matches an identical name even when the muscle group differs', () => {
  expect(suggest('deadlift', 'legs')).toBe('Deadlift')
})

it('suggests nothing when no name is close', () => {
  expect(suggest('My Hip Move', 'legs')).toBeNull()
  expect(suggest('Cable thing', 'chest')).toBeNull()
})
