import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { exerciseGuide } from './exerciseGuides'
import { seedExercises } from './seed'

it('has steps and a drawing for every built-in exercise', () => {
  const incomplete = seedExercises().filter(({ id }) => {
    const guide = exerciseGuide(id)
    return !guide || guide.steps.length < 2 || !existsSync(`public${guide.imageUrl}`)
  })
  expect(incomplete).toEqual([])
})

it('has no guide for custom exercises', () => {
  expect(exerciseGuide('custom-1')).toBeNull()
})
