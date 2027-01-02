import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { ExerciseDetailPage } from './ExerciseDetailPage'
import { ExercisePickerPage } from './ExercisePickerPage'

beforeEach(() => {
  resetGymRepositoryForTests(createMemoryStore())
})

function renderAt(path: string) {
  render(
    <GymProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/exercises" element={<ExercisePickerPage />} />
          <Route path="/exercises/:exerciseId" element={<ExerciseDetailPage />} />
          <Route path="/log/:exerciseId" element={<p>Log page</p>} />
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )
}

it('opens details from the picker drawing and goes on to logging', () => {
  renderAt('/exercises')
  fireEvent.click(screen.getByRole('link', { name: 'Hip Thrust details' }))

  expect(screen.getByRole('heading', { name: 'Hip Thrust' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: /^Hip Thrust/ })).toHaveAttribute(
    'src',
    '/exercise-art/hip-thrust.webp',
  )
  expect(screen.getAllByRole('listitem').length).toBeGreaterThan(1)
  expect(screen.getByRole('img', { name: /targeted muscles: Glutes/ })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Log sets' }))
  expect(screen.getByText('Log page')).toBeInTheDocument()
})

it('shows muscles without a drawing for a custom exercise', () => {
  const added = getGymRepository().addExercise({
    name: 'My Hip Move',
    muscleGroup: 'legs',
    muscles: ['glutes'],
  })
  if (!added.ok) throw new Error('setup failed')

  renderAt(`/exercises/${added.value.id}`)
  expect(screen.getByText(/do not have a drawing/)).toBeInTheDocument()
  expect(screen.getByRole('img', { name: /targeted muscles: Glutes/ })).toBeInTheDocument()
})
