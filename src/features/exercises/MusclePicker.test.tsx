import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { EditExercisePage } from './EditExercisePage'
import { ExercisePickerPage } from './ExercisePickerPage'

beforeEach(() => {
  resetGymRepositoryForTests(createMemoryStore())
})

function renderAt(path: string) {
  render(
    <GymProvider>
      <MemoryRouter initialEntries={['/', path]}>
        <Routes>
          <Route path="/" element={<p>Home</p>} />
          <Route path="/exercises" element={<ExercisePickerPage />} />
          <Route path="/exercises/:exerciseId/edit" element={<EditExercisePage />} />
          <Route path="/log/:exerciseId" element={<p>Log page</p>} />
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )
}

const find = (name: string) =>
  getGymRepository().getSnapshot().exercises.find((item) => item.name === name)

it('saves picked muscles on a new exercise and clears them when the group changes', () => {
  renderAt('/exercises')
  fireEvent.change(screen.getByPlaceholderText('Exercise name'), { target: { value: 'My Hip Move' } })
  fireEvent.click(screen.getByRole('button', { name: 'Lats' }))
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'legs' } })
  fireEvent.click(screen.getByRole('button', { name: 'Glutes' }))
  fireEvent.click(screen.getByRole('button', { name: 'Add and log' }))

  expect(screen.getByText('Log page')).toBeInTheDocument()
  expect(find('My Hip Move')?.muscles).toEqual(['glutes'])
})

it('edits the picked muscles of an existing exercise', () => {
  const added = getGymRepository().addExercise({
    name: 'My Hip Move',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  })
  if (!added.ok) throw new Error('setup failed')

  renderAt(`/exercises/${added.value.id}/edit`)
  expect(screen.getByRole('button', { name: 'Glutes' })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Glutes' }))
  fireEvent.click(screen.getByRole('button', { name: 'Hamstrings' }))
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

  expect(find('My Hip Move')?.muscles).toEqual(['hamstrings'])
})
