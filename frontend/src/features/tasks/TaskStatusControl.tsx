import { useState } from 'react'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { useApiAction } from '../../hooks/useApiAction'
import { useNotify } from '../../hooks/useNotify'
import type { Task, TaskStatus } from '../../types'
import { classNames } from '../../utils/classNames'
import { STATUS_LABELS, STATUS_OPTIONS } from './labels'
import { updateTaskStatus } from './tasksApi'

interface TaskStatusControlProps {
  task: Task
  onUpdated: (task: Task) => void
}

/** Saves the status as soon as it is chosen. Available to the project owner and the assigned user. */
export function TaskStatusControl({ task, onUpdated }: TaskStatusControlProps) {
  const notify = useNotify()
  const [requested, setRequested] = useState(task.status)
  const { run, isRunning, error } = useApiAction(async (status: TaskStatus) => {
    setRequested(status)
    onUpdated(await updateTaskStatus(task.id, status))
    notify(`Status changed to ${STATUS_LABELS[status]}.`)
  })

  // The new status shows while it is being saved, and goes back if saving fails.
  const shown = isRunning ? requested : task.status

  return (
    <div>
      <div
        role="group"
        aria-label="Change status"
        aria-busy={isRunning}
        className={classNames(
          'inline-flex max-w-full rounded-md border border-line bg-surface p-1',
          isRunning && 'opacity-60',
        )}
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === shown}
            onClick={() => {
              if (value !== task.status) {
                void run(value)
              }
            }}
            className={classNames(
              'min-h-11 cursor-pointer rounded-sm px-3 text-sm font-medium transition-colors sm:px-4',
              value === shown ? 'bg-brand text-white' : 'text-muted hover:bg-canvas hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-3">
          <ErrorMessage message={error.message} />
        </div>
      )}
    </div>
  )
}
