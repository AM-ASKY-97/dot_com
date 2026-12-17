import { Link } from 'react-router'
import type { Task } from '../../types'
import { formatDate } from '../../utils/dates'
import { PriorityBadge, StatusBadge } from './TaskBadges'
import { TagBadges } from './TagBadges'

interface TaskListProps {
  tasks: Task[]
  /** For lists with tasks from more than one project. */
  showProject?: boolean
}

export function TaskList({ tasks, showProject = false }: TaskListProps) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
      {tasks.map((task) => (
        <li key={task.id} className="flex flex-col gap-3 p-5 md:flex-row md:justify-between md:gap-8">
          <div className="min-w-0">
            <Link
              to={`/projects/${task.project_id}/tasks/${task.id}`}
              className="rounded-sm font-medium wrap-break-word text-brand hover:underline"
            >
              {task.title}
            </Link>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted *:max-w-full *:truncate">
              {showProject && <span>{task.project?.name}</span>}
              <span>{task.assignee?.name ?? 'Unassigned'}</span>
              <span>{task.due_date ? `Due ${formatDate(task.due_date)}` : 'No due date'}</span>
            </p>
            {task.tags && task.tags.length > 0 && (
              <div className="mt-3">
                <TagBadges tags={task.tags} />
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-start gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </li>
      ))}
    </ul>
  )
}
