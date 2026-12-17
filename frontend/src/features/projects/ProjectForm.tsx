import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Button } from '../../components/ui/Button'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { useApiForm } from '../../hooks/useApiForm'
import type { ProjectFormValues } from './types'

interface ProjectFormProps {
  initialValues: ProjectFormValues
  submitLabel: string
  /** Where Cancel goes. */
  cancelTo: string
  onSubmit: (values: ProjectFormValues) => Promise<void>
}

/** Used to create and to edit a project. */
export function ProjectForm({ initialValues, submitLabel, cancelTo, onSubmit }: ProjectFormProps) {
  const { formRef, field, handleSubmit, isSubmitting, formError } = useApiForm({ initialValues, onSubmit })

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-2xl flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      {formError && <ErrorMessage message={formError} />}
      <Input label="Name" required {...field('name')} />
      <Textarea label="Description (optional)" {...field('description')} />
      <Input label="Deadline (optional)" type="date" hint="Today or later" {...field('deadline')} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
        <ButtonLink to={cancelTo} variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  )
}
