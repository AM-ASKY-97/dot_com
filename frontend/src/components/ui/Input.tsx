import type { ComponentProps } from 'react'
import { Field, type FieldProps } from './Field'

type InputProps = FieldProps & Omit<ComponentProps<'input'>, 'className'>

export function Input({ label, error, id, ...props }: InputProps) {
  return (
    <Field label={label} error={error} id={id}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}
