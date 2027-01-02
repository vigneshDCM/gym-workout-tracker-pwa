import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { isCustomExercise } from '../../data/seed'
import { bestSetAtWeight, bestSetForExercise, isNewBestAtWeight } from '../../domain/bestReps'
import { formatDisplayDate, localDateString } from '../../domain/dates'
import {
  lastSessionSets,
  placeholderForSet,
  todaySetsForExercise,
  visibleSetRowCount,
} from '../../domain/lastSession'
import type { WorkoutSet } from '../../data/types'
import { useGym } from '../../shared/hooks/gymContext'
import { usePageState } from '../../shared/hooks/pageMemory'
import { clampReps, clampWeight, formatWeight, formatWeightInput } from '../../shared/lib/format'
import { BackButton } from '../../shared/components/BackButton'
import { ExerciseThumb } from '../exercises/ExerciseThumb'
import { SetStepper } from './SetStepper'

interface DraftSet {
  reps: string
  weightKg: string
}

const EMPTY_DRAFT: DraftSet = { reps: '', weightKg: '' }

export function LogSetsPage() {
  const { exerciseId = '' } = useParams()
  const navigate = useNavigate()
  const gym = useGym()
  const today = localDateString()
  const exercise = gym.exercises.find((item) => item.id === exerciseId)

  const todaySets = useMemo(
    () => todaySetsForExercise(gym.sets, exerciseId, today),
    [exerciseId, gym.sets, today],
  )
  const lastSets = useMemo(
    () => lastSessionSets(gym.sets, exerciseId, today),
    [exerciseId, gym.sets, today],
  )
  const best = bestSetForExercise(gym.sets, exerciseId, today)
  const rowCount = visibleSetRowCount(todaySets, lastSets)

  const [drafts, setDrafts] = usePageState<Record<number, DraftSet>>('drafts', {})
  const [editingId, setEditingId] = usePageState<string | null>('editing-id', null)
  const [newBestIds, setNewBestIds] = usePageState<string[]>('new-best-ids', [])
  const [undoSet, setUndoSet] = useState<WorkoutSet | null>(null)
  const [draftExerciseId, setDraftExerciseId] = useState(exerciseId)
  const [activeSetNumber, setActiveSetNumber] = usePageState('active-set', 1)

  if (draftExerciseId !== exerciseId) {
    setDraftExerciseId(exerciseId)
    setDrafts({})
    setEditingId(null)
    setNewBestIds([])
    setUndoSet(null)
    setActiveSetNumber(1)
  }

  const activeDraft = drafts[activeSetNumber] ?? EMPTY_DRAFT
  const activePlaceholder = placeholderForSet(lastSets, activeSetNumber, best)
  const activeWeight = resolvedWeight(activeDraft.weightKg, activePlaceholder?.weightKg)
  const bestAtWeight = bestSetAtWeight(gym.sets, exerciseId, today, activeWeight)

  if (!exercise) {
    return (
      <div className="p-4">
        <p>Exercise not found.</p>
        <div className="mt-4">
          <BackButton to="/" />
        </div>
      </div>
    )
  }

  function draftFor(setNumber: number): DraftSet {
    return drafts[setNumber] ?? EMPTY_DRAFT
  }

  function updateDraft(setNumber: number, patch: Partial<DraftSet>) {
    setActiveSetNumber(setNumber)
    setDrafts((current) => ({
      ...current,
      [setNumber]: { ...(current[setNumber] ?? EMPTY_DRAFT), ...patch },
    }))
  }

  function startEdit(set: WorkoutSet) {
    setEditingId(set.id)
    setActiveSetNumber(set.setNumber)
    setDrafts((current) => ({
      ...current,
      [set.setNumber]: {
        reps: String(set.reps),
        weightKg: formatWeightInput(set.weightKg),
      },
    }))
  }

  function saveRow(setNumber: number, existing?: WorkoutSet) {
    const placeholder = placeholderForSet(lastSets, setNumber, best)
    const draft = draftFor(setNumber)
    const reps = parseReps(draft.reps, placeholder?.reps)
    const weightKg = parseWeight(draft.weightKg, placeholder?.weightKg)
    if (reps === null || weightKg === null) {
      gym.addSet({
        exerciseId,
        date: today,
        setNumber,
        reps: reps ?? 0,
        weightKg: weightKg ?? -1,
      })
      return
    }

    if (existing) {
      const result = gym.updateSet(existing.id, { reps, weightKg })
      if (result.ok) {
        setEditingId(null)
        setDrafts((current) => {
          const next = { ...current }
          delete next[setNumber]
          return next
        })
      }
      return
    }

    const previousBest = bestSetAtWeight(gym.sets, exerciseId, today, weightKg)
    const result = gym.addSet({
      exerciseId,
      date: today,
      setNumber,
      reps,
      weightKg,
    })
    if (result.ok) {
      if (isNewBestAtWeight(previousBest, reps)) {
        setNewBestIds((ids) => [...ids, result.value.id])
      }
      setDrafts((current) => {
        const next = { ...current }
        delete next[setNumber]
        return next
      })
    }
  }

  function remove(set: WorkoutSet) {
    const result = gym.deleteSet(set.id)
    if (result.ok) {
      setUndoSet(result.value)
      if (editingId === set.id) setEditingId(null)
    }
  }

  function undoDelete() {
    if (!undoSet) return
    const result = gym.restoreSet(undoSet)
    if (result.ok) setUndoSet(null)
  }

  return (
    <div className="flex min-h-full flex-col pb-8">
      <header className="flex items-center gap-2 px-3 pt-3">
        <BackButton onClick={() => navigate(-1)} />
        <ExerciseThumb exercise={exercise} />
        <div className="min-w-0 flex-1 pl-1">
          <h1 className="truncate text-xl font-semibold">{exercise.name}</h1>
          <p className="text-sm capitalize text-zinc-400">{exercise.muscleGroup}</p>
        </div>
        {isCustomExercise(exercise) ? (
          <Link
            to={`/exercises/${exercise.id}/edit`}
            className="flex min-h-11 shrink-0 items-center rounded-xl px-2 text-sm text-lime-300"
          >
            Edit
          </Link>
        ) : null}
      </header>

      <section className="mx-3 mt-4 space-y-2 rounded-3xl bg-zinc-900 p-4">
        <StatRow
          label="Best"
          value={
            best
              ? `${best.reps} reps · ${formatWeight(best.weightKg)} · ${formatDisplayDate(best.date)}`
              : 'No previous best'
          }
        />
        <StatRow
          label="Best at this weight"
          value={
            bestAtWeight
              ? `${bestAtWeight.reps} reps · ${formatDisplayDate(bestAtWeight.date)}`
              : 'No previous best at this weight'
          }
        />
        <div>
          <p className="text-sm text-zinc-400">Last session</p>
          {lastSets.length === 0 ? (
            <p className="mt-1 text-base">No previous session</p>
          ) : (
            <ul className="mt-1 space-y-1">
              {lastSets.map((set) => (
                <li key={set.id} className="text-base">
                  Set {set.setNumber}: {set.reps} × {formatWeight(set.weightKg)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mx-3 mt-4 rounded-3xl bg-zinc-900 p-3">
        <div className="mb-2 grid grid-cols-[2.25rem_1fr_1fr_4.5rem] gap-2 px-1 text-xs text-zinc-400">
          <span>Set</span>
          <span className="text-center">Reps</span>
          <span className="text-center">kg</span>
          <span />
        </div>
        <div className="space-y-2">
          {Array.from({ length: rowCount }, (_, index) => {
            const setNumber = index + 1
            const saved = todaySets.find((set) => set.setNumber === setNumber)
            const placeholder = placeholderForSet(lastSets, setNumber, best)
            const editing = Boolean(saved && editingId === saved.id)
            const draft = draftFor(setNumber)
            const repsPlaceholder = placeholder ? String(placeholder.reps) : ''
            const weightPlaceholder = placeholder ? formatWeightInput(placeholder.weightKg) : ''

            if (saved && !editing) {
              return (
                <div
                  key={saved.id}
                  className="grid grid-cols-[2.25rem_1fr_auto] items-center gap-2 rounded-2xl bg-zinc-950 px-2 py-1"
                >
                  <span className="text-center text-sm text-zinc-400">{setNumber}</span>
                  <div>
                    <p className="font-medium">
                      {saved.reps} × {formatWeight(saved.weightKg)}
                    </p>
                    {newBestIds.includes(saved.id) ? (
                      <p className="text-sm font-semibold text-lime-300">New best</p>
                    ) : null}
                  </div>
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => startEdit(saved)}
                      className="min-h-11 min-w-11 rounded-xl px-2 text-sm text-lime-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(saved)}
                      className="min-h-11 min-w-11 rounded-xl px-2 text-sm text-rose-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            }

            return (
              <div key={`draft-${setNumber}`} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-9 shrink-0 text-center text-sm text-zinc-400">{setNumber}</span>
                  <SetStepper
                    reps={draft.reps}
                    weightKg={draft.weightKg}
                    repsPlaceholder={repsPlaceholder}
                    weightPlaceholder={weightPlaceholder}
                    onRepsChange={(reps) => updateDraft(setNumber, { reps })}
                    onWeightChange={(weightKg) => updateDraft(setNumber, { weightKg })}
                  />
                  <button
                    type="button"
                    onClick={() => saveRow(setNumber, saved)}
                    className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-lime-400 px-3 text-sm font-semibold text-zinc-950"
                  >
                    {editing ? 'Save' : 'Save'}
                  </button>
                </div>
                {editing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null)
                      setDrafts((current) => {
                        const next = { ...current }
                        delete next[setNumber]
                        return next
                      })
                    }}
                    className="ml-11 flex h-11 items-center text-sm text-zinc-300"
                  >
                    Cancel edit
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      {undoSet ? (
        <div className="fixed inset-x-3 bottom-[calc(var(--tab-bar-clearance)-4px)] z-30 mx-auto flex max-w-lg items-center justify-between rounded-2xl bg-zinc-800 px-4 py-3 shadow-lg">
          <p>Set deleted</p>
          <button
            type="button"
            onClick={undoDelete}
            className="min-h-11 min-w-11 rounded-xl px-3 font-semibold text-lime-300"
          >
            Undo
          </button>
        </div>
      ) : null}
    </div>
  )
}

function parseReps(value: string, placeholder?: number): number | null {
  if (value.trim() === '') {
    return placeholder && placeholder >= 1 ? placeholder : null
  }
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) return null
  return clampReps(parsed)
}

function parseWeight(value: string, placeholder?: number): number | null {
  if (value.trim() === '') {
    return placeholder !== undefined && placeholder >= 0 ? placeholder : null
  }
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return clampWeight(parsed)
}

function resolvedWeight(value: string, placeholder?: number): number {
  const parsed = parseWeight(value, placeholder)
  return parsed ?? 0
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="text-base">{value}</p>
    </div>
  )
}
