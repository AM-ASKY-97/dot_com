import type { Task } from '../../types'
import { formatDate } from '../../utils/dates'
import { PRIORITY_LABELS } from './labels'
import { TaskStatusLabel } from './TaskStatusLabel'

export function TaskList({ tasks }: { tasks: Task[] }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
      {tasks.map((task) => (
        <li key={task.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <h3 className="font-medium wrap-break-word">{task.title}</h3>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span>{task.assignee?.name ?? 'Unassigned'}</span>
              <span>{PRIORITY_LABELS[task.priority]}</span>
              {task.due_date && <span>Due {formatDate(task.due_date)}</span>}
            </p>
            {task.tags && task.tags.length > 0 && (
              <ul aria-label="Tags" className="mt-2 flex flex-wrap gap-2">
                {task.tags.map((tag) => (
                  <li key={tag.id} className="max-w-full truncate rounded-md bg-canvas px-2 py-0.5 text-sm">
                    {tag.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <TaskStatusLabel status={task.status} />
        </li>
      ))}
    </ul>
  )
}
