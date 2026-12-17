import { LoadError } from '../../components/common/LoadError'
import type { ApiError } from '../../services/apiError'

export function TaskLoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <LoadError
      error={error}
      onRetry={onRetry}
      resource="task"
      accessRule="Only the project owner and the assigned user can open it."
      backTo="/my-tasks"
      backLabel="Go to My Tasks"
    />
  )
}
