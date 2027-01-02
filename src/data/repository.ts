import { isValidLocalDate, localDateString } from '../domain/dates'
import { goalProblem, latestWeight } from '../domain/bodyWeight'
import { createId } from '../shared/lib/ids'
import { STORAGE_KEYS } from './keys'
import { isCustomExercise, missingSeedExercises, moveTargets, seedExercises } from './seed'
import {
  getLocalStorage,
  parseJson,
  readRaw,
  writeRaw,
  type KeyValueStore,
} from './storage'
import type {
  BodyData,
  Exercise,
  GymMeta,
  Muscle,
  MuscleGroup,
  RestActivity,
  RestKind,
  Result,
  StorageError,
  Stretch,
  WeightEntry,
  WeightGoal,
  WorkoutSet,
} from './types'
import {
  defaultMeta,
  emptyBody,
  isActivityMinutes,
  isBodyData,
  isBodyFatPct,
  isBodyWeight,
  isDistanceKm,
  isExerciseList,
  isGymMeta,
  isRestActivityList,
  isWorkoutSetList,
  normalizeMeta,
} from './validate'

export interface GymSnapshot {
  exercises: Exercise[]
  sets: WorkoutSet[]
  activities: RestActivity[]
  body: BodyData
  meta: GymMeta
  loadError: StorageError | null
}

export interface NewExerciseInput {
  name: string
  muscleGroup: MuscleGroup
  muscles?: Muscle[]
}

export interface NewSetInput {
  exerciseId: string
  date: string
  setNumber: number
  reps: number
  weightKg: number
}

export interface ActivityInput {
  kind: RestKind
  date: string
  minutes: number
  distanceKm?: number | undefined
  stretches?: Stretch[] | undefined
}

export interface WeightInput {
  date: string
  weightKg: number
  bodyFatPct?: number | undefined
}

export type WeightGoalInput = Omit<WeightGoal, 'startKg' | 'startDate'>

export interface SetPatch {
  reps?: number
  weightKg?: number
}

function corrupt(key: string): StorageError {
  return {
    kind: 'corrupt',
    message: `Saved data for ${key} is corrupted. Existing data was kept.`,
  }
}

function validation(message: string): StorageError {
  return { kind: 'validation', message }
}

/** On days when both exercises were logged, sets are renumbered in the order they were logged. */
function moveSets(sets: WorkoutSet[], fromId: string, toId: string): WorkoutSet[] {
  const fromDates = new Set(sets.filter((set) => set.exerciseId === fromId).map((set) => set.date))
  const clashing = sets.filter((set) => set.exerciseId === toId && fromDates.has(set.date))
  const clashDates = new Set(clashing.map((set) => set.date))

  const numbers = new Map<string, number>()
  const countByDate = new Map<string, number>()
  const toRenumber = sets
    .filter((set) => [fromId, toId].includes(set.exerciseId) && clashDates.has(set.date))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.setNumber - b.setNumber)
  for (const set of toRenumber) {
    const next = (countByDate.get(set.date) ?? 0) + 1
    countByDate.set(set.date, next)
    numbers.set(set.id, next)
  }

  return sets.map((set) => ({
    ...set,
    exerciseId: set.exerciseId === fromId ? toId : set.exerciseId,
    setNumber: numbers.get(set.id) ?? set.setNumber,
  }))
}

export class GymRepository {
  private store: KeyValueStore | null
  private snapshot: GymSnapshot
  private writesBlocked: boolean

  constructor(store?: KeyValueStore) {
    if (store) {
      this.store = store
    } else {
      const local = getLocalStorage()
      this.store = local.ok ? local.value : null
    }
    this.writesBlocked = false
    this.snapshot = {
      exercises: [],
      sets: [],
      activities: [],
      body: emptyBody(),
      meta: defaultMeta(),
      loadError: this.store
        ? null
        : { kind: 'unavailable', message: 'Local storage is unavailable in this browser.' },
    }
    this.load()
  }

  getSnapshot(): GymSnapshot {
    return this.snapshot
  }

  load(): GymSnapshot {
    if (!this.store) {
      this.writesBlocked = true
      return this.snapshot
    }

    const exercisesRead = this.readExercises()
    const setsRead = this.readSets()
    const activitiesRead = this.readActivities()
    const bodyRead = this.readBody()
    const metaRead = this.readMeta()

    const firstError =
      (!exercisesRead.ok && exercisesRead.error) ||
      (!setsRead.ok && setsRead.error) ||
      (!activitiesRead.ok && activitiesRead.error) ||
      (!bodyRead.ok && bodyRead.error) ||
      (!metaRead.ok && metaRead.error) ||
      null

    if (firstError) {
      this.writesBlocked = firstError.kind === 'corrupt' || firstError.kind === 'unavailable'
      this.snapshot = {
        exercises: exercisesRead.ok ? exercisesRead.value : [],
        sets: setsRead.ok ? setsRead.value : [],
        activities: activitiesRead.ok ? activitiesRead.value : [],
        body: bodyRead.ok ? bodyRead.value : emptyBody(),
        meta: metaRead.ok ? metaRead.value : defaultMeta(),
        loadError: firstError,
      }
      return this.snapshot
    }

    if (
      !exercisesRead.ok ||
      !setsRead.ok ||
      !activitiesRead.ok ||
      !bodyRead.ok ||
      !metaRead.ok
    ) {
      return this.snapshot
    }

    let exercises = exercisesRead.value
    let sets = setsRead.value
    const activities = activitiesRead.value
    const body = bodyRead.value
    let meta = metaRead.value
    this.writesBlocked = false

    if (exercisesRead.missing) {
      exercises = seedExercises()
      const write = this.persistExercises(exercises)
      if (!write.ok) {
        this.snapshot = {
          exercises,
          sets,
          activities,
          body,
          meta,
          loadError: write.error,
        }
        return this.snapshot
      }
      meta = { ...meta, seeded: true }
    } else {
      const missing = missingSeedExercises(exercises)
      if (missing.length > 0) {
        const next = [...exercises, ...missing]
        // If this save fails the saved list still works; the next load tries again.
        if (this.persistExercises(next).ok) exercises = next
      }
    }

    if (setsRead.missing) {
      const write = this.persistSets([])
      if (!write.ok) {
        this.snapshot = { exercises, sets: [], activities, body, meta, loadError: write.error }
        return this.snapshot
      }
      sets = []
    }

    if (metaRead.missing || (exercisesRead.missing && !meta.seeded)) {
      meta = { ...meta, seeded: true }
      const write = this.persistMeta(meta)
      if (!write.ok) {
        this.snapshot = { exercises, sets, activities, body, meta, loadError: write.error }
        return this.snapshot
      }
    }

    this.snapshot = { exercises, sets, activities, body, meta, loadError: null }
    return this.snapshot
  }

  addExercise(input: NewExerciseInput): Result<Exercise> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const name = input.name.trim()
    if (!name) return { ok: false, error: validation('Exercise name is required.') }

    const duplicate = this.snapshot.exercises.find(
      (exercise) => exercise.name.toLowerCase() === name.toLowerCase(),
    )
    if (duplicate) return { ok: true, value: duplicate }

    const exercise: Exercise = {
      id: createId(),
      name,
      muscleGroup: input.muscleGroup,
      muscles: input.muscles?.length ? input.muscles : undefined,
      createdAt: new Date().toISOString(),
    }
    const next = [...this.snapshot.exercises, exercise]
    const write = this.persistExercises(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, exercises: next, loadError: null }
    return { ok: true, value: exercise }
  }

  updateExercise(id: string, input: NewExerciseInput): Result<Exercise> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const current = this.snapshot.exercises.find((exercise) => exercise.id === id)
    if (!current) return { ok: false, error: validation('Exercise not found.') }
    if (!isCustomExercise(current)) {
      return { ok: false, error: validation('Built-in exercises cannot be edited.') }
    }

    const name = input.name.trim()
    if (!name) return { ok: false, error: validation('Exercise name is required.') }

    const duplicate = this.snapshot.exercises.find(
      (exercise) =>
        exercise.id !== id && exercise.name.toLowerCase() === name.toLowerCase(),
    )
    if (duplicate) {
      return { ok: false, error: validation('An exercise with this name already exists.') }
    }

    const nextExercise: Exercise = {
      ...current,
      name,
      muscleGroup: input.muscleGroup,
      muscles: input.muscles?.length ? input.muscles : undefined,
    }
    const next = this.snapshot.exercises.map((exercise) =>
      exercise.id === id ? nextExercise : exercise,
    )
    const write = this.persistExercises(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, exercises: next, loadError: null }
    return { ok: true, value: nextExercise }
  }

  /** Moves every set of a custom exercise to a built-in one, then removes the custom exercise. */
  moveToBuiltIn(customId: string, builtInId: string): Result<Exercise> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const { exercises, sets } = this.snapshot
    const custom = exercises.find((exercise) => exercise.id === customId)
    if (!custom) return { ok: false, error: validation('Exercise not found.') }
    if (!isCustomExercise(custom)) {
      return { ok: false, error: validation('Only custom exercises can be moved.') }
    }
    const target = moveTargets(customId, exercises).find((item) => item.id === builtInId)
    if (!target) return { ok: false, error: validation('Choose a built-in exercise.') }

    const remaining = exercises.filter((exercise) => exercise.id !== customId)
    const nextExercises = remaining.some((item) => item.id === target.id)
      ? remaining
      : [...remaining, target]
    const write = this.replaceAll(nextExercises, moveSets(sets, customId, target.id))
    if (!write.ok) return write
    return { ok: true, value: target }
  }

  addSet(input: NewSetInput): Result<WorkoutSet> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const invalid = this.validateSetInput(input)
    if (invalid) return { ok: false, error: invalid }

    const exercise = this.snapshot.exercises.find((item) => item.id === input.exerciseId)
    if (!exercise) return { ok: false, error: validation('Exercise not found.') }

    const set: WorkoutSet = {
      id: createId(),
      exerciseId: input.exerciseId,
      date: input.date,
      setNumber: input.setNumber,
      reps: input.reps,
      weightKg: input.weightKg,
      createdAt: new Date().toISOString(),
    }
    const next = [...this.snapshot.sets, set]
    const write = this.persistSets(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, sets: next, loadError: null }
    return { ok: true, value: set }
  }

  updateSet(id: string, patch: SetPatch): Result<WorkoutSet> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const current = this.snapshot.sets.find((set) => set.id === id)
    if (!current) return { ok: false, error: validation('Set not found.') }

    const nextSet: WorkoutSet = {
      ...current,
      reps: patch.reps ?? current.reps,
      weightKg: patch.weightKg ?? current.weightKg,
    }
    const invalid = this.validateSetInput(nextSet)
    if (invalid) return { ok: false, error: invalid }

    const next = this.snapshot.sets.map((set) => (set.id === id ? nextSet : set))
    const write = this.persistSets(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, sets: next, loadError: null }
    return { ok: true, value: nextSet }
  }

  deleteSet(id: string): Result<WorkoutSet> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const current = this.snapshot.sets.find((set) => set.id === id)
    if (!current) return { ok: false, error: validation('Set not found.') }

    const next = this.snapshot.sets.filter((set) => set.id !== id)
    const write = this.persistSets(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, sets: next, loadError: null }
    return { ok: true, value: current }
  }

  restoreSet(set: WorkoutSet): Result<WorkoutSet> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    if (this.snapshot.sets.some((item) => item.id === set.id)) {
      return { ok: true, value: set }
    }
    const next = [...this.snapshot.sets, set]
    const write = this.persistSets(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, sets: next, loadError: null }
    return { ok: true, value: set }
  }

  addActivity(input: ActivityInput): Result<RestActivity> {
    return this.saveActivity(input, null)
  }

  updateActivity(id: string, input: ActivityInput): Result<RestActivity> {
    const current = this.snapshot.activities.find((item) => item.id === id)
    if (!current) return { ok: false, error: validation('Activity not found.') }
    return this.saveActivity(input, current)
  }

  deleteActivity(id: string): Result<RestActivity> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    const current = this.snapshot.activities.find((item) => item.id === id)
    if (!current) return { ok: false, error: validation('Activity not found.') }

    const next = this.snapshot.activities.filter((item) => item.id !== id)
    const write = this.persistActivities(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, activities: next, loadError: null }
    return { ok: true, value: current }
  }

  private saveActivity(input: ActivityInput, current: RestActivity | null): Result<RestActivity> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked

    if (!isActivityMinutes(input.minutes)) {
      return { ok: false, error: validation('Minutes must be a whole number from 1 to 1440.') }
    }
    if (input.distanceKm !== undefined && !isDistanceKm(input.distanceKm)) {
      return { ok: false, error: validation('Distance must be more than 0, or left empty.') }
    }

    const activity: RestActivity = {
      id: current?.id ?? createId(),
      kind: input.kind,
      date: input.date,
      minutes: input.minutes,
      distanceKm: input.kind === 'walk' ? input.distanceKm : undefined,
      stretches: input.kind === 'stretch' ? input.stretches : undefined,
      createdAt: current?.createdAt ?? new Date().toISOString(),
    }
    const next = current
      ? this.snapshot.activities.map((item) => (item.id === activity.id ? activity : item))
      : [...this.snapshot.activities, activity]
    const write = this.persistActivities(next)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, activities: next, loadError: null }
    return { ok: true, value: activity }
  }

  /** Saves a weigh-in. Each date holds one, so an entry already on that date is replaced. */
  saveWeight(input: WeightInput, id?: string): Result<WeightEntry> {
    const { weights, goal } = this.snapshot.body
    const current = weights.find((item) => item.id === id)
    if (id && !current) return { ok: false, error: validation('Weight entry not found.') }
    if (!isValidLocalDate(input.date) || input.date > localDateString()) {
      return { ok: false, error: validation('Choose today or an earlier date.') }
    }
    if (!isBodyWeight(input.weightKg)) {
      return { ok: false, error: validation('Weight must be from 20 to 400 kg.') }
    }
    if (input.bodyFatPct !== undefined && !isBodyFatPct(input.bodyFatPct)) {
      return { ok: false, error: validation('Body fat must be from 3 to 70%, or left empty.') }
    }

    const entry: WeightEntry = {
      id: current?.id ?? createId(),
      date: input.date,
      weightKg: input.weightKg,
      bodyFatPct: input.bodyFatPct,
      createdAt: current?.createdAt ?? new Date().toISOString(),
    }
    const others = weights.filter((item) => item.id !== entry.id && item.date !== entry.date)
    return this.saveBody({ weights: [...others, entry], goal }, entry)
  }

  deleteWeight(id: string): Result<WeightEntry> {
    const { weights, goal } = this.snapshot.body
    const current = weights.find((item) => item.id === id)
    if (!current) return { ok: false, error: validation('Weight entry not found.') }
    return this.saveBody({ weights: weights.filter((item) => item.id !== id), goal }, current)
  }

  /** Progress restarts from the latest weight only when the goal weight changes. */
  saveWeightGoal(input: WeightGoalInput): Result<WeightGoal> {
    const { weights, goal: previous } = this.snapshot.body
    const latest = latestWeight(weights)
    if (!latest) return { ok: false, error: validation('Log your weight first.') }

    const start =
      previous?.goalKg === input.goalKg
        ? { startKg: previous.startKg, startDate: previous.startDate }
        : { startKg: latest.weightKg, startDate: localDateString() }
    const goal: WeightGoal = { ...input, ...start }
    const problem = goalProblem(goal, localDateString())
    if (problem) return { ok: false, error: validation(problem) }
    return this.saveBody({ weights, goal }, goal)
  }

  removeWeightGoal(): Result<null> {
    return this.saveBody({ ...this.snapshot.body, goal: null }, null)
  }

  private saveBody<T>(body: BodyData, value: T): Result<T> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked
    const write = this.persistBody(body)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, body, loadError: null }
    return { ok: true, value }
  }

  replaceAll(exercises: Exercise[], sets: WorkoutSet[]): Result<GymSnapshot> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked
    if (!isExerciseList(exercises) || !isWorkoutSetList(sets)) {
      return { ok: false, error: validation('Imported data is invalid.') }
    }

    const previousExercises = this.store ? readRaw(this.store, STORAGE_KEYS.exercises) : null
    const exerciseWrite = this.persistExercises(exercises)
    if (!exerciseWrite.ok) return exerciseWrite

    const setWrite = this.persistSets(sets)
    if (!setWrite.ok) {
      if (this.store && previousExercises?.ok && previousExercises.value !== null) {
        writeRaw(this.store, STORAGE_KEYS.exercises, previousExercises.value)
      }
      return setWrite
    }

    this.snapshot = { ...this.snapshot, exercises, sets, loadError: null }
    return { ok: true, value: this.snapshot }
  }

  mergeImport(
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null = null,
    body: BodyData | null = null,
  ): Result<GymSnapshot> {
    return this.applyImport('merge', exercises, sets, activities, body)
  }

  /** Null activities or body means the file predates them, so the saved ones are kept. */
  replaceImport(
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null = null,
    body: BodyData | null = null,
  ): Result<GymSnapshot> {
    return this.applyImport('replace', exercises, sets, activities, body)
  }

  private applyImport(
    mode: 'merge' | 'replace',
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null,
    body: BodyData | null,
  ): Result<GymSnapshot> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked
    if (
      !isExerciseList(exercises) ||
      !isWorkoutSetList(sets) ||
      (activities !== null && !isRestActivityList(activities)) ||
      (body !== null && !isBodyData(body))
    ) {
      return { ok: false, error: validation('Imported data is invalid.') }
    }

    const nextExercises = [...this.snapshot.exercises]
    const existingNames = new Map(
      nextExercises.map((item) => [item.name.toLowerCase(), item]),
    )
    const idRemap = new Map<string, string>()

    for (const incoming of exercises) {
      const byName = existingNames.get(incoming.name.toLowerCase())
      if (byName) {
        idRemap.set(incoming.id, byName.id)
        continue
      }
      nextExercises.push(incoming)
      existingNames.set(incoming.name.toLowerCase(), incoming)
      idRemap.set(incoming.id, incoming.id)
    }

    const remappedSets = sets.map((incoming) => ({
      ...incoming,
      exerciseId: idRemap.get(incoming.exerciseId) ?? incoming.exerciseId,
    }))

    if (mode === 'replace') {
      return this.replaceEverything(nextExercises, remappedSets, activities, body)
    }

    const existingSetIds = new Set(this.snapshot.sets.map((item) => item.id))
    const nextSets = [...this.snapshot.sets]
    for (const incoming of remappedSets) {
      if (existingSetIds.has(incoming.id)) continue
      nextSets.push(incoming)
      existingSetIds.add(incoming.id)
    }

    const existingActivityIds = new Set(this.snapshot.activities.map((item) => item.id))
    const newActivities = (activities ?? []).filter((item) => !existingActivityIds.has(item.id))
    return this.replaceEverything(
      nextExercises,
      nextSets,
      [...this.snapshot.activities, ...newActivities],
      body && this.mergeBody(body),
    )
  }

  /** Saved weigh-ins and a saved goal win over imported ones. */
  private mergeBody(incoming: BodyData): BodyData {
    const { weights, goal } = this.snapshot.body
    const ids = new Set(weights.map((item) => item.id))
    const dates = new Set(weights.map((item) => item.date))
    const added = incoming.weights.filter((item) => !ids.has(item.id) && !dates.has(item.date))
    return { weights: [...weights, ...added], goal: goal ?? incoming.goal }
  }

  /** Saves everything or nothing: body data is put back if the rest cannot be saved. */
  private replaceEverything(
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null,
    body: BodyData | null,
  ): Result<GymSnapshot> {
    if (body === null) return this.replaceWithActivities(exercises, sets, activities)

    const previous = this.snapshot.body
    const write = this.persistBody(body)
    if (!write.ok) return write
    const replaced = this.replaceWithActivities(exercises, sets, activities)
    if (!replaced.ok) {
      this.persistBody(previous)
      return replaced
    }
    this.snapshot = { ...this.snapshot, body }
    return { ok: true, value: this.snapshot }
  }

  /** Saves everything or nothing: activities are put back if the sets cannot be saved. */
  private replaceWithActivities(
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null,
  ): Result<GymSnapshot> {
    if (activities === null) return this.replaceAll(exercises, sets)

    const previous = this.snapshot.activities
    const write = this.persistActivities(activities)
    if (!write.ok) return write
    const replaced = this.replaceAll(exercises, sets)
    if (!replaced.ok) {
      this.persistActivities(previous)
      return replaced
    }
    this.snapshot = { ...this.snapshot, activities }
    return { ok: true, value: this.snapshot }
  }

  markExported(at: string = new Date().toISOString()): Result<GymMeta> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked
    const meta: GymMeta = { ...this.snapshot.meta, lastExportAt: at }
    const write = this.persistMeta(meta)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, meta, loadError: null }
    return { ok: true, value: meta }
  }

  dismissInstallHint(): Result<GymMeta> {
    const blocked = this.ensureWritable()
    if (blocked) return blocked
    const meta: GymMeta = { ...this.snapshot.meta, installHintDismissed: true }
    const write = this.persistMeta(meta)
    if (!write.ok) return write
    this.snapshot = { ...this.snapshot, meta, loadError: null }
    return { ok: true, value: meta }
  }

  findExerciseByName(name: string): Exercise | undefined {
    const needle = name.trim().toLowerCase()
    return this.snapshot.exercises.find((exercise) => exercise.name.toLowerCase() === needle)
  }

  private ensureWritable(): Result<never> | null {
    if (this.writesBlocked) {
      return {
        ok: false,
        error:
          this.snapshot.loadError ?? {
            kind: 'corrupt',
            message: 'Saving is blocked until stored data is repaired.',
          },
      }
    }
    if (!this.store) {
      return {
        ok: false,
        error: { kind: 'unavailable', message: 'Local storage is unavailable in this browser.' },
      }
    }
    return null
  }

  private validateSetInput(input: {
    date: string
    setNumber: number
    reps: number
    weightKg: number
  }): StorageError | null {
    if (!Number.isInteger(input.reps) || input.reps < 1) {
      return validation('Reps must be a whole number of at least 1.')
    }
    if (!Number.isFinite(input.weightKg) || input.weightKg < 0) {
      return validation('Weight must be 0 or more.')
    }
    if (!Number.isInteger(input.setNumber) || input.setNumber < 1) {
      return validation('Set number is invalid.')
    }
    return null
  }

  private readExercises(): Result<Exercise[]> & { missing?: boolean } {
    return this.readList(STORAGE_KEYS.exercises, isExerciseList)
  }

  private readSets(): Result<WorkoutSet[]> & { missing?: boolean } {
    return this.readList(STORAGE_KEYS.sets, isWorkoutSetList)
  }

  private readActivities(): Result<RestActivity[]> & { missing?: boolean } {
    return this.readList(STORAGE_KEYS.activities, isRestActivityList)
  }

  private readBody(): Result<BodyData> {
    const read = this.readList<BodyData | never[]>(
      STORAGE_KEYS.body,
      (value): value is BodyData => isBodyData(value),
    )
    if (!read.ok) return read
    return { ok: true, value: Array.isArray(read.value) ? emptyBody() : read.value }
  }

  private readMeta(): Result<GymMeta> & { missing?: boolean } {
    if (!this.store) {
      return { ok: false, error: { kind: 'unavailable', message: 'Local storage is unavailable.' } }
    }
    const raw = readRaw(this.store, STORAGE_KEYS.meta)
    if (!raw.ok) return raw
    if (raw.value === null) return { ok: true, value: defaultMeta(), missing: true }
    const parsed = parseJson(raw.value, STORAGE_KEYS.meta)
    if (!parsed.ok) return parsed
    if (!isGymMeta(parsed.value)) return { ok: false, error: corrupt(STORAGE_KEYS.meta) }
    return { ok: true, value: normalizeMeta(parsed.value), missing: false }
  }

  private readList<T>(
    key: string,
    guard: (value: unknown) => value is T,
  ): Result<T> & { missing?: boolean } {
    if (!this.store) {
      return { ok: false, error: { kind: 'unavailable', message: 'Local storage is unavailable.' } }
    }
    const raw = readRaw(this.store, key)
    if (!raw.ok) return raw
    if (raw.value === null) {
      return { ok: true, value: [] as unknown as T, missing: true }
    }
    const parsed = parseJson(raw.value, key)
    if (!parsed.ok) return parsed
    if (!guard(parsed.value)) return { ok: false, error: corrupt(key) }
    return { ok: true, value: parsed.value, missing: false }
  }

  private persistExercises(exercises: Exercise[]): Result<void> {
    return this.persist(STORAGE_KEYS.exercises, exercises)
  }

  private persistSets(sets: WorkoutSet[]): Result<void> {
    return this.persist(STORAGE_KEYS.sets, sets)
  }

  private persistActivities(activities: RestActivity[]): Result<void> {
    return this.persist(STORAGE_KEYS.activities, activities)
  }

  private persistBody(body: BodyData): Result<void> {
    return this.persist(STORAGE_KEYS.body, body)
  }

  private persistMeta(meta: GymMeta): Result<void> {
    return this.persist(STORAGE_KEYS.meta, meta)
  }

  private persist(key: string, value: unknown): Result<void> {
    if (!this.store) {
      return {
        ok: false,
        error: { kind: 'unavailable', message: 'Local storage is unavailable in this browser.' },
      }
    }
    return writeRaw(this.store, key, JSON.stringify(value))
  }
}

let singleton: GymRepository | null = null

export function getGymRepository(): GymRepository {
  if (!singleton) singleton = new GymRepository()
  return singleton
}

export function resetGymRepositoryForTests(store?: KeyValueStore): GymRepository {
  singleton = new GymRepository(store)
  return singleton
}
