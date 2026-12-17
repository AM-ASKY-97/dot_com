import type { ComponentProps } from 'react'
import { classNames } from '../../utils/classNames'
import { Field, type FieldProps } from './Field'

type TextareaProps = FieldProps & Omit<ComponentProps<'textarea'>, 'className'>

export function Textarea({ label, error, hint, id, rows = 5, ...props }: TextareaProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => (
        <textarea rows={rows} {...props} {...control} className={classNames(control.className, 'py-2.5')} />
      )}
    </Field>
  )
}
