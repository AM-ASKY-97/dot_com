import { LoadError } from '../../components/common/LoadError'
import type { ApiError } from '../../services/apiError'

export function ProjectLoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <LoadError
      error={error}
      onRetry={onRetry}
      resource="project"
      accessRule="Only the owner of a project can open it."
      backTo="/projects"
      backLabel="Go to projects"
    />
  )
}
