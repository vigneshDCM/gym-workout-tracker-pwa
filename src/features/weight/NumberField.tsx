interface NumberFieldProps {
  id: string
  label: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
}

export function NumberField({ id, label, value, placeholder, onChange }: NumberFieldProps) {
  return (
    <div>
      <label className="block text-sm text-zinc-400" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 text-center font-semibold outline-none ring-1 ring-zinc-700 placeholder:text-zinc-500"
      />
    </div>
  )
}
