import axios, { isAxiosError, isCancel } from 'axios'
import { toApiError } from './apiError'
import { clearAuthToken, getAuthToken } from './authToken'

const baseURL = import.meta.env.VITE_API_BASE_URL

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL is missing. Copy .env.example to .env and restart Vite.')
}

/** Cookies and CSRF are not needed, because the API identifies the user by a Bearer token. */
export const apiClient = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
})

let sessionExpiredHandler: (() => void) | null = null

/** Runs the handler when the API rejects the current token. Returns a function that removes it. */
export const onSessionExpired = (handler: () => void): (() => void) => {
  sessionExpiredHandler = handler

  return () => {
    sessionExpiredHandler = null
  }
}

/** False for a failed login, which has no token, and for a late answer to an older token. */
const rejectedCurrentToken = (error: unknown): boolean => {
  const token = getAuthToken()

  return (
    token !== null &&
    isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers.get('Authorization') === `Bearer ${token}`
  )
}

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken()

  if (token) {
    config.headers.setAuthorization(`Bearer ${token}`)
  }

  return config
})

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  if (rejectedCurrentToken(error)) {
    clearAuthToken()
    sessionExpiredHandler?.()
  }

  // A cancelled request is not a failure, so callers can still recognise it.
  return Promise.reject(isCancel(error) ? error : toApiError(error))
})
