import { useId, type ReactNode } from 'react'
import { classNames } from '../../utils/classNames'

export interface FieldProps {
  label: string
  error?: string
  /** Help that stays visible, such as the expected format. */
  hint?: string
}

interface ControlProps {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface Props extends FieldProps {
  id?: string
  children: (control: ControlProps) => ReactNode
}

/** The label, error message and styling shared by all form controls. */
export function Field({ label, error, hint, id, children }: Props) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const errorId = `${controlId}-error`
  const hintId = `${controlId}-hint`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={controlId} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id: controlId,
        className: classNames(
          'min-h-11 w-full rounded-md border bg-surface px-3 text-base sm:text-sm',
          'disabled:cursor-not-allowed disabled:opacity-60',
          error ? 'border-danger' : 'border-line',
        ),
        'aria-invalid': Boolean(error),
        'aria-describedby': classNames(error && errorId, hint && hintId) || undefined,
      })}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
