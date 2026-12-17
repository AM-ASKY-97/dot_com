import { useEffect, useState } from 'react'
import { ErrorMessage } from '../components/common/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import { apiClient } from '../services/apiClient'
import { toApiError, type ApiError } from '../services/apiError'

/** Temporary page that checks the API connection. Phase 11 replaces it with the login page. */
export function SetupPage() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<ApiError | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    apiClient.get('/user', { signal: controller.signal }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setResult(toApiError(error))
      }
    })

    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setResult(null)
    setAttempt(attempt + 1)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Task Manager</h1>
      {!result && <Spinner label="Connecting to the API…" />}
      {/* Nobody is logged in yet, so 401 is the correct answer from Laravel. */}
      {result?.status === 401 && <p>The API is connected. It answered “{result.message}”</p>}
      {result && result.status !== 401 && <ErrorMessage message={result.message} onRetry={retry} />}
    </main>
  )
}
