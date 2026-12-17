import type { ApiError } from '../../services/apiError'
import type { ResourceName } from '../../types'
import { ButtonLink } from '../ui/ButtonLink'
import { EmptyState } from './EmptyState'
import { ErrorMessage } from './ErrorMessage'

interface LoadErrorProps {
  error: ApiError
  onRetry: () => void
  resource: ResourceName
  /** Who may open it, shown after a 403. */
  accessRule?: string
  backTo: string
  backLabel: string
}

/** Trying again cannot help with a 403 or 404, so those offer a way back instead. */
export function LoadError({ error, onRetry, resource, accessRule, backTo, backLabel }: LoadErrorProps) {
  if (error.status !== 403 && error.status !== 404) {
    return <ErrorMessage message={error.message} onRetry={onRetry} />
  }

  const isForbidden = error.status === 403
  const name = resource.charAt(0).toUpperCase() + resource.slice(1)

  return (
    <div role="alert">
      <EmptyState
        title={isForbidden ? `You do not have access to this ${resource}` : `${name} not found`}
        description={
          isForbidden ? accessRule : `The address may be wrong, or the ${resource} may have been deleted.`
        }
        action={
          <ButtonLink to={backTo} variant="secondary">
            {backLabel}
          </ButtonLink>
        }
      />
    </div>
  )
}
