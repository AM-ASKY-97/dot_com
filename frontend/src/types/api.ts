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

export type ValidationErrors = Record<string, string[]>

export interface ApiErrorResponse {
  success: false
  message: string
  errors: ValidationErrors | null
}
