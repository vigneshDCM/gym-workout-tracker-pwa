interface SetStepperProps {
  reps: string
  weightKg: string
  repsPlaceholder: string
  weightPlaceholder: string
  onRepsChange: (reps: string) => void
  onWeightChange: (weightKg: string) => void
}

export function SetStepper({
  reps,
  weightKg,
  repsPlaceholder,
  weightPlaceholder,
  onRepsChange,
  onWeightChange,
}: SetStepperProps) {
  return (
    <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label="Reps"
        value={reps}
        placeholder={repsPlaceholder}
        onChange={(event) => onRepsChange(event.target.value)}
        className="h-11 min-w-0 rounded-xl bg-zinc-950 px-2 text-center text-base font-semibold text-white outline-none ring-1 ring-zinc-700 placeholder:text-zinc-500"
        style={{ fontSize: 16 }}
      />
      <input
        inputMode="decimal"
        aria-label="Weight (kg)"
        value={weightKg}
        placeholder={weightPlaceholder}
        onChange={(event) => onWeightChange(event.target.value)}
        className="h-11 min-w-0 rounded-xl bg-zinc-950 px-2 text-center text-base font-semibold text-white outline-none ring-1 ring-zinc-700 placeholder:text-zinc-500"
        style={{ fontSize: 16 }}
      />
    </div>
  )
}
