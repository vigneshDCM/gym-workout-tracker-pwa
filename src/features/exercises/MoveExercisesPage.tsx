import { useMemo, useState } from 'react'
import { isCustomExercise, moveTargets } from '../../data/seed'
import { MUSCLE_GROUPS, type Exercise } from '../../data/types'
import { suggestBuiltIn } from '../../domain/matchBuiltIn'
import { BackButton } from '../../shared/components/BackButton'
import { useGym } from '../../shared/hooks/gymContext'
import { muscleGroupLabel } from '../../shared/lib/format'
import { MovePreview } from './MovePreview'

const setCountLabel = (count: number) => `${count} ${count === 1 ? 'set' : 'sets'}`

export function MoveExercisesPage() {
  const { exercises } = useGym()
  const [status, setStatus] = useState<string | null>(null)
  const customs = exercises
    .filter(isCustomExercise)
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton to="/exercises" />
        <h1 className="text-2xl font-semibold">Move to built-in</h1>
      </div>
      <p className="mt-3 px-1 text-sm text-zinc-400">
        Your logged sets move to the built-in exercise you choose, and the custom one is removed.
      </p>

      {status ? (
        <p role="status" className="mt-4 px-1 text-sm text-lime-300">
          {status}
        </p>
      ) : null}

      {customs.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {customs.map((custom) => (
            <MoveRow key={custom.id} custom={custom} onMoved={setStatus} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-3xl bg-zinc-900 px-4 py-6 text-zinc-400">
          You have no custom exercises left to move.
        </p>
      )}
    </div>
  )
}

function MoveRow({ custom, onMoved }: { custom: Exercise; onMoved: (status: string) => void }) {
  const gym = useGym()
  const targets = useMemo(
    () =>
      moveTargets(custom.id, gym.exercises).sort((a, b) => a.name.localeCompare(b.name)),
    [custom.id, gym.exercises],
  )
  const suggestion = useMemo(() => suggestBuiltIn(custom, targets), [custom, targets])
  const [picked, setPicked] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)

  const targetId = picked ?? suggestion?.id ?? ''
  const target = targets.find((item) => item.id === targetId)
  const setCount = gym.sets.filter((set) => set.exerciseId === custom.id).length

  function move() {
    if (!target) return
    const result = gym.moveToBuiltIn(custom.id, target.id)
    if (result.ok) onMoved(`${custom.name}: ${setCountLabel(setCount)} moved to ${target.name}.`)
    else setConfirming(false)
  }

  return (
    <li className="rounded-3xl bg-zinc-900 p-4">
      <h2 className="font-medium">{custom.name}</h2>
      <p className="text-sm text-zinc-400">
        {muscleGroupLabel(custom.muscleGroup)} · {setCountLabel(setCount)} logged
      </p>

      <label className="mt-3 block text-sm text-zinc-400" htmlFor={`move-${custom.id}`}>
        {suggestion && targetId === suggestion.id ? 'Move to (suggested)' : 'Move to'}
      </label>
      <select
        id={`move-${custom.id}`}
        value={targetId}
        onChange={(event) => {
          setPicked(event.target.value)
          setConfirming(false)
        }}
        className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 outline-none ring-1 ring-zinc-700"
        style={{ fontSize: 16 }}
      >
        <option value="">Choose an exercise</option>
        {MUSCLE_GROUPS.map((group) => (
          <optgroup key={group} label={muscleGroupLabel(group)}>
            {targets
              .filter((item) => item.muscleGroup === group)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>

      {target ? <MovePreview exercise={target} /> : null}

      {confirming && target ? (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-amber-200">
            Move {setCountLabel(setCount)} to {target.name} and remove {custom.name}? This cannot be
            undone.
          </p>
          <button
            type="button"
            onClick={move}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
          >
            Confirm move
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-800"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!target}
          onClick={() => setConfirming(true)}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-800 font-medium disabled:opacity-40"
        >
          Move
        </button>
      )}
    </li>
  )
}
