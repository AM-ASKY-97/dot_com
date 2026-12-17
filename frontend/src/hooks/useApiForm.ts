import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toApiError, type ApiError } from '../services/apiError'
import type { ValidationErrors } from '../types/api'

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
  const [error, setError] = useState<ApiError | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (error) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
  }, [error])

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setError(null)
    setFieldErrors({})

    try {
      await onSubmit(values)

      if (resetOnSuccess) {
        setValues(initialValues)
      }
    } catch (caught) {
      const apiError = toApiError(caught)

      setError(apiError)
      setFieldErrors(apiError.fieldErrors)
      setValues((current) => {
        const kept = { ...current }
        clearOnError.forEach((name) => {
          kept[name] = initialValues[name]
        })

        return kept
      })
    } finally {
      setIsSubmitting(false)
    }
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

  const isShownUnderField = error !== null && Object.keys(error.fieldErrors).some((key) => fieldOf(key) in values)

  return {
    formRef,
    field,
    customField,
    handleSubmit,
    isSubmitting,
    /** An error that belongs to no field, such as a lost connection. */
    formError: isShownUnderField ? undefined : error?.message,
  }
}
