import Papa from 'papaparse'
import {
  isActivityMinutes,
  isBodyFatPct,
  isBodyWeight,
  isDistanceKm,
  isMuscle,
  isMuscleGroup,
  isRestKind,
  isStretch,
  isWeightGoal,
} from '../../data/validate'
import type {
  BodyData,
  Exercise,
  MuscleGroup,
  RestActivity,
  RestKind,
  WeightGoal,
} from '../../data/types'
import { isValidLocalDate } from '../dates'
import {
  CSV_BODY_COLUMNS,
  CSV_HEADER,
  CSV_MUSCLES_COLUMN,
  CSV_TYPE_COLUMN,
  type CsvParseResult,
  type CsvRowError,
  type ParsedCsvSet,
} from './csvTypes'
import { unsanitizeCsvCell } from './sanitizeCsv'

function cell(row: Record<string, string>, key: string): string {
  return unsanitizeCsvCell((row[key] ?? '').trim())
}

function parsePositiveInt(value: string): number | null {
  if (!/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return parsed >= 1 ? parsed : null
}

function parseWeight(value: string): number | null {
  if (value === '') return null
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return parsed
}

function listCell(row: Record<string, string>, key: string): string[] {
  return cell(row, key)
    .toLowerCase()
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean)
}

/** The id, date and timestamp are checked by the caller, as every row type has them. */
function parseActivityRow(
  row: Record<string, string>,
  kind: RestKind,
): { activity: Omit<RestActivity, 'id' | 'date' | 'createdAt'>; problems: string[] } {
  const problems: string[] = []
  const minutes = Number(cell(row, 'minutes'))
  if (!isActivityMinutes(minutes)) problems.push('minutes must be a whole number from 1 to 1440')

  const distanceRaw = kind === 'walk' ? cell(row, 'distance_km') : ''
  const distanceKm = distanceRaw === '' ? undefined : Number(distanceRaw)
  if (distanceKm !== undefined && !isDistanceKm(distanceKm)) {
    problems.push('distance_km must be more than 0')
  }

  const stretchesRaw = kind === 'stretch' ? listCell(row, 'stretches') : []
  const stretches = stretchesRaw.filter(isStretch)
  if (stretches.length !== stretchesRaw.length) problems.push('stretches is invalid')

  return {
    activity: {
      kind,
      minutes,
      ...(distanceKm === undefined ? {} : { distanceKm }),
      ...(stretches.length > 0 ? { stretches } : {}),
    },
    problems,
  }
}

function parseGoalRow(row: Record<string, string>, startDate: string): WeightGoal | null {
  const goal = {
    goalKg: Number(cell(row, 'weight_kg')),
    startKg: Number(cell(row, 'start_weight_kg')),
    startDate,
    sex: cell(row, 'sex').toLowerCase(),
    birthYear: Number(cell(row, 'birth_year')),
    heightCm: Number(cell(row, 'height_cm')),
    pace: cell(row, 'pace').toLowerCase(),
  }
  return isWeightGoal(goal) ? goal : null
}

export function parseGymCsv(text: string, existingExercises: Exercise[]): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  })

  const errors: CsvRowError[] = []

  if (parsed.errors.length > 0) {
    for (const error of parsed.errors) {
      errors.push({
        row: (error.row ?? 0) + 2,
        message: error.message,
      })
    }
  }

  const fields = parsed.meta.fields ?? []
  const missing = CSV_HEADER.filter((column) => !fields.includes(column))
  if (missing.length > 0) {
    errors.push({
      row: 1,
      message: `Missing columns: ${missing.join(', ')}`,
    })
    return { ok: false, errors }
  }

  const seenIds = new Set<string>()
  const parsedSets: ParsedCsvSet[] = []
  const exercisesByName = new Map(
    existingExercises.map((exercise) => [exercise.name.toLowerCase(), exercise]),
  )
  const createdExercises: Exercise[] = []
  const activities: RestActivity[] = []
  const body: BodyData = { weights: [], goal: null }

  parsed.data.forEach((row, index) => {
    const rowNumber = index + 2
    const setId = cell(row, 'set_id')
    const date = cell(row, 'date')
    const exerciseName = cell(row, 'exercise')
    const muscleRaw = cell(row, 'muscle_group').toLowerCase()
    const musclesRaw = listCell(row, CSV_MUSCLES_COLUMN)
    const muscles = musclesRaw.filter(isMuscle)
    const setNumber = parsePositiveInt(cell(row, 'set_number'))
    const reps = parsePositiveInt(cell(row, 'reps'))
    const weightKg = parseWeight(cell(row, 'weight_kg'))
    const createdAt = cell(row, 'created_at')

    if (!setId) errors.push({ row: rowNumber, message: 'set_id is required' })
    if (setId && seenIds.has(setId)) {
      errors.push({ row: rowNumber, message: `duplicate set_id ${setId}` })
    }
    if (setId) seenIds.add(setId)
    if (!isValidLocalDate(date)) {
      errors.push({ row: rowNumber, message: 'date must be YYYY-MM-DD' })
    }
    const createdAtOk = Boolean(createdAt) && !Number.isNaN(Date.parse(createdAt))
    if (!createdAtOk) {
      errors.push({ row: rowNumber, message: 'created_at must be a valid timestamp' })
    }

    const type = cell(row, CSV_TYPE_COLUMN).toLowerCase() || 'set'
    if (isRestKind(type)) {
      const { activity, problems } = parseActivityRow(row, type)
      errors.push(...problems.map((message) => ({ row: rowNumber, message })))
      activities.push({ id: setId, date, createdAt, ...activity })
      return
    }
    if (type === 'weight') {
      const bodyFatRaw = cell(row, 'body_fat_pct')
      const bodyFatPct = bodyFatRaw === '' ? undefined : Number(bodyFatRaw)
      if (!isBodyWeight(weightKg)) {
        errors.push({ row: rowNumber, message: 'weight_kg must be from 20 to 400' })
        return
      }
      if (bodyFatPct !== undefined && !isBodyFatPct(bodyFatPct)) {
        errors.push({ row: rowNumber, message: 'body_fat_pct must be from 3 to 70' })
      }
      if (body.weights.some((entry) => entry.date === date)) {
        errors.push({ row: rowNumber, message: `more than one body weight on ${date}` })
      }
      body.weights.push({
        id: setId,
        date,
        weightKg,
        ...(bodyFatPct === undefined ? {} : { bodyFatPct }),
        createdAt,
      })
      return
    }
    if (type === 'goal') {
      const goal = parseGoalRow(row, date)
      if (!goal) errors.push({ row: rowNumber, message: 'weight goal is invalid' })
      else if (body.goal) errors.push({ row: rowNumber, message: 'more than one weight goal' })
      else body.goal = goal
      return
    }
    if (type !== 'set') {
      errors.push({
        row: rowNumber,
        message: 'type must be set, walk, stretch, weight or goal',
      })
      return
    }

    if (!exerciseName) errors.push({ row: rowNumber, message: 'exercise is required' })
    if (!isMuscleGroup(muscleRaw)) {
      errors.push({ row: rowNumber, message: 'muscle_group is invalid' })
    }
    if (muscles.length !== musclesRaw.length) {
      errors.push({ row: rowNumber, message: 'muscles is invalid' })
    }
    if (setNumber === null) {
      errors.push({ row: rowNumber, message: 'set_number must be a whole number of at least 1' })
    }
    if (reps === null) {
      errors.push({ row: rowNumber, message: 'reps must be a whole number of at least 1' })
    }
    if (weightKg === null) {
      errors.push({ row: rowNumber, message: 'weight_kg must be 0 or more' })
    }

    if (
      !setId ||
      !isValidLocalDate(date) ||
      !exerciseName ||
      !isMuscleGroup(muscleRaw) ||
      setNumber === null ||
      reps === null ||
      weightKg === null ||
      !createdAtOk
    ) {
      return
    }

    const muscleGroup = muscleRaw as MuscleGroup
    let exercise = exercisesByName.get(exerciseName.toLowerCase())
    if (!exercise) {
      exercise = {
        id: `import-${exerciseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${createdExercises.length + 1}`,
        name: exerciseName,
        muscleGroup,
        ...(muscles.length > 0 ? { muscles } : {}),
        createdAt,
      }
      exercisesByName.set(exerciseName.toLowerCase(), exercise)
      createdExercises.push(exercise)
    }

    parsedSets.push({
      exerciseName,
      muscleGroup,
      set: {
        id: setId,
        exerciseId: exercise.id,
        date,
        setNumber,
        reps,
        weightKg,
        createdAt,
      },
    })
  })

  if (errors.length > 0) return { ok: false, errors }

  return {
    ok: true,
    preview: {
      sets: parsedSets,
      exercises: createdExercises,
      activities: fields.includes(CSV_TYPE_COLUMN) ? activities : null,
      body: CSV_BODY_COLUMNS.every((column) => fields.includes(column)) ? body : null,
      rowCount: parsedSets.length,
    },
  }
}

export function previewToImportPayload(preview: {
  sets: ParsedCsvSet[]
  exercises: Exercise[]
  activities: RestActivity[] | null
  body: BodyData | null
}): {
  exercises: Exercise[]
  sets: ParsedCsvSet['set'][]
  activities: RestActivity[] | null
  body: BodyData | null
} {
  return {
    exercises: preview.exercises,
    sets: preview.sets.map((item) => item.set),
    activities: preview.activities,
    body: preview.body,
  }
}
