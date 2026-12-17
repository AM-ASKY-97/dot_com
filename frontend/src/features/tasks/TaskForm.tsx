import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Button } from '../../components/ui/Button'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { CheckboxGroup } from '../../components/ui/CheckboxGroup'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { Textarea } from '../../components/ui/Textarea'
import { useApiForm } from '../../hooks/useApiForm'
import { useApiQuery } from '../../hooks/useApiQuery'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './labels'
import { fetchTaskFormOptions } from './tasksApi'
import type { TaskFormOptions, TaskFormValues } from './types'

interface TaskFormProps {
  initialValues: TaskFormValues
  submitLabel: string
  /** Where Cancel goes. */
  cancelTo: string
  onSubmit: (values: TaskFormValues) => Promise<void>
}

/** Used to create and to edit a task. Loads the users and tags first. */
export function TaskForm(props: TaskFormProps) {
  const { data: options, error, reload } = useApiQuery(fetchTaskFormOptions)

  if (error) {
    return <ErrorMessage message={error.message} onRetry={reload} />
  }

  return options ? <TaskFields {...props} options={options} /> : <Spinner label="Loading form…" />
}

function TaskFields({
  initialValues,
  submitLabel,
  cancelTo,
  onSubmit,
  options,
}: TaskFormProps & { options: TaskFormOptions }) {
  const { formRef, field, customField, handleSubmit, isSubmitting, formError } = useApiForm({
    initialValues,
    onSubmit,
  })

  // The email tells two people with the same name apart.
  const userOptions = options.users.map((user) => ({ value: user.id, label: `${user.name} (${user.email})` }))
  const tagOptions = options.tags.map((tag) => ({ value: tag.id, label: tag.name }))

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-2xl flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      {formError && <ErrorMessage message={formError} />}
      <Input label="Title" required {...field('title')} />
      <Textarea label="Description (optional)" {...field('description')} />
      <Select label="Assignee (optional)" placeholder="Unassigned" options={userOptions} {...field('assigned_to')} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Select label="Status" options={STATUS_OPTIONS} {...field('status')} />
        <Select label="Priority" options={PRIORITY_OPTIONS} {...field('priority')} />
        <Input label="Due date (optional)" type="date" {...field('due_date')} />
      </div>
      <CheckboxGroup
        label="Tags (optional)"
        options={tagOptions}
        emptyText="There are no tags yet. Create them on the Tags page."
        {...customField('tags')}
      />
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
