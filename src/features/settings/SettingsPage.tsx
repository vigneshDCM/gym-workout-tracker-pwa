import { useMemo, useState } from 'react'
import { exportFilename, isExportStale, localDateFromIso, localDateString } from '../../domain/dates'
import { exportSetsToCsv } from '../../domain/csv/exportCsv'
import { parseGymCsv, previewToImportPayload } from '../../domain/csv/importCsv'
import type { CsvPreview, CsvRowError } from '../../domain/csv/csvTypes'
import { useGym } from '../../shared/hooks/gymContext'
import { shareOrDownloadCsv } from '../../shared/lib/share'

export function SettingsPage() {
  const gym = useGym()
  const today = localDateString()
  const [errors, setErrors] = useState<CsvRowError[]>([])
  const [preview, setPreview] = useState<CsvPreview | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [confirmReplace, setConfirmReplace] = useState(false)

  const lastExportDate = gym.meta.lastExportAt
    ? localDateFromIso(gym.meta.lastExportAt)
    : null
  const stale = isExportStale(gym.meta.lastExportAt, today)

  const previewExercises = useMemo(() => {
    if (!preview) return []
    return preview.exercises.map((exercise) => exercise.name)
  }, [preview])

  async function onExport() {
    const csv = exportSetsToCsv(gym.exercises, gym.sets, gym.activities, gym.body)
    try {
      await shareOrDownloadCsv(exportFilename(today), csv)
      const marked = gym.markExported()
      if (marked.ok) setStatus('Backup exported.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setStatus('Export was cancelled or failed.')
    }
  }

  async function onFile(file: File | undefined) {
    setErrors([])
    setPreview(null)
    setConfirmReplace(false)
    setStatus(null)
    if (!file) return
    const text = await file.text()
    const parsed = parseGymCsv(text, gym.exercises)
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return
    }
    setPreview(parsed.preview)
  }

  function apply(mode: 'merge' | 'replace') {
    if (!preview) return
    const { exercises, sets, activities, body } = previewToImportPayload(preview)
    const result =
      mode === 'merge'
        ? gym.mergeImport(exercises, sets, activities, body)
        : gym.replaceImport(exercises, sets, activities, body)
    if (result.ok) {
      setPreview(null)
      setConfirmReplace(false)
      setStatus(mode === 'merge' ? 'Import merged.' : 'All data replaced from backup.')
    }
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">Backup</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Last export: {lastExportDate ?? 'Never'}
        </p>
        {stale ? (
          <p className="mt-2 text-sm text-amber-200">
            Last export is more than 7 days old. Export a backup.
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => void onExport()}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
        >
          Export CSV
        </button>
      </section>

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">Import CSV</h2>
        <label className="pressable mt-3 flex h-12 cursor-pointer items-center justify-center rounded-2xl bg-zinc-800 font-medium">
          Choose CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              void onFile(file)
              event.target.value = ''
            }}
          />
        </label>

        {errors.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm text-rose-200">
            {errors.map((error, index) => (
              <li key={`${error.row}-${index}`}>
                Row {error.row}: {error.message}
              </li>
            ))}
          </ul>
        ) : null}

        {preview ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-zinc-300">
              Preview: {preview.rowCount} sets
              {previewExercises.length > 0
                ? `, ${previewExercises.length} new exercises`
                : ''}
              {preview.activities?.length
                ? `, ${preview.activities.length} walking or stretching entries`
                : ''}
              {preview.body?.weights.length
                ? `, ${preview.body.weights.length} body weights`
                : ''}
              {preview.body?.goal ? ', weight goal' : ''}
            </p>
            {previewExercises.length > 0 ? (
              <p className="text-sm text-zinc-400">New: {previewExercises.join(', ')}</p>
            ) : null}
            <button
              type="button"
              onClick={() => apply('merge')}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
            >
              Merge
            </button>
            {confirmReplace ? (
              <div className="space-y-2 rounded-2xl border border-rose-400/40 p-3">
                <p className="text-sm text-rose-100">
                  {replaceWarning(preview)}
                </p>
                <button
                  type="button"
                  onClick={() => apply('replace')}
                  className="flex h-12 w-full items-center justify-center rounded-2xl bg-rose-500 font-semibold"
                >
                  Confirm replace all
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReplace(false)}
                  className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReplace(true)}
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-800 font-medium"
              >
                Replace all
              </button>
            )}
          </div>
        ) : null}
      </section>

      {status ? <p className="mt-4 text-sm text-lime-300">{status}</p> : null}

      <p className="mt-6 text-center text-xs text-zinc-500">Gym Tracker v{__APP_VERSION__}</p>
    </div>
  )
}

/** A file from an older version holds less, and what it does not hold is kept. */
function replaceWarning({ activities, body }: CsvPreview): string {
  if (activities === null) {
    return 'Replace all sets with this file? Walking, stretching and body weight entries are kept. This cannot be undone.'
  }
  if (body === null) {
    return 'Replace all sets, walking and stretching entries with this file? Body weight entries are kept. This cannot be undone.'
  }
  return 'Replace all sets, walking, stretching, body weight entries and your weight goal with this file? This cannot be undone.'
}
