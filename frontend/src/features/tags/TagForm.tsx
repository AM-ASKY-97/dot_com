import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Button } from '../../components/ui/Button'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Input } from '../../components/ui/Input'
import { useApiForm } from '../../hooks/useApiForm'
import type { TagFormValues } from './types'

interface TagFormProps {
  initialValues: TagFormValues
  label: string
  submitLabel: string
  cancelTo?: string
  onSubmit: (values: TagFormValues) => Promise<void>
  resetOnSuccess?: boolean
}

export function TagForm({
  initialValues,
  label,
  submitLabel,
  cancelTo,
  onSubmit,
  resetOnSuccess,
}: TagFormProps) {
  const { formRef, field, handleSubmit, isSubmitting, formError } = useApiForm({
    initialValues,
    onSubmit,
    resetOnSuccess,
  })

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-2xl flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      {formError && <ErrorMessage message={formError} />}
      <Input label={label} autoComplete="off" required {...field('name')} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
        {cancelTo && (
          <ButtonLink to={cancelTo} variant="secondary">
            Cancel
          </ButtonLink>
        )}
      </div>
    </form>
  )
}
