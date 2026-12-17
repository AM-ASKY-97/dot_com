import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { classNames } from '../../utils/classNames'
import { Field, type FieldProps } from './Field'

type PasswordInputProps = FieldProps & Omit<ComponentProps<'input'>, 'className' | 'type'>

export function PasswordInput({ label, error, hint, id, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => (
        <div className="relative">
          <input
            {...props}
            {...control}
            type={isVisible ? 'text' : 'password'}
            className={classNames(control.className, 'pr-12')}
          />
          <button
            type="button"
            aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setIsVisible(!isVisible)}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-md text-muted hover:text-ink"
          >
            <Icon aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </Field>
  )
}
