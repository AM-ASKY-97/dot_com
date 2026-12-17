import { useId } from 'react'

interface CheckboxGroupProps {
  label: string
  options: { value: number; label: string }[]
  /** The chosen option values. */
  value: number[]
  onChange: (value: number[]) => void
  error?: string
  /** Shown instead of the options when there are none. */
  emptyText: string
}

export function CheckboxGroup({ label, options, value, onChange, error, emptyText }: CheckboxGroupProps) {
  const errorId = useId()

  const toggle = (option: number) =>
    onChange(value.includes(option) ? value.filter((chosen) => chosen !== option) : [...value, option])

  return (
    <fieldset className="min-w-0" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      {options.length === 0 ? (
        <p className="text-sm text-muted">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-sm hover:bg-canvas has-checked:border-brand has-checked:bg-brand/10"
            >
              <input
                type="checkbox"
                checked={value.includes(option.value)}
                onChange={() => toggle(option.value)}
                aria-invalid={Boolean(error)}
                className="size-4 shrink-0 accent-brand"
              />
              <span className="truncate">{option.label}</span>
            </label>
          ))}
        </div>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
