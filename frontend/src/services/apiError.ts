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

  /** The first message for a form field, if it has one. */
  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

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

  return isApiErrorResponse(data)
    ? new ApiError(data.message, status, data.errors ?? {})
    : new ApiError('The server returned an unexpected response.', status)
}
