import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../data/repository'
import { createMemoryStore } from '../data/storage'
import { AppRouter } from './router'

vi.mock('./pwa', () => ({
  applyAppUpdate: vi.fn(),
  isStandaloneDisplay: () => true,
  subscribeToUpdates: () => () => {},
}))

beforeEach(() => {
  resetGymRepositoryForTests(createMemoryStore())
  window.scrollTo = vi.fn() as typeof window.scrollTo
  window.history.replaceState(null, '', '/')
})

const clickLink = (name: string | RegExp) => fireEvent.click(screen.getByRole('link', { name }))
const clickButton = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const search = () => screen.getByPlaceholderText('Search exercises')

it('returns to the same filter, search and scroll position, and starts fresh next time', async () => {
  render(<AppRouter />)
  clickLink(/add exercise/i)
  clickButton('Chest')
  fireEvent.change(search(), { target: { value: 'bench' } })
  const main = screen.getByRole('main')
  main.scrollTop = 250
  fireEvent.scroll(main)

  clickLink(/^Bench Press(?! details)/)
  expect(screen.getByRole('main').scrollTop).toBe(0)
  clickButton('Back')

  expect(await screen.findByDisplayValue('bench')).toBe(search())
  expect(screen.getByRole('button', { name: 'Chest' })).toHaveClass('bg-lime-400')
  expect(screen.getByRole('main').scrollTop).toBe(250)

  clickLink('Back')
  await screen.findByRole('heading', { name: 'Today' })
  clickLink(/add exercise/i)
  expect(search()).toHaveValue('')
  expect(screen.getByRole('button', { name: 'All' })).toHaveClass('bg-lime-400')
})

it('returns to the chosen day in History, also after tapping the current tab', async () => {
  const exercise = getGymRepository().getSnapshot().exercises[0]!
  getGymRepository().addSet({
    exerciseId: exercise.id,
    date: '2020-01-15',
    setNumber: 1,
    reps: 8,
    weightKg: 40,
  })
  render(<AppRouter />)
  clickLink('History')
  clickButton('Previous month')
  const day = screen.getAllByRole('button', { name: /-10$/ })[0]!.getAttribute('aria-label')!
  clickButton(day)
  clickLink('History')

  clickLink(exercise.name)
  clickLink('Back')

  expect(await screen.findByRole('button', { name: day })).toHaveAttribute('aria-pressed', 'true')
})
