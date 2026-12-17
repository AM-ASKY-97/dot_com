import { Pencil } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { BackLink } from '../../components/common/BackLink'
import { DeleteButton } from '../../components/common/DeleteButton'
import { FactList } from '../../components/common/FactList'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Spinner } from '../../components/ui/Spinner'
import { useNotify } from '../../hooks/useNotify'
import type { Task } from '../../types'
import { formatDate } from '../../utils/dates'
import { TagBadges } from './TagBadges'
import { PriorityBadge, StatusBadge } from './TaskBadges'
import { TaskLoadError } from './TaskLoadError'
import { deleteTask } from './tasksApi'
import { TaskStatusControl } from './TaskStatusControl'
import { useTask } from './useTask'

export function TaskDetailsPage() {
  const { data: task, error, isLoading, reload, setData, isOwner } = useTask()

  return (
    <>
      <title>{`${task?.title ?? 'Task'} | Task Manager`}</title>
      {error && <TaskLoadError error={error} onRetry={reload} />}
      {!task && isLoading && <Spinner label="Loading task…" />}
      {task && <TaskDetails task={task} isOwner={isOwner} onUpdated={setData} />}
    </>
  )
}

interface TaskDetailsProps {
  task: Task
  isOwner: boolean
  onUpdated: (task: Task) => void
}

function TaskDetails({ task, isOwner, onUpdated }: TaskDetailsProps) {
  const projectPath = `/projects/${task.project_id}`
  const projectName = task.project?.name ?? 'Project'

  return (
    <>
      {/* The assigned user may not open the project page. */}
      {isOwner ? <BackLink to={projectPath}>{projectName}</BackLink> : <BackLink to="/my-tasks">My Tasks</BackLink>}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="min-w-0 text-2xl font-semibold wrap-break-word">{task.title}</h1>
        {isOwner && <TaskActions task={task} />}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>
      <p className="my-6 max-w-prose wrap-break-word whitespace-pre-line text-muted">
        {task.description ?? 'No description'}
      </p>

      <FactList
        facts={[
          {
            label: 'Project',
            value: isOwner ? (
              <Link to={projectPath} className="rounded-sm text-brand hover:underline">
                {projectName}
              </Link>
            ) : (
              projectName
            ),
          },
          { label: 'Assignee', value: task.assignee?.name ?? 'Unassigned' },
          { label: 'Due date', value: task.due_date ? formatDate(task.due_date) : 'None' },
          { label: 'Tags', value: task.tags && task.tags.length > 0 ? <TagBadges tags={task.tags} /> : 'None' },
        ]}
      />

      <section aria-labelledby="status-heading" className="mt-8">
        <h2 id="status-heading" className="mb-3 text-lg font-semibold">
          Change status
        </h2>
        <TaskStatusControl task={task} onUpdated={onUpdated} />
      </section>
    </>
  )
}

/** For the project owner only. The API checks this again. */
function TaskActions({ task }: { task: Task }) {
  const navigate = useNavigate()
  const notify = useNotify()

  const handleDelete = async () => {
    await deleteTask(task)
    notify('Task deleted.')
    void navigate(`/projects/${task.project_id}`, { replace: true })
  }

  return (
    <div className="flex shrink-0 gap-2">
      <ButtonLink
        to={`/projects/${task.project_id}/tasks/${task.id}/edit`}
        variant="secondary"
        aria-label={`Edit ${task.title}`}
      >
        <Pencil aria-hidden className="size-4" />
        Edit
      </ButtonLink>
      <DeleteButton
        resource="task"
        itemName={task.title}
        description={`“${task.title}” will be deleted. This cannot be undone.`}
        onDelete={handleDelete}
      />
    </div>
  )
}
