const FORMULA_PREFIX = /^[=+\-@\t\r]/

export function sanitizeCsvCell(value: string): string {
  if (FORMULA_PREFIX.test(value)) {
    return `'${value}`
  }
  return value
}

export function unsanitizeCsvCell(value: string): string {
  if (value.startsWith("'") && FORMULA_PREFIX.test(value.slice(1))) {
    return value.slice(1)
  }
  return value
}
