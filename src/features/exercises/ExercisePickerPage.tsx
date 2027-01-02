import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isCustomExercise } from '../../data/seed'
import { MUSCLE_GROUPS, type Muscle, type MuscleGroup } from '../../data/types'
import { useGym } from '../../shared/hooks/gymContext'
import { usePageState, useScrollMemory } from '../../shared/hooks/pageMemory'
import { BackButton } from '../../shared/components/BackButton'
import { muscleGroupLabel } from '../../shared/lib/format'
import { ExerciseThumb } from './ExerciseThumb'
import { MusclePicker } from './MusclePicker'

export function ExercisePickerPage() {
  const gym = useGym()
  const navigate = useNavigate()
  const [query, setQuery] = usePageState('query', '')
  const [group, setGroup] = usePageState<MuscleGroup | 'all'>('group', 'all')
  const [customName, setCustomName] = usePageState('custom-name', '')
  const [customGroup, setCustomGroup] = usePageState<MuscleGroup>('custom-group', 'chest')
  const [customMuscles, setCustomMuscles] = usePageState<Muscle[]>('custom-muscles', [])
  const chips = useScrollMemory<HTMLDivElement>('group-scroll', 'scrollLeft')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return gym.exercises
      .filter((exercise) => (group === 'all' ? true : exercise.muscleGroup === group))
      .filter((exercise) => (needle ? exercise.name.toLowerCase().includes(needle) : true))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [gym.exercises, group, query])

  const customCount = gym.exercises.filter(isCustomExercise).length

  function changeCustomGroup(next: MuscleGroup) {
    if (next === customGroup) return
    setCustomGroup(next)
    setCustomMuscles([])
  }

  function selectGroup(next: MuscleGroup) {
    setGroup(next)
    changeCustomGroup(next)
  }

  function addCustom() {
    const result = gym.addExercise(customName, customGroup, customMuscles)
    if (result.ok) {
      setCustomName('')
      setCustomMuscles([])
      navigate(`/log/${result.value.id}`)
    }
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton to="/" />
        <h1 className="text-2xl font-semibold">Add exercise</h1>
      </div>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search exercises"
        className="mt-4 h-12 w-full rounded-2xl bg-zinc-900 px-4 text-white outline-none ring-1 ring-zinc-700"
        style={{ fontSize: 16 }}
      />

      <div {...chips} className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <FilterChip active={group === 'all'} onClick={() => setGroup('all')} label="All" />
        {MUSCLE_GROUPS.map((item) => (
          <FilterChip
            key={item}
            active={group === item}
            onClick={() => selectGroup(item)}
            label={muscleGroupLabel(item)}
          />
        ))}
      </div>

      {customCount > 0 ? (
        <Link
          to="/exercises/move"
          className="mt-3 flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-zinc-900 px-4 py-2"
        >
          <span>
            <span className="block">Move custom exercises to built-in</span>
            <span className="block text-sm text-zinc-400">
              Keep your history and get drawings and steps
            </span>
          </span>
          <span className="shrink-0 text-sm text-lime-300">{customCount} custom</span>
        </Link>
      ) : null}

      <ul className="mt-4 space-y-2">
        {filtered.map((exercise) => (
          <li
            key={exercise.id}
            className="exercise-row flex items-center gap-3 rounded-2xl bg-zinc-900 py-2 pr-4 pl-2"
          >
            <ExerciseThumb exercise={exercise} showInfo={false} />
            <Link
              to={`/log/${exercise.id}`}
              className="flex min-h-14 min-w-0 flex-1 items-center justify-between gap-3"
            >
              <span className="truncate">{exercise.name}</span>
              <span className="shrink-0 text-sm capitalize text-zinc-400">
                {exercise.muscleGroup}
              </span>
            </Link>
            {isCustomExercise(exercise) ? (
              <Link
                to={`/exercises/${exercise.id}/edit`}
                className="flex min-h-11 shrink-0 items-center rounded-xl px-2 text-sm text-lime-300"
              >
                Edit
              </Link>
            ) : null}
          </li>
        ))}
      </ul>

      <section className="mt-6 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">Custom exercise</h2>
        <input
          value={customName}
          onChange={(event) => setCustomName(event.target.value)}
          placeholder="Exercise name"
          className="mt-3 h-12 w-full rounded-2xl bg-zinc-950 px-4 outline-none ring-1 ring-zinc-700"
          style={{ fontSize: 16 }}
        />
        <select
          value={customGroup}
          onChange={(event) => changeCustomGroup(event.target.value as MuscleGroup)}
          className="mt-3 h-12 w-full rounded-2xl bg-zinc-950 px-4 outline-none ring-1 ring-zinc-700"
          style={{ fontSize: 16 }}
        >
          {MUSCLE_GROUPS.map((item) => (
            <option key={item} value={item}>
              {muscleGroupLabel(item)}
            </option>
          ))}
        </select>
        <MusclePicker group={customGroup} selected={customMuscles} onChange={setCustomMuscles} />
        <button
          type="button"
          onClick={addCustom}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
        >
          Add and log
        </button>
      </section>
    </div>
  )
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${
        active ? 'bg-lime-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
      }`}
    >
      {label}
    </button>
  )
}
