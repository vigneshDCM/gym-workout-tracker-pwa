import { MUSCLES, MUSCLES_BY_GROUP, type Muscle, type MuscleGroup } from '../../data/types'
import { muscleGroupLabel, muscleLabel } from '../../shared/lib/format'

interface MusclePickerProps {
  group: MuscleGroup
  selected: readonly Muscle[]
  onChange: (muscles: Muscle[]) => void
}

/** The chosen group's muscles come first; the rest stay available for compound lifts. */
export function MusclePicker({ group, selected, onChange }: MusclePickerProps) {
  const inGroup: readonly Muscle[] = MUSCLES_BY_GROUP[group]
  const ordered = [...inGroup, ...MUSCLES.filter((muscle) => !inGroup.includes(muscle))]

  function toggle(muscle: Muscle) {
    onChange(
      selected.includes(muscle)
        ? selected.filter((item) => item !== muscle)
        : [...selected, muscle],
    )
  }

  return (
    <fieldset className="mt-4">
      <legend className="text-sm text-zinc-400">Muscles targeted</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {ordered.map((muscle) => {
          const active = selected.includes(muscle)
          return (
            <button
              key={muscle}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(muscle)}
              className={`min-h-11 rounded-full px-4 text-sm ${
                active ? 'bg-lime-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
              }`}
            >
              {muscleLabel(muscle)}
            </button>
          )
        })}
      </div>
      {selected.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-400">
          None picked, so all {muscleGroupLabel(group).toLowerCase()} muscles will count.
        </p>
      ) : null}
    </fieldset>
  )
}
