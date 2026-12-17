import { useEffect, useState } from 'react'
import { toApiError, type ApiError } from '../services/apiError'

interface QueryState<T> {
  data?: T
  error?: ApiError
}

/**
 * Loads data when the component appears.
 *
 * Pass a function that stays the same between renders, because a new function starts a new request.
 */
export function useApiQuery<T>(request: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<QueryState<T>>({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    request(controller.signal)
      .then((data) => setState({ data }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ error: toApiError(error) })
        }
      })

    return () => controller.abort()
  }, [request, attempt])

  const retry = () => {
    setState({})
    setAttempt(attempt + 1)
  }

  return { ...state, retry }
}
