import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PACES, SEXES, type Pace, type Sex } from '../../data/types'
import { latestWeight } from '../../domain/bodyWeight'
import { BackButton } from '../../shared/components/BackButton'
import { useGym } from '../../shared/hooks/gymContext'
import { formatKg, parseDecimal } from '../../shared/lib/format'
import { NumberField } from './NumberField'

const SEX_LABEL: Record<Sex, string> = { male: 'Male', female: 'Female' }

const PACE_LABEL: Record<Pace, { name: string; hint: string }> = {
  easy: { name: 'Easy', hint: 'Small changes to food. Easiest to keep up.' },
  steady: { name: 'Steady', hint: 'A good balance for most people.' },
  fast: { name: 'Fast', hint: 'Needs strict eating. Harder to keep muscle.' },
}

export function WeightGoalPage() {
  const gym = useGym()
  const navigate = useNavigate()
  const { goal, weights } = gym.body
  const latest = latestWeight(weights)
  const [goalKg, setGoalKg] = useState(goal?.goalKg.toString() ?? '')
  const [heightCm, setHeightCm] = useState(goal?.heightCm.toString() ?? '')
  const [birthYear, setBirthYear] = useState(goal?.birthYear.toString() ?? '')
  const [sex, setSex] = useState<Sex | null>(goal?.sex ?? null)
  const [pace, setPace] = useState<Pace>(goal?.pace ?? 'steady')
  const [problem, setProblem] = useState<string | null>(null)
  const [confirmRemove, setConfirmRemove] = useState(false)

  if (!latest) return <Navigate to="/weight" replace />

  function save() {
    if (!sex) {
      setProblem('Choose male or female. The body fat formula needs it.')
      return
    }
    const result = gym.saveWeightGoal({
      goalKg: parseDecimal(goalKg),
      heightCm: parseDecimal(heightCm),
      birthYear: parseDecimal(birthYear),
      sex,
      pace,
    })
    if (result.ok) {
      navigate(-1)
      return
    }
    setProblem(result.error.message)
    if (result.error.kind === 'validation') gym.clearSaveError()
  }

  function remove() {
    if (gym.removeWeightGoal().ok) navigate(-1)
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton onClick={() => navigate(-1)} />
        <div className="pl-1">
          <h1 className="text-xl font-semibold">Weight goal</h1>
          <p className="text-sm text-zinc-400">You are at {formatKg(latest.weightKg)} now</p>
        </div>
      </div>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <NumberField
          id="goal-kg"
          label="Goal weight in kg"
          value={goalKg}
          onChange={setGoalKg}
        />
      </section>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">About you</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Used to estimate body fat and check the goal is healthy. Stays on this phone.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <NumberField
            id="goal-height"
            label="Height in cm"
            value={heightCm}
            onChange={setHeightCm}
          />
          <NumberField
            id="goal-birth-year"
            label="Birth year"
            value={birthYear}
            onChange={setBirthYear}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Sex">
          {SEXES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={sex === value}
              onClick={() => setSex(value)}
              className={`h-12 rounded-full ${
                sex === value ? 'bg-lime-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
              }`}
            >
              {SEX_LABEL[value]}
            </button>
          ))}
        </div>
      </section>

      <section
        className="mt-4 rounded-3xl bg-zinc-900 p-4"
        role="group"
        aria-labelledby="goal-pace"
      >
        <h2 id="goal-pace" className="font-medium">
          Pace
        </h2>
        <div className="mt-3 space-y-2">
          {PACES.map((value) => {
            const active = pace === value
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setPace(value)}
                className={`block min-h-14 w-full rounded-2xl px-4 py-2 text-left ${
                  active ? 'bg-lime-400/15' : 'bg-zinc-950'
                }`}
              >
                <span className={`block font-medium ${active ? 'text-lime-300' : ''}`}>
                  {PACE_LABEL[value].name}
                </span>
                <span className="block text-sm text-zinc-400">{PACE_LABEL[value].hint}</span>
              </button>
            )
          })}
        </div>
      </section>

      {problem ? (
        <p role="alert" className="mt-4 text-sm text-rose-200">
          {problem}
        </p>
      ) : null}
      <button
        type="button"
        onClick={save}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
      >
        Save goal
      </button>
      {goal ? (
        <button
          type="button"
          onClick={() => (confirmRemove ? remove() : setConfirmRemove(true))}
          className={`mt-3 flex h-12 w-full items-center justify-center rounded-2xl font-medium ${
            confirmRemove ? 'bg-rose-500 text-white' : 'bg-zinc-800 text-rose-300'
          }`}
        >
          {confirmRemove ? 'Confirm remove goal' : 'Remove goal'}
        </button>
      ) : null}
    </div>
  )
}
