import { useEffect, useState, type ReactNode } from 'react'
import { ErrorMessage } from '../components/common/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import * as authApi from '../features/auth/authApi'
import type { LoginValues, RegisterValues } from '../features/auth/types'
import { onSessionExpired } from '../services/apiClient'
import { toApiError, type ApiError } from '../services/apiError'
import { clearAuthToken, getAuthToken, setAuthToken } from '../services/authToken'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './AuthContext'

type AuthState =
  | { status: 'restoring' }
  | { status: 'failed'; error: ApiError }
  | { status: 'guest'; endedBy: AuthContextValue['endedBy'] }
  | { status: 'authenticated'; user: User }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<AuthState>(() =>
    getAuthToken() ? { status: 'restoring' } : { status: 'guest', endedBy: null },
  )

  useEffect(() => onSessionExpired(() => setState({ status: 'guest', endedBy: 'expiry' })), [])

  // After a page refresh the token is still there, so ask the API who it belongs to.
  useEffect(() => {
    if (!getAuthToken()) {
      return
    }

    const controller = new AbortController()

    authApi
      .fetchCurrentUser(controller.signal)
      .then((user) => setState({ status: 'authenticated', user }))
      .catch((error: unknown) => {
        // A rejected token was already handled by onSessionExpired.
        if (!controller.signal.aborted && getAuthToken()) {
          setState({ status: 'failed', error: toApiError(error) })
        }
      })

    return () => controller.abort()
  }, [attempt])

  const login = async (values: LoginValues) => {
    const { token } = await authApi.login(values)
    setAuthToken(token)

    try {
      setState({ status: 'authenticated', user: await authApi.fetchCurrentUser() })
    } catch (error) {
      clearAuthToken()
      throw error
    }
  }

  const register = async (values: RegisterValues) => {
    const { token, user } = await authApi.register(values)

    setAuthToken(token)
    setState({ status: 'authenticated', user })
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Log out of this browser even if the API cannot be reached. The token then expires by itself.
    }

    clearAuthToken()
    setState({ status: 'guest', endedBy: 'logout' })
  }

  if (state.status === 'restoring' || state.status === 'failed') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center p-6">
        {state.status === 'restoring' ? (
          <Spinner />
        ) : (
          <ErrorMessage
            message={state.error.message}
            onRetry={() => {
              setState({ status: 'restoring' })
              setAttempt(attempt + 1)
            }}
          />
        )}
      </main>
    )
  }

  return (
    <AuthContext
      value={{
        user: state.status === 'authenticated' ? state.user : null,
        endedBy: state.status === 'guest' ? state.endedBy : null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext>
  )
}
