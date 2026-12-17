export interface ApiResponse<T> {
  success: true
  message: string
  data: T
}

export interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: Pagination
}

/** Messages keyed by field name, for example { email: ['The email field is required.'] }. */
export type ValidationErrors = Record<string, string[]>

export interface ApiErrorResponse {
  success: false
  message: string
  errors: ValidationErrors | null
}
