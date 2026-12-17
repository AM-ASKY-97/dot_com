import type { ComponentProps } from 'react'
import { Field, type FieldProps } from './Field'

type InputProps = FieldProps & Omit<ComponentProps<'input'>, 'className'>

export function Input({ label, error, hint, id, ...props }: InputProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}
