import { useState } from 'react'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { useNotify } from '../../hooks/useNotify'
import { toApiError } from '../../services/apiError'
import type { Task, TaskStatus } from '../../types'
import { classNames } from '../../utils/classNames'
import { STATUS_LABELS, STATUS_OPTIONS } from './labels'
import { updateTaskStatus } from './tasksApi'

interface TaskStatusControlProps {
  task: Task
  onUpdated: () => void
}

/** Saves the status as soon as it is chosen. Available to the project owner and the assigned user. */
export function TaskStatusControl({ task, onUpdated }: TaskStatusControlProps) {
  const notify = useNotify()
  const [saving, setSaving] = useState<TaskStatus | null>(null)
  const [error, setError] = useState<string>()
  const shown = saving ?? task.status

  const handleChange = async (status: TaskStatus) => {
    if (saving || status === task.status) {
      return
    }

    setSaving(status)
    setError(undefined)

    try {
      await updateTaskStatus(task.id, status)
      notify(`Status changed to ${STATUS_LABELS[status]}.`)
      onUpdated()
    } catch (caught) {
      setError(toApiError(caught).message)
    } finally {
      setSaving(null)
    }
  }

  return (
    <div>
      <div
        role="group"
        aria-label="Change status"
        aria-busy={saving !== null}
        className="inline-flex max-w-full rounded-md border border-line bg-surface p-1"
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === shown}
            onClick={() => void handleChange(value)}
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
          <ErrorMessage message={error} />
        </div>
      )}
    </div>
  )
}
