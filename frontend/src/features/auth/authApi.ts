import { apiClient } from '../../services/apiClient'
import type { User } from '../../types'
import type { ApiResponse } from '../../types/api'
import type { AuthResult, LoginValues, RegisterValues } from './types'

export const login = async (values: LoginValues): Promise<AuthResult> => {
  const { data } = await apiClient.post<ApiResponse<AuthResult>>('/login', values)

  return data.data
}

export const register = async (values: RegisterValues): Promise<AuthResult> => {
  const { data } = await apiClient.post<ApiResponse<AuthResult>>('/register', values)

  return data.data
}

export const logout = async (): Promise<void> => {
  await apiClient.post('/logout')
}

export const fetchCurrentUser = async (signal?: AbortSignal): Promise<User> => {
  const { data } = await apiClient.get<ApiResponse<User>>('/user', { signal })

  return data.data
}
