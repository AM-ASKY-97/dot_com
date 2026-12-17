import { useId, type ReactNode } from 'react'
import { classNames } from '../../utils/classNames'

export interface FieldProps {
  label: string
  error?: string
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

/** The label, error message and styling shared by Input and Select. */
export function Field({ label, error, id, children }: Props) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const errorId = `${controlId}-error`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={controlId} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id: controlId,
        className: classNames(
          'min-h-10 w-full rounded-md border bg-surface px-3 text-base sm:text-sm',
          'disabled:cursor-not-allowed disabled:opacity-60',
          error ? 'border-danger' : 'border-line',
        ),
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
