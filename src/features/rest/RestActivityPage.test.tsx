import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { HistoryPage } from '../history/HistoryPage'
import { TodayPage } from '../today/TodayPage'
import { RestActivityPage } from './RestActivityPage'

beforeEach(() => {
  resetGymRepositoryForTests(createMemoryStore())
})

function renderAt(path = '/') {
  render(
    <GymProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/rest/:kind" element={<RestActivityPage />} />
          <Route path="/rest/:kind/:activityId" element={<RestActivityPage />} />
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )
}

const activities = () => getGymRepository().getSnapshot().activities

it('logs a walk from Today, then edits and deletes it', () => {
  renderAt()
  fireEvent.click(screen.getByRole('link', { name: 'Log walk' }))
  fireEvent.click(screen.getByRole('button', { name: '45 minutes' }))
  fireEvent.change(screen.getByLabelText(/Distance/), { target: { value: '3,2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  fireEvent.click(screen.getByText('45 min · 3.2 km'))
  fireEvent.change(screen.getByLabelText('Minutes'), { target: { value: '50' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(activities()).toHaveLength(1)

  fireEvent.click(screen.getByText('50 min · 3.2 km'))
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
  expect(activities()).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
  expect(activities()).toEqual([])
  expect(screen.getByRole('link', { name: 'Log walk' })).toBeInTheDocument()
})

it('logs the stretches that were done', () => {
  renderAt()
  fireEvent.click(screen.getByRole('link', { name: 'Log stretching' }))
  fireEvent.click(screen.getByRole('button', { name: /^Calves/ }))
  fireEvent.click(screen.getByRole('button', { name: /^Quads/ }))
  fireEvent.click(screen.getByRole('button', { name: /^Calves/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(screen.getByText('10 min · Quads')).toBeInTheDocument()
  expect(activities()[0]?.stretches).toEqual(['quads'])
})

it.each(['', '0', '12.5', 'abc'])('does not save "%s" minutes', (value) => {
  renderAt('/rest/walk')
  fireEvent.change(screen.getByLabelText('Minutes'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(activities()).toEqual([])
})

it('shows rest activity in History without counting it as attendance', () => {
  renderAt('/rest/walk')
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  document.body.innerHTML = ''
  renderAt('/history')
  const day = screen.getByRole('button', { name: /walking or stretching/ })
  expect(day).not.toHaveAccessibleName(/attended/)
  expect(screen.getByText('Total days').previousSibling).toHaveTextContent('0')
  expect(screen.getAllByText('30 min')).toHaveLength(2)
})
