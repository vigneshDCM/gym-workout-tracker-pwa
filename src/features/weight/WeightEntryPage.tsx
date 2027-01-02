import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { WeightEntry } from '../../data/types'
import { latestWeight } from '../../domain/bodyWeight'
import { localDateString } from '../../domain/dates'
import { BackButton } from '../../shared/components/BackButton'
import { useGym } from '../../shared/hooks/gymContext'
import { formatKg, parseDecimal } from '../../shared/lib/format'
import { NumberField } from './NumberField'

export function WeightEntryPage() {
  const { entryId } = useParams()
  const { body } = useGym()
  const existing = body.weights.find((item) => item.id === entryId)

  if (entryId && !existing) {
    return (
      <div className="p-4">
        <p>Weight entry not found.</p>
        <div className="mt-4">
          <BackButton to="/weight" />
        </div>
      </div>
    )
  }

  return <WeightEntryForm key={entryId ?? 'new'} existing={existing} />
}

function WeightEntryForm({ existing }: { existing: WeightEntry | undefined }) {
  const gym = useGym()
  const navigate = useNavigate()
  const today = localDateString()
  const [date, setDate] = useState(existing?.date ?? today)
  const [weight, setWeight] = useState(existing?.weightKg.toString() ?? '')
  const [bodyFat, setBodyFat] = useState(existing?.bodyFatPct?.toString() ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const replaced = gym.body.weights.find((item) => item.date === date && item.id !== existing?.id)
  const latest = latestWeight(gym.body.weights)

  function save() {
    const result = gym.saveWeight(
      {
        date,
        weightKg: Math.round(parseDecimal(weight) * 100) / 100,
        bodyFatPct: bodyFat.trim() === '' ? undefined : parseDecimal(bodyFat),
      },
      existing?.id,
    )
    if (result.ok) navigate(-1)
  }

  function remove() {
    if (existing && gym.deleteWeight(existing.id).ok) navigate(-1)
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton onClick={() => navigate(-1)} />
        <h1 className="pl-1 text-xl font-semibold">{existing ? 'Edit weight' : 'Log weight'}</h1>
      </div>

      <section className="mt-4 space-y-4 rounded-3xl bg-zinc-900 p-4">
        <NumberField
          id="weight-kg"
          label="Weight in kg"
          value={weight}
          placeholder={latest ? String(latest.weightKg) : ''}
          onChange={setWeight}
        />
        <NumberField
          id="weight-body-fat"
          label="Body fat % (optional, if you measured it)"
          value={bodyFat}
          onChange={setBodyFat}
        />
        <div>
          <label className="block text-sm text-zinc-400" htmlFor="weight-date">
            Date
          </label>
          <input
            id="weight-date"
            type="date"
            max={today}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-2 h-12 w-full min-w-0 appearance-none rounded-2xl bg-zinc-950 px-4 font-semibold outline-none ring-1 ring-zinc-700"
          />
        </div>
        {replaced ? (
          <p className="text-sm text-amber-200">
            Saving replaces the {formatKg(replaced.weightKg)} already logged on this date.
          </p>
        ) : null}
        <p className="text-sm text-zinc-400">
          Weigh yourself at the same time of day, ideally in the morning before eating.
        </p>
      </section>

      <button
        type="button"
        onClick={save}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
      >
        {existing ? 'Save changes' : 'Save'}
      </button>
      {existing ? (
        <button
          type="button"
          onClick={() => (confirmDelete ? remove() : setConfirmDelete(true))}
          className={`mt-3 flex h-12 w-full items-center justify-center rounded-2xl font-medium ${
            confirmDelete ? 'bg-rose-500 text-white' : 'bg-zinc-800 text-rose-300'
          }`}
        >
          {confirmDelete ? 'Confirm delete' : 'Delete'}
        </button>
      ) : null}
    </div>
  )
}
