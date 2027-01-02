import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { isCustomExercise } from '../../data/seed'
import { MUSCLE_GROUPS, type Muscle, type MuscleGroup } from '../../data/types'
import { useGym } from '../../shared/hooks/gymContext'
import { BackButton } from '../../shared/components/BackButton'
import { muscleGroupLabel } from '../../shared/lib/format'
import { MusclePicker } from './MusclePicker'

export function EditExercisePage() {
  const { exerciseId = '' } = useParams()
  const navigate = useNavigate()
  const gym = useGym()
  const exercise = gym.exercises.find((item) => item.id === exerciseId)

  const [name, setName] = useState(exercise?.name ?? '')
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>(exercise?.muscleGroup ?? 'chest')
  const [muscles, setMuscles] = useState<Muscle[]>(exercise?.muscles ?? [])
  const [loadedId, setLoadedId] = useState(exercise?.id ?? '')

  if (exercise && loadedId !== exercise.id) {
    setLoadedId(exercise.id)
    setName(exercise.name)
    setMuscleGroup(exercise.muscleGroup)
    setMuscles(exercise.muscles ?? [])
  }

  if (!exercise) {
    return (
      <div className="p-4">
        <p>Exercise not found.</p>
        <div className="mt-4">
          <BackButton to="/exercises" />
        </div>
      </div>
    )
  }

  if (!isCustomExercise(exercise)) {
    return (
      <div className="px-3 pt-4 pb-6">
        <div className="flex items-center gap-2">
          <BackButton onClick={() => navigate(-1)} />
          <h1 className="text-2xl font-semibold">Edit exercise</h1>
        </div>
        <p className="mt-6 rounded-3xl bg-zinc-900 px-4 py-6 text-zinc-400">
          Built-in exercises cannot be edited.
        </p>
      </div>
    )
  }

  function save() {
    if (!exercise) return
    const result = gym.updateExercise(exercise.id, name, muscleGroup, muscles)
    if (result.ok) navigate(-1)
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton onClick={() => navigate(-1)} />
        <h1 className="text-2xl font-semibold">Edit exercise</h1>
      </div>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <label className="block text-sm text-zinc-400" htmlFor="exercise-name">
          Name
        </label>
        <input
          id="exercise-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Exercise name"
          className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 outline-none ring-1 ring-zinc-700"
          style={{ fontSize: 16 }}
        />

        <label className="mt-4 block text-sm text-zinc-400" htmlFor="exercise-group">
          Muscle group
        </label>
        <select
          id="exercise-group"
          value={muscleGroup}
          onChange={(event) => {
            setMuscleGroup(event.target.value as MuscleGroup)
            setMuscles([])
          }}
          className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 outline-none ring-1 ring-zinc-700"
          style={{ fontSize: 16 }}
        >
          {MUSCLE_GROUPS.map((item) => (
            <option key={item} value={item}>
              {muscleGroupLabel(item)}
            </option>
          ))}
        </select>

        <MusclePicker group={muscleGroup} selected={muscles} onChange={setMuscles} />

        <button
          type="button"
          onClick={save}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
        >
          Save changes
        </button>
      </section>
    </div>
  )
}
