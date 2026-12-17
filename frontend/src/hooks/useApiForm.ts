import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toApiError } from '../services/apiError'
import type { ValidationErrors } from '../types/api'
import { useApiAction } from './useApiAction'

interface ApiFormOptions<Values> {
  initialValues: Values
  onSubmit: (values: Values) => Promise<void>
  /** Fields emptied after a failed request, such as passwords. The others keep what the user typed. */
  clearOnError?: (keyof Values)[]
  /** Goes back to the initial values after saving, for a form that stays on the page. */
  resetOnSuccess?: boolean
}

/** The names of the values that a normal input can edit. */
type TextField<Values> = {
  [Name in keyof Values]: Values[Name] extends string ? Name : never
}[keyof Values] &
  string

/** Laravel reports an error inside a list as "tags.0", which belongs to the field "tags". */
const fieldOf = (errorKey: string): string => errorKey.split('.')[0]

/** Form state for a request to the API, with validation errors shown under their own field. */
export function useApiForm<Values extends object>({
  initialValues,
  onSubmit,
  clearOnError = [],
  resetOnSuccess = false,
}: ApiFormOptions<Values>) {
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const formRef = useRef<HTMLFormElement>(null)

  const { run, isRunning, error } = useApiAction(async (submitted: Values) => {
    setFieldErrors({})

    try {
      await onSubmit(submitted)

      if (resetOnSuccess) {
        setValues(initialValues)
      }
    } catch (caught) {
      setFieldErrors(toApiError(caught).fieldErrors)
      setValues((current) => {
        const kept = { ...current }
        clearOnError.forEach((name) => {
          kept[name] = initialValues[name]
        })

        return kept
      })

      throw caught
    }
  })

  useEffect(() => {
    if (error) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
  }, [error])

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void run(values)
  }

  const errorFor = (name: string): string | undefined =>
    Object.entries(fieldErrors).find(([key]) => fieldOf(key) === name)?.[1][0]

  const setValue = (name: keyof Values & string, value: unknown) => {
    setValues({ ...values, [name]: value })
    setFieldErrors(Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => fieldOf(key) !== name)))
  }

  /** Props for an input, select or textarea. */
  const field = <Name extends TextField<Values>>(name: Name) => ({
    name,
    value: values[name],
    error: errorFor(name),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setValue(name, event.target.value),
  })

  /** Props for a control that gives its new value directly, such as a list of IDs. */
  const customField = <Name extends keyof Values & string>(name: Name) => ({
    value: values[name],
    error: errorFor(name),
    onChange: (value: Values[Name]) => setValue(name, value),
  })

  /** The error itself when no field is to blame, or the first message for a field that the form does not have. */
  const errorOutsideFields = (): string | undefined => {
    const errors = Object.entries(error?.fieldErrors ?? {})

    return errors.length === 0 ? error?.message : errors.find(([key]) => !(fieldOf(key) in values))?.[1][0]
  }

  return {
    formRef,
    field,
    customField,
    handleSubmit,
    isSubmitting: isRunning,
    /** An error that belongs to no field, such as a lost connection. */
    formError: errorOutsideFields(),
  }
}
