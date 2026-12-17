import axios, { isCancel } from 'axios'
import { toApiError } from './apiError'
import { getAuthToken } from './authToken'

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

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken()

  if (token) {
    config.headers.setAuthorization(`Bearer ${token}`)
  }

  return config
})

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  // A cancelled request is not a failure, so callers can still recognise it.
  Promise.reject(isCancel(error) ? error : toApiError(error)),
)
