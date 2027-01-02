import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { MoveExercisesPage } from './MoveExercisesPage'

it('moves a custom exercise to the suggested built-in only after confirming', () => {
  const repo = resetGymRepositoryForTests(createMemoryStore())
  const added = repo.addExercise({ name: 'DB Row', muscleGroup: 'back' })
  if (!added.ok) throw new Error('setup failed')
  repo.addSet({
    exerciseId: added.value.id,
    date: '2026-12-30',
    setNumber: 1,
    reps: 8,
    weightKg: 20,
  })

  render(
    <GymProvider>
      <MemoryRouter>
        <MoveExercisesPage />
      </MemoryRouter>
    </GymProvider>,
  )
  expect(screen.getByLabelText('Move to (suggested)')).toHaveValue('seed-dumbbell-row')
  fireEvent.click(screen.getByRole('button', { name: 'Move' }))
  expect(repo.getSnapshot().sets[0]?.exerciseId).toBe(added.value.id)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm move' }))

  expect(repo.getSnapshot().sets[0]?.exerciseId).toBe('seed-dumbbell-row')
  expect(screen.getByRole('status')).toHaveTextContent('DB Row: 1 set moved to Dumbbell Row.')
  expect(screen.getByText('You have no custom exercises left to move.')).toBeInTheDocument()
})

it('previews the chosen built-in exercise before moving', () => {
  const repo = resetGymRepositoryForTests(createMemoryStore())
  const added = repo.addExercise({ name: 'DB Row', muscleGroup: 'back' })
  if (!added.ok) throw new Error('setup failed')

  render(
    <GymProvider>
      <MemoryRouter>
        <MoveExercisesPage />
      </MemoryRouter>
    </GymProvider>,
  )
  const select = screen.getByLabelText('Move to (suggested)')
  expect(screen.getByRole('region', { name: 'Preview of Dumbbell Row' })).toBeInTheDocument()

  fireEvent.change(select, { target: { value: 'seed-goblet-squat' } })
  expect(screen.getByRole('region', { name: 'Preview of Goblet Squat' })).toBeInTheDocument()
  expect(screen.getByRole('img')).toHaveAttribute('src', '/exercise-art/goblet-squat.webp')

  fireEvent.change(select, { target: { value: '' } })
  expect(screen.queryByRole('region')).not.toBeInTheDocument()
  expect(repo.getSnapshot().exercises.some((item) => item.id === added.value.id)).toBe(true)
})
