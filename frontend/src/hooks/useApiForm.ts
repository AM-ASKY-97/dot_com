import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toApiError } from '../services/apiError'
import type { ValidationErrors } from '../types/api'
import { useApiAction } from './useApiAction'

interface ApiFormOptions<Values> {
  initialValues: Values
  onSubmit: (values: Values) => Promise<void>
  clearOnError?: (keyof Values)[]
  resetOnSuccess?: boolean
}

type TextField<Values> = {
  [Name in keyof Values]: Values[Name] extends string ? Name : never
}[keyof Values] &
  string

/** Laravel reports an error inside a list as "tags.0", which belongs to the field "tags". */
const fieldOf = (errorKey: string): string => errorKey.split('.')[0]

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

  const field = <Name extends TextField<Values>>(name: Name) => ({
    name,
    value: values[name],
    error: errorFor(name),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setValue(name, event.target.value),
  })

  const customField = <Name extends keyof Values & string>(name: Name) => ({
    value: values[name],
    error: errorFor(name),
    onChange: (value: Values[Name]) => setValue(name, value),
  })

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
    formError: errorOutsideFields(),
  }
}
