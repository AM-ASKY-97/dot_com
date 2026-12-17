import { useEffect, useState } from 'react'
import { toApiError, type ApiError } from '../services/apiError'

type ApiRequest<T> = (signal: AbortSignal) => Promise<T>

interface QueryState<T> {
  /** The request that was answered last. */
  answered?: ApiRequest<T>
  data?: T
  error?: ApiError
}

/**
 * Loads data when the component appears, and again when the request changes.
 *
 * Pass a function that stays the same between renders, with useCallback if it needs a page or an ID.
 * The old data stays available while new data loads, so a list does not disappear between pages.
 */
export function useApiQuery<T>(request: ApiRequest<T>) {
  const [state, setState] = useState<QueryState<T>>({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    request(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ answered: request, data })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ answered: request, error: toApiError(error) })
        }
      })

    return () => controller.abort()
  }, [request, attempt])

  const isLoading = state.answered !== request

  const reload = () => {
    setState({ data: state.data })
    setAttempt(attempt + 1)
  }

  /** Shows data that a change has just returned, without loading it again. */
  const setData = (data: T) => setState({ answered: request, data })

  return { data: state.data, error: isLoading ? undefined : state.error, isLoading, reload, setData }
}
