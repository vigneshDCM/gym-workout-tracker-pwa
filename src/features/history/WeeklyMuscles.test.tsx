import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { WeeklyMuscles } from './WeeklyMuscles'

it('fills only the muscles trained in the selected week', () => {
  const props = {
    exercises: [
      { id: 'bench', name: 'Bench', muscleGroup: 'chest' as const, createdAt: '' },
    ],
    sets: [
      {
        id: 's1',
        exerciseId: 'bench',
        date: '2026-12-29',
        setNumber: 1,
        reps: 8,
        weightKg: 40,
        createdAt: '',
      },
    ],
    today: '2026-12-31',
  }
  const { container, rerender } = render(<WeeklyMuscles {...props} selectedDate="2026-12-31" />)
  const filled = () =>
    new Set(
      [...container.querySelectorAll('path.fill-lime-400')].map((path) =>
        path.getAttribute('data-muscle'),
      ),
    )

  expect(filled()).toEqual(new Set(['chest']))
  expect(screen.getByRole('img', { name: /targeted muscles: chest/ })).toBeInTheDocument()

  rerender(<WeeklyMuscles {...props} selectedDate="2026-12-20" />)
  expect(filled().size).toBe(0)
})
