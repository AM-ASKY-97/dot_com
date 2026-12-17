import { useNavigate } from 'react-router'
import { EmptyState } from '../../components/common/EmptyState'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Spinner } from '../../components/ui/Spinner'
import { useNotify } from '../../hooks/useNotify'
import type { Task } from '../../types'
import { TaskForm } from './TaskForm'
import { TaskLoadError } from './TaskLoadError'
import { updateTask } from './tasksApi'
import type { TaskFormValues } from './types'
import { useTask } from './useTask'

export function EditTaskPage() {
  const { data: task, error, isLoading, reload, isOwner } = useTask()

  return (
    <>
      <title>Edit task | Task Manager</title>
      <h1 className="mb-8 text-2xl font-semibold">Edit task</h1>
      {error && <TaskLoadError error={error} onRetry={reload} />}
      {isLoading && <Spinner label="Loading task…" />}
      {task && !isLoading && (isOwner ? <EditForm task={task} /> : <OwnerOnly task={task} />)}
    </>
  )
}

const detailsPath = (task: Task) => `/projects/${task.project_id}/tasks/${task.id}`

/** The assigned user can open the task, so the API does not answer with a 403 here. */
function OwnerOnly({ task }: { task: Task }) {
  return (
    <EmptyState
      title="Only the project owner can edit this task"
      description="You can change its status on the task page."
      action={
        <ButtonLink to={detailsPath(task)} variant="secondary">
          Go to the task
        </ButtonLink>
      }
    />
  )
}

function EditForm({ task }: { task: Task }) {
  const navigate = useNavigate()
  const notify = useNotify()

  const initialValues: TaskFormValues = {
    title: task.title,
    description: task.description ?? '',
    assigned_to: task.assigned_to === null ? '' : String(task.assigned_to),
    status: task.status,
    priority: task.priority,
    due_date: task.due_date ?? '',
    tags: task.tags?.map((tag) => tag.id) ?? [],
  }

  const handleSubmit = async (values: TaskFormValues) => {
    await updateTask(task, values)
    notify('Task updated.')
    void navigate(detailsPath(task), { replace: true })
  }

  return (
    <TaskForm
      initialValues={initialValues}
      submitLabel="Save changes"
      cancelTo={detailsPath(task)}
      onSubmit={handleSubmit}
    />
  )
}
