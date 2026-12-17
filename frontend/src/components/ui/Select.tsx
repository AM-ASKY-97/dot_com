import type { ComponentProps } from 'react'
import { Field, type FieldProps } from './Field'

export interface SelectOption {
  value: string | number
  label: string
}

type SelectProps = FieldProps &
  Omit<ComponentProps<'select'>, 'className' | 'children' | 'multiple'> & {
    options: SelectOption[]
    /** Adds an empty first choice, such as "Any status" or "Unassigned". */
    placeholder?: string
  }

export function Select({ label, error, hint, id, options, placeholder, ...props }: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => (
        <select {...props} {...control}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
