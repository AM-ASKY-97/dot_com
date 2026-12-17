import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toApiError, type ApiError } from '../services/apiError'
import type { ValidationErrors } from '../types/api'

interface ApiFormOptions<Values> {
  initialValues: Values
  onSubmit: (values: Values) => Promise<void>
  /** Fields emptied after a failed request, such as passwords. The others keep what the user typed. */
  clearOnError?: (keyof Values)[]
}

/** Form state for a request to the API, with validation errors shown under their own field. */
export function useApiForm<Values extends { [Name in keyof Values]: string }>({
  initialValues,
  onSubmit,
  clearOnError = [],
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

  const field = (name: keyof Values & string) => ({
    name,
    value: values[name],
    error: fieldErrors[name]?.[0],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setValues({ ...values, [name]: event.target.value })
      setFieldErrors({ ...fieldErrors, [name]: [] })
    },
  })

  const isShownUnderField = error !== null && Object.keys(error.fieldErrors).some((name) => name in values)

  return {
    formRef,
    field,
    handleSubmit,
    isSubmitting,
    /** An error that belongs to no field, such as a lost connection. */
    formError: isShownUnderField ? undefined : error?.message,
  }
}
