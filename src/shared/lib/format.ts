export function formatWeight(weightKg: number): string {
  if (weightKg === 0) return 'BW'
  return Number.isInteger(weightKg) ? `${weightKg} kg` : `${weightKg} kg`
}

export function formatWeightInput(weightKg: number): string {
  return Number.isInteger(weightKg) ? String(weightKg) : String(weightKg)
}

export function muscleGroupLabel(group: string): string {
  return group.charAt(0).toUpperCase() + group.slice(1)
}

export function muscleLabel(muscle: string): string {
  return muscleGroupLabel(muscle.replace('-', ' '))
}

export function clampWeight(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0
  return Math.round(value * 100) / 100
}

export function clampReps(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.max(1, Math.round(value))
}

export function formatKg(weightKg: number): string {
  return `${weightKg.toFixed(1)} kg`
}

/** Some phone keyboards only offer a comma as the decimal mark. Empty text gives NaN. */
export function parseDecimal(value: string): number {
  const text = value.trim().replace(',', '.')
  return text === '' ? Number.NaN : Number(text)
}
