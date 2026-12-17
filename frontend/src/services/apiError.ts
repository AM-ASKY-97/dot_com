import { isAxiosError } from 'axios'
import type { ApiErrorResponse, ValidationErrors } from '../types/api'

/** The one error type that API calls throw. */
export class ApiError extends Error {
  /** Null when the server could not be reached. */
  readonly status: number | null
  readonly fieldErrors: ValidationErrors

  constructor(message: string, status: number | null = null, fieldErrors: ValidationErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Replaces API messages that do not tell the user what to do next. */
const STATUS_MESSAGES: Partial<Record<number, string>> = {
  403: 'You do not have permission to do this. Ask the project owner for access.',
  429: 'Too many attempts. Wait one minute and try again.',
}

/** The API's own message for a 5xx can contain SQL or file paths, so it is never shown. */
const SERVER_ERROR_MESSAGE = 'Something went wrong on the server. Try again in a moment.'

const isApiErrorResponse = (data: unknown): data is ApiErrorResponse =>
  typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error
  }

  if (!isAxiosError(error)) {
    return new ApiError('Something went wrong. Try again.')
  }

  if (!error.response) {
    return new ApiError('Cannot reach the server. Check your connection and try again.')
  }

  const { data, status } = error.response

  if (status >= 500) {
    return new ApiError(SERVER_ERROR_MESSAGE, status)
  }

  return isApiErrorResponse(data)
    ? new ApiError(STATUS_MESSAGES[status] ?? data.message, status, data.errors ?? {})
    : new ApiError('The server returned an unexpected response.', status)
}
