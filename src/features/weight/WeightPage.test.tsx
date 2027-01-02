import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { WeightEntryPage } from './WeightEntryPage'
import { WeightGoalPage } from './WeightGoalPage'
import { WeightPage } from './WeightPage'

beforeEach(() => {
  resetGymRepositoryForTests(createMemoryStore())
  render(
    <GymProvider>
      <MemoryRouter initialEntries={['/weight']}>
        <Routes>
          <Route path="/weight" element={<WeightPage />} />
          <Route path="/weight/goal" element={<WeightGoalPage />} />
          <Route path="/weight/log" element={<WeightEntryPage />} />
          <Route path="/weight/log/:entryId" element={<WeightEntryPage />} />
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )
})

const body = () => getGymRepository().getSnapshot().body
const click = (role: string, name: string | RegExp) =>
  fireEvent.click(screen.getByRole(role, { name }))
const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

function logWeight(value: string) {
  click('link', 'Log weight')
  type(/^Weight in kg/, value)
  click('button', 'Save')
}

function fillGoal(goalKg: string) {
  click('link', 'Set a goal weight')
  type(/^Goal weight/, goalKg)
  type(/^Height/, '175')
  type(/^Birth year/, '1990')
}

it('logs a weight with a comma, then edits and deletes it', () => {
  logWeight('80,4')
  expect(body().weights).toMatchObject([{ weightKg: 80.4 }])
  click('link', /80\.4 kg/)
  type(/^Body fat/, '24')
  click('button', 'Save changes')
  click('link', /80\.4 kg · 24% fat/)
  click('button', 'Delete')
  expect(body().weights).toHaveLength(1)
  click('button', 'Confirm delete')
  expect(body().weights).toEqual([])
})

it('shows a goal date and the weekly weight, body fat and fat lost', () => {
  logWeight('80')
  fillGoal('75')
  click('button', 'Save goal')
  expect(screen.getByRole('alert')).toHaveTextContent('Choose male or female')
  click('button', 'Male')
  click('button', 'Save goal')

  expect(screen.getByText(/Expected goal date, about 13 weeks away/)).toBeInTheDocument()
  const rows = within(screen.getByRole('table')).getAllByRole('row')
  expect(rows[1]).toHaveTextContent('79.6 kg')
  expect(rows[1]).toHaveTextContent('0.30 kg')
  expect(rows).toHaveLength(9)
  click('button', 'Show all 13 weeks')
  expect(screen.getAllByRole('row').at(-1)).toHaveTextContent('75.0 kg')

  const chart = screen.getByRole('slider', { name: 'Weight chart' })
  fireEvent.keyDown(chart, { key: 'End' })
  expect(chart).toHaveAttribute('aria-valuetext', expect.stringContaining('75.0 kg, forecast'))

  logWeight('75')
  expect(screen.getByText(/Goal reached/)).toBeInTheDocument()
})

it('refuses an underweight goal, and can remove a goal', () => {
  logWeight('80')
  fillGoal('50')
  click('button', 'Female')
  click('button', 'Save goal')
  expect(screen.getByRole('alert')).toHaveTextContent('underweight')
  expect(body().goal).toBeNull()

  type(/^Goal weight/, '68')
  click('button', 'Save goal')
  click('link', 'Edit goal')
  click('button', 'Remove goal')
  click('button', 'Confirm remove goal')
  expect(body().goal).toBeNull()
  expect(screen.getByRole('link', { name: 'Set a goal weight' })).toBeInTheDocument()
})

it('plans a gain without body fat columns', () => {
  logWeight('60')
  fillGoal('63')
  click('button', 'Male')
  click('button', 'Save goal')
  expect(screen.queryByText('Fat lost')).not.toBeInTheDocument()
  expect(screen.getAllByRole('row').length).toBeGreaterThan(2)
})
