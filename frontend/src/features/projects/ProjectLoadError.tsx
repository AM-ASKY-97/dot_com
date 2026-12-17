import { EmptyState } from '../../components/common/EmptyState'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { ButtonLink } from '../../components/ui/ButtonLink'
import type { ApiError } from '../../services/apiError'

interface ProjectLoadErrorProps {
  error: ApiError
  onRetry: () => void
}

/** Trying again cannot help with a 403 or 404, so those offer a way back instead. */
export function ProjectLoadError({ error, onRetry }: ProjectLoadErrorProps) {
  if (error.status !== 403 && error.status !== 404) {
    return <ErrorMessage message={error.message} onRetry={onRetry} />
  }

  const isForbidden = error.status === 403

  return (
    <div role="alert">
      <EmptyState
        title={isForbidden ? 'You do not have access to this project' : 'Project not found'}
        description={
          isForbidden
            ? 'Only the owner of a project can open it.'
            : 'The address may be wrong, or the project may have been deleted.'
        }
        action={
          <ButtonLink to="/projects" variant="secondary">
            Go to projects
          </ButtonLink>
        }
      />
    </div>
  )
}
