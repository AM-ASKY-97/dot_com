import { useRef, useState } from 'react'
import { toApiError, type ApiError } from '../services/apiError'

/** Runs a change such as saving or deleting, one at a time, and keeps its error for display. */
export function useApiAction<Args extends unknown[]>(action: (...args: Args) => Promise<void>) {
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  // A ref changes at once. The state only changes on the next render, too late for a fast second submit.
  const isLocked = useRef(false)

  const run = async (...args: Args): Promise<void> => {
    if (isLocked.current) {
      return
    }

    isLocked.current = true
    setIsRunning(true)
    setError(null)

    try {
      await action(...args)
    } catch (caught) {
      setError(toApiError(caught))
    } finally {
      isLocked.current = false
      setIsRunning(false)
    }
  }

  return { run, isRunning, error, clearError: () => setError(null) }
}
